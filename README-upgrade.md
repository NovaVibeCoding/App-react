# UPGRADE FRONT — Cache Local + Reconnexion via session_id

## Vue d'ensemble

Ce document décrit l'implémentation du système de cache local et de reconnexion automatique via `session_id`.

## Architecture

### 1. Clés de stockage AsyncStorage

**Clés utilisées :**
- `app.session_id` : Stocke le session_id retourné par le backend
- `app.cache` : Stocke les données métier (notes, cours, devoirs) avec un timestamp `cachedAt`

**Exemple de structure du cache :**
```json
{
  "notes": { "periods": [...] },
  "lessons": { "lessons": [...] },
  "lessons_next7": { "lessons": [...] },
  "homework_next7": { "homework": [...] },
  "meta": { ... },
  "cachedAt": "2025-01-15T10:30:00.000Z"
}
```

### 2. Modifications des fichiers

#### services/pronote.types.ts
**Ajout des types :**
- `LoginResponse` : Réponse de l'API `/auth/login`
- `FetchWithSessionPayload` : Payload pour `/pronote/fetch` avec session_id
- `CachedPayload` : Structure du cache avec timestamp

#### services/pronote.api.ts
**Nouvelles fonctions :**
- `login(payload)` : Appelle `/auth/login` et retourne le `session_id`
- `fetchWithSession(payload)` : Appelle `/pronote/fetch` avec `session_id`
  - Gère l'erreur 401 avec message `session_expired`

#### stores/pronote.store.ts
**Nouveaux états :**
- `sessionId` : Le session_id courant
- `dataSource` : Indique si les données viennent du `"cache"` ou du `"network"`
- `reconnecting` : Indique si une reconnexion est en cours

**Nouvelles méthodes :**
- `loadFromCache()` : Charge le cache depuis AsyncStorage
- `refresh()` : Resynchronise avec le backend via session_id
  - En cas d'erreur 401, purge session et cache, et redirige vers login
- `clear()` : Déconnexion - purge session_id et cache

**Modifications du flow :**
- `load()` : Appelle `/auth/login` puis `/pronote/fetch` avec session_id, sauvegarde le cache
- Mode mock : Génère un mock session_id et sauvegarde le cache

#### components/ReconnectionBadge.tsx
**Composant UI :**
- Badge animé en haut à droite
- États affichés :
  - "Reconnexion…" (spinner) quand `reconnecting === true`
  - "Hors ligne" (icône WifiOff) quand `dataSource === "cache"` et pas en reconnexion
- Utilise `aria-live="polite"` pour l'accessibilité

#### app/_layout.tsx
**Boot flow :**

1. Au démarrage (`useBootFlow`) :
   - Appelle `loadFromCache()`
   - **Si cache + session_id présents :**
     - Affiche immédiatement les données du cache
     - Affiche le badge "Reconnexion…"
     - Redirige vers dashboard si nécessaire
     - Appelle `refresh()` en arrière-plan
     - Masque le badge une fois la synchro terminée
   - **Si pas de cache/session :**
     - Redirige vers login

2. Gestion des erreurs :
   - **401 session_expired :** Purge cache + session, redirige vers login avec toast
   - **Erreur réseau :** Conserve le cache, affiche toast "Hors ligne"

3. Navigation automatique :
   - Après login réussi, redirige vers dashboard

#### app/login.tsx
**Modifications :** Aucune modification requise, le store gère tout automatiquement via `load()`.

## Scénarios de test

### Scénario 1 : Boot avec session & cache (réseau OK)
```
GIVEN app.session_id et app.cache existent
WHEN l'app démarre avec réseau
THEN 
  - Le dashboard affiche immédiatement le cache
  - Le badge "Reconnexion…" apparaît
  - Les données fraîches remplacent le cache
  - Le badge disparaît
```

### Scénario 2 : Boot avec session & cache (hors ligne)
```
GIVEN app.session_id et app.cache existent
WHEN l'app démarre sans réseau
THEN 
  - Le dashboard affiche les données du cache
  - Un toast "Hors ligne — données précédentes" apparaît
  - Le badge disparaît après quelques secondes
```

### Scénario 3 : Session expirée
```
GIVEN app.session_id existe mais est invalide
WHEN POST /pronote/fetch retourne 401
THEN 
  - session_id et cache sont purgés
  - L'UI redirige vers Login
  - Un toast "Session expirée — reconnectez-vous." s'affiche
```

### Scénario 4 : Premier login
```
GIVEN aucun session_id
WHEN Login réussit
THEN 
  - session_id est stocké
  - fetch hydrate l'UI
  - app.cache est écrit
  - Redirection vers dashboard
```

### Scénario 5 : Déconnexion
```
GIVEN l'utilisateur clique sur "Déconnexion"
WHEN clear() est appelé
THEN 
  - app.session_id est supprimé
  - app.cache est supprimé
  - L'UI redirige vers Login
```

## Points d'injection

### Ajouter un bouton de déconnexion
```tsx
import { usePronoteStore } from "@/stores/pronote.store";

function LogoutButton() {
  const { clear } = usePronoteStore();
  const router = useRouter();

  const handleLogout = async () => {
    await clear();
    router.replace("/login");
  };

  return <Button onPress={handleLogout}>Déconnexion</Button>;
}
```

### Vérifier l'état de reconnexion
```tsx
const { reconnecting, dataSource } = usePronoteStore();

// Afficher un indicateur custom
{reconnecting && <Text>Synchronisation...</Text>}
{dataSource === "cache" && <Text>Données en cache</Text>}
```

### Forcer un refresh manuel
```tsx
const { refresh } = usePronoteStore();

// Dans un pull-to-refresh ou bouton
await refresh();
```

## Gestion des erreurs

### Timeout et retry
- Les appels réseau ont un timeout implicite du navigateur/RN
- En cas d'erreur réseau, l'app conserve le cache et affiche un message
- Pas de retry automatique implémenté (peut être ajouté dans `refresh()` si besoin)

### Parsing du cache
- Si le parsing JSON échoue dans `loadFromCache()`, l'erreur est loggée et l'app continue vers login
- Le cache corrompu n'empêche pas le démarrage

### Mode mock
- En mode mock (`EXPO_PUBLIC_MOCK=1`), un session_id mock est généré
- Les données mockées sont mises en cache
- Toutes les fonctionnalités de cache/reconnexion fonctionnent normalement

## Sécurité

- **Le mot de passe n'est jamais stocké** : Seul le session_id est conservé
- **session_id dans AsyncStorage** : Stockage local, accessible uniquement par l'app
- **Expiration** : Gérée par le backend via l'erreur 401
- **Déconnexion** : Purge complète du session_id et du cache

## Performances

- **Affichage instantané** : Les données du cache s'affichent immédiatement au boot
- **Synchro en arrière-plan** : Le refresh ne bloque pas l'UI
- **Badge discret** : Feedback visuel minimal pendant la reconnexion
- **Pas de lag** : Les animations et transitions restent fluides

## Accessibilité

- Badge avec `aria-live="polite"` pour annoncer l'état aux lecteurs d'écran
- États focus/hover clairs sur les éléments interactifs
- Contrastes respectés pour tous les textes et icônes

## Prochaines améliorations possibles

1. **Retry exponentiel** : Implémenter un système de retry en cas d'erreur réseau
2. **TTL du cache** : Ajouter une durée de validité du cache
3. **Sync partielle** : Ne synchroniser que les données modifiées
4. **Offline mode complet** : Queue des mutations pour synchro ultérieure
5. **Toast système** : Utiliser une bibliothèque de toasts pour les notifications
