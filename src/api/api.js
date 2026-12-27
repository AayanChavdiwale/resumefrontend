const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export const session = () => { try { return JSON.parse(localStorage.getItem('session')) } catch { return null } }
export async function api(path, body, method = body ? 'POST' : 'GET') {
  const form = body instanceof FormData, token = session()?.token
  const res = await fetch(BASE + path, { method, body: form ? body : body && JSON.stringify(body),
    headers: { ...(body && !form && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) } })
    .catch(() => { throw new Error('Cannot reach the server. Check that the backend is running.') })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) { localStorage.removeItem('session'); location.reload() }
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Please check your input and try again.')
  return data
}
