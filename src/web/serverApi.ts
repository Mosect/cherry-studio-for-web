const BASE = '/api'

async function request<T = any>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options)
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`)
  return res.json()
}

export const serverApi = {
  // ---- HTTP helpers ----
  get: <T = any>(path: string) => request<T>(`${BASE}${path}`),
  post: <T = any>(path: string, body?: unknown) =>
    request<T>(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }),
  put: <T = any>(path: string, body?: unknown) =>
    request<T>(`${BASE}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    }),
  del: <T = any>(path: string) => request<T>(`${BASE}${path}`, { method: 'DELETE' }),

  // ---- PDF ----
  pdf: {
    extract: (path: string): Promise<string> => serverApi.post('/pdf/extract', { path }).then((d: any) => d.text)
  },

  // ---- File helpers (server-side path based) ----
  file: {
    isText: (path: string): Promise<boolean> =>
      serverApi.get(`/file/istext?path=${encodeURIComponent(path)}`).then((d: any) => d.result),
    isSupported: (path: string, exts: string[]): Promise<boolean> =>
      serverApi
        .get(`/file/supported?path=${encodeURIComponent(path)}&exts=${exts.join(',')}`)
        .then((d: any) => d.result),
    filterSupported: (files: { path: string }[], exts: string[]): Promise<{ path: string }[]> =>
      serverApi.post('/file/filter', { files, exts }).then((d: any) => d.files)
  }
}
