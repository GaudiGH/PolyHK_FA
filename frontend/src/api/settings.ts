 const BASE = import.meta.env.VITE_API_BASE_URL ?? ''
 const API = `${BASE}/api`
 
 async function request<T>(url: string, init?: RequestInit): Promise<T> {
   const headers: Record<string, string> = { 'Content-Type': 'application/json' }
   if (init?.headers) Object.assign(headers, init.headers)
   const res = await fetch(`${API}${url}`, { ...init, headers })
   if (!res.ok) {
     const body = await res.text()
     throw new Error(`HTTP ${res.status}: ${body}`)
   }
   if (res.status === 204) return undefined as T
   return res.json()
 }
 
 export interface SettingItem {
   setting_key: string
   setting_value: string
   description: string | null
   updated_at: string | null
 }
 
 export const settingsApi = {
   list(): Promise<SettingItem[]> {
     return request('/settings')
   },
 
   upsert(key: string, value: string): Promise<SettingItem> {
     return request(`/settings/${encodeURIComponent(key)}`, {
       method: 'PUT',
       body: JSON.stringify({ setting_value: value }),
     })
   },
 
   delete(key: string): Promise<void> {
     return request(`/settings/${encodeURIComponent(key)}`, { method: 'DELETE' })
   },
 }
