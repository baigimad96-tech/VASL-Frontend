import { API_URL } from "./api.js";

const CACHE_TTL = 60_000;
const cache = new Map();
const requests = new Map();

export function getCachedPublicResource(path) {
  return cache.get(path)?.data ?? null;
}

export function fetchPublicResource(path, { force = false } = {}) {
  const cached = cache.get(path);
  if (!force && cached && Date.now() - cached.updatedAt < CACHE_TTL) {
    return Promise.resolve(cached.data);
  }
  if (requests.has(path)) return requests.get(path);

  let request;
  request = fetch(`${API_URL}${path}`)
    .then((response) => {
      if (!response.ok) throw new Error(`Request failed (${response.status}).`);
      return response.json();
    })
    .then((data) => {
      cache.set(path, { data, updatedAt: Date.now() });
      return data;
    })
    .finally(() => {
      if (requests.get(path) === request) requests.delete(path);
    });
  requests.set(path, request);
  return request;
}
