import type { FetchPayload, FetchResponse } from "./pronote.types";

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL ?? "https://back.lucarnepro.fr";
const API_KEY = process.env.EXPO_PUBLIC_API_KEY;

export async function ping() {
  const r = await fetch(`${BASE_URL}/ping`);
  if (!r.ok) throw new Error(`Ping failed: ${r.status}`);
  return r.json() as Promise<{
    ok: boolean;
    mode: "MOCK" | "REAL";
    include_content?: boolean;
  }>;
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
