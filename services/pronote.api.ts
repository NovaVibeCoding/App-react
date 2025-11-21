import type { FetchPayload, FetchResponse, LoginResponse, FetchWithSessionPayload } from "./pronote.types";

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? "https://back.lucarnepro.fr";
const API_KEY = process.env.EXPO_PUBLIC_API_KEY;

const inflightRequests = new Map<string, Promise<FetchResponse>>();

export async function ping() {
  const r = await fetch(`${BASE_URL}/ping`);
  if (!r.ok) throw new Error(`Ping failed: ${r.status}`);
  return r.json() as Promise<{
    ok: boolean;
    mode: "MOCK" | "REAL";
    include_content?: boolean;
  }>;
}

export async function login(payload: FetchPayload): Promise<LoginResponse> {
  const requestBody = {
    username: payload.username,
    password: payload.password,
  };

  const r = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(API_KEY ? { "x-api-key": String(API_KEY) } : {}),
    },
    body: JSON.stringify(requestBody),
  });

  if (!r.ok) {
    const errorText = await r.text();
    throw new Error(`login ${r.status}: ${errorText}`);
  }

  return r.json();
}

export async function fetchPronote(payload: FetchPayload): Promise<FetchResponse> {
  const requestBody = {
    username: payload.username,
    password: payload.password,
    days: payload.days ?? 7,
    ...(payload.start && { start: payload.start }),
    ...(payload.end && { end: payload.end }),
  };

  const r = await fetch(`${BASE_URL}/pronote/fetch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(API_KEY ? { "x-api-key": String(API_KEY) } : {}),
    },
    body: JSON.stringify(requestBody),
  });
  
  if (!r.ok) {
    const errorText = await r.text();
    throw new Error(`fetchPronote ${r.status}: ${errorText}`);
  }
  
  return r.json();
}

export async function fetchWithSession({ session_id }: { session_id: string }) {
  if (!session_id) throw new Error("missing_session_id");

  const url = `${BASE_URL}/pronote/fetch?session_id=${encodeURIComponent(session_id)}`;
  console.log("[fetchWithSession] GET-like POST (no body):", url);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      // ⚠️ NE PAS envoyer "Content-Type: application/json" si pas de body
      ...(API_KEY ? { "x-api-key": API_KEY } : {}),
    },
    // ⚠️ Surtout pas de body ici !
  });

  if (!res.ok) {
    const txt = await res.text();
    if (res.status === 401) throw new Error("session_expired");
    // 422 ici = encore un body envoyé par erreur
    throw new Error(`fetchWithSession ${res.status}: ${txt}`);
  }

  return res.json();
}

