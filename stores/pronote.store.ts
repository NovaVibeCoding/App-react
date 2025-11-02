import { create } from "zustand";
import { combine } from "zustand/middleware";
import type { FetchResponse } from "../services/pronote.types";
import { fetchPronote } from "../services/pronote.api";
import { mockPronoteData } from "../mocks/pronote.data";

export const usePronoteStore = create(
  combine(
    {
      data: undefined as FetchResponse | undefined,
      loading: false,
      error: undefined as string | undefined,
      lastFetchAt: undefined as number | undefined,
      credentials: undefined as { username: string; password: string } | undefined,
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
            set({ 
              data: mockPronoteData, 
              loading: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              credentials: { username: p.username, password: p.password }
            });
          } else {
            const data = await fetchPronote({
              username: p.username,
              password: p.password,
              days: p.days ?? 7,
              ...(p.start && { start: p.start }),
              ...(p.end && { end: p.end }),
            });
            set({ 
              data, 
              loading: false, 
              error: undefined, 
              lastFetchAt: Date.now(),
              credentials: { username: p.username, password: p.password }
            });
          }
        } catch (e: any) {
          set({ loading: false, error: e?.message ?? "Erreur inconnue" });
        }
      },
      refresh: async () => {
        const state = get();
        if (state.credentials) {
          set({ loading: true, error: undefined });
          try {
            const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
            
            if (isMockMode) {
              await new Promise((resolve) => setTimeout(resolve, 500));
              set({ 
                data: mockPronoteData, 
                loading: false, 
                error: undefined, 
                lastFetchAt: Date.now()
              });
            } else {
              const data = await fetchPronote({
                ...state.credentials,
                days: 20,
              });
              set({ 
                data, 
                loading: false, 
                error: undefined, 
                lastFetchAt: Date.now()
              });
            }
          } catch (e: any) {
            set({ loading: false, error: e?.message ?? "Erreur inconnue" });
          }
        }
      },
      clear: () => {
        set({ data: undefined, error: undefined, lastFetchAt: undefined, credentials: undefined });
      },
    })
  )
);