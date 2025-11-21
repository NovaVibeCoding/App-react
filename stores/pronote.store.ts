import { create } from "zustand";
import { combine } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { FetchResponse, CachedPayload } from "../services/pronote.types";
import { login, fetchWithSession } from "../services/pronote.api";
import { mockPronoteData } from "../mocks/pronote.data";
import { AppState } from "react-native";

const SESSION_KEY = "app.session_id";
const CACHE_KEY = "app.cache";

let lastBackgroundAt: number | null = null;
let appStateListener: any = null;

export const usePronoteStore = create(
  combine(
    {
      data: undefined as FetchResponse | undefined,
      loading: false,
      error: undefined as string | undefined,
      lastFetchAt: undefined as number | undefined,
      credentials: undefined as { username: string; password: string } | undefined,
      sessionId: undefined as string | undefined,
      dataSource: undefined as "cache" | "network" | undefined,
      reconnecting: false,
      booted: false,
      refreshing: false,
    },
    (set, get) => ({
      load: async (p: {
        username: string;
        password: string;
        days?: number;
        start?: string;
        end?: string;
      }) => {
        set({ loading: true, error: undefined });
        try {
          const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
          
          if (isMockMode) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            const mockSessionId = "mock_session_" + Date.now();
            await AsyncStorage.setItem(SESSION_KEY, mockSessionId);
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
              ...mockPronoteData,
              cachedAt: new Date().toISOString(),
            }));
            set({ 
              data: mockPronoteData, 
              loading: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              credentials: { username: p.username, password: p.password },
              sessionId: mockSessionId,
              dataSource: "network",
            });
          } else {
            console.log('[Login] Starting login with username:', p.username);
            const loginResponse = await login({
              username: p.username,
              password: p.password,
            });
            console.log('[Login] Login successful, session_id:', loginResponse.session_id);
            await AsyncStorage.setItem(SESSION_KEY, loginResponse.session_id);
            
            console.log('[Login] Fetching data with session...');
            const data = await fetchWithSession({
              session_id: loginResponse.session_id,
              days: p.days ?? 20,
              ...(p.start && { start: p.start }),
              ...(p.end && { end: p.end }),
            });
            console.log('[Login] Data fetched successfully');
            
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
              ...data,
              cachedAt: new Date().toISOString(),
            }));
            
            set({ 
              data, 
              loading: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              credentials: { username: p.username, password: p.password },
              sessionId: loginResponse.session_id,
              dataSource: "network",
            });
          }
        } catch (e: any) {
          console.error('[Login] Error occurred:', e);
          set({ loading: false, error: e?.message ?? "Erreur inconnue" });
        }
      },
      refreshWithSessionOnce: async (opts?: { immediate?: boolean; minIntervalMs?: number }) => {
        const state = get();
        const minIntervalMs = opts?.minIntervalMs ?? 30000;
        const immediate = opts?.immediate ?? false;

        if (!state.sessionId) {
          console.log('[refreshWithSessionOnce] No session ID, skipping');
          return;
        }

        if (state.refreshing) {
          console.log('[refreshWithSessionOnce] Already refreshing, skipping');
          return;
        }

        if (!immediate && state.lastFetchAt && Date.now() - state.lastFetchAt < minIntervalMs) {
          console.log('[refreshWithSessionOnce] Last fetch too recent, skipping');
          return;
        }

        set({ refreshing: true, reconnecting: true, error: undefined });
        try {
          const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
          
          if (isMockMode) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
              ...mockPronoteData,
              cachedAt: new Date().toISOString(),
            }));
            set({ 
              data: mockPronoteData, 
              refreshing: false,
              reconnecting: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              dataSource: "network",
            });
          } else {
            console.log('[refreshWithSessionOnce] Fetching with session...');
            const data = await fetchWithSession({
              session_id: state.sessionId,
              days: 20,
            });
            
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
              ...data,
              cachedAt: new Date().toISOString(),
            }));
            
            console.log('[refreshWithSessionOnce] Success');
            set({ 
              data, 
              refreshing: false,
              reconnecting: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              dataSource: "network",
            });
          }
        } catch (e: any) {
          console.error('[refreshWithSessionOnce] Error:', e);
          if (e?.message === "session_expired") {
            await AsyncStorage.removeItem(SESSION_KEY);
            await AsyncStorage.removeItem(CACHE_KEY);
            set({ 
              refreshing: false,
              reconnecting: false, 
              error: "session_expired",
              data: undefined,
              sessionId: undefined,
              credentials: undefined,
              dataSource: undefined,
            });
          } else {
            set({ refreshing: false, reconnecting: false, error: e?.message ?? "Erreur inconnue" });
          }
        }
      },
      refresh: async () => {
        await get().refreshWithSessionOnce({ immediate: true });
      },
      clear: async () => {
        await AsyncStorage.removeItem(SESSION_KEY);
        await AsyncStorage.removeItem(CACHE_KEY);
        set({ 
          data: undefined, 
          error: undefined, 
          lastFetchAt: undefined, 
          credentials: undefined,
          sessionId: undefined,
          dataSource: undefined,
          reconnecting: false,
          booted: false,
          refreshing: false,
        });
      },
      loadFromCache: async () => {
        try {
          const sessionId = await AsyncStorage.getItem(SESSION_KEY);
          const cacheStr = await AsyncStorage.getItem(CACHE_KEY);
          
          if (sessionId && cacheStr) {
            const cache: CachedPayload = JSON.parse(cacheStr);
            const { cachedAt, ...data } = cache;
            set({ 
              data: data as FetchResponse,
              sessionId,
              dataSource: "cache",
              lastFetchAt: new Date(cachedAt).getTime(),
            });
            return true;
          }
          return false;
        } catch (e) {
          console.error("Failed to load from cache:", e);
          return false;
        }
      },
      bootOnce: async () => {
        const state = get();
        if (state.booted) {
          console.log('[bootOnce] Already booted, skipping');
          return;
        }
        
        console.log('[bootOnce] Starting boot...');
        set({ booted: true });
        
        const hasCache = await get().loadFromCache();
        
        if (hasCache) {
          console.log('[bootOnce] Cache loaded, refreshing with session...');
          await get().refreshWithSessionOnce({ immediate: true });
        } else {
          console.log('[bootOnce] No cache found');
        }
        
        if (!appStateListener) {
          appStateListener = AppState.addEventListener("change", (state) => {
            if (state === "background") {
              lastBackgroundAt = Date.now();
              console.log('[AppState] App went to background');
            } else if (state === "active") {
              const wasAwayFor = lastBackgroundAt ? Date.now() - lastBackgroundAt : 0;
              console.log(`[AppState] App became active, was away for ${wasAwayFor}ms`);
              if (wasAwayFor > 2 * 60 * 1000) {
                console.log('[AppState] Away for > 2 min, triggering refresh');
                usePronoteStore.getState().refreshWithSessionOnce({ immediate: true });
              }
            }
          });
        }
      },
    })
  )
);
