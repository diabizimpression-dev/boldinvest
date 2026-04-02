const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8001';
const DEV_TOKEN = 'dev';

async function apiFetch(endpoint: string) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { Authorization: `Bearer ${DEV_TOKEN}` },
  });
  return res.json();
}

export const api = {
  getMacroRegime: () => apiFetch('/api/v1/macro/regime'),
  getStockScore:  (ticker: string) => apiFetch(`/api/v1/stocks/${ticker}/score`),
  getPlaylists:   () => apiFetch('/api/v1/playlists'),
  getPlaylist:    (id: string) => apiFetch(`/api/v1/playlists/${id}`),
};
