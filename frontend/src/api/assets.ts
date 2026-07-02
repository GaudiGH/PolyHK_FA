 import type { Asset, AssetListResponse, AssetCreatePayload, AssetUpdatePayload, AuditReportData } from '../types/asset'
 
 const BASE = import.meta.env.VITE_API_BASE_URL ?? ''
 const API = `${BASE}/api`
 
 async function request<T>(url: string, init?: RequestInit): Promise<T> {
   const res = await fetch(`${API}${url}`, {
     ...init,
     headers: { 'Content-Type': 'application/json', ...init?.headers },
   })
   if (!res.ok) {
     const body = await res.text()
     throw new Error(`HTTP ${res.status}: ${body}`)
   }
   // 204 No Content
   if (res.status === 204) return undefined as T
   return res.json()
 }
 
 export const assetsApi = {
   list(params?: {
     q?: string
     status?: string
     category?: string
     sort_by?: string
     sort_order?: string
     page?: number
     page_size?: number
   }): Promise<AssetListResponse> {
     const qs = new URLSearchParams()
     if (params) {
       Object.entries(params).forEach(([k, v]) => {
         if (v !== undefined && v !== '') qs.set(k, String(v))
       })
     }
     return request(`/assets?${qs}`)
   },
 
   categories(): Promise<string[]> {
     return request('/assets/categories')
   },
 
   get(cardno: string): Promise<Asset> {
     return request(`/assets/${encodeURIComponent(cardno)}`)
   },
 
   create(data: AssetCreatePayload): Promise<Asset> {
     return request('/assets', { method: 'POST', body: JSON.stringify(data) })
   },
 
   update(cardno: string, data: AssetUpdatePayload): Promise<Asset> {
     return request(`/assets/${encodeURIComponent(cardno)}`, {
       method: 'PUT',
       body: JSON.stringify(data),
     })
   },
 
   delete(cardno: string): Promise<void> {
     return request(`/assets/${encodeURIComponent(cardno)}`, { method: 'DELETE' })
   },
 
   uploadImages(cardno: string, files: File[]): Promise<Asset> {
     const form = new FormData()
     files.forEach((f) => form.append('files', f))
     return fetch(`${API}/assets/${encodeURIComponent(cardno)}/images`, {
       method: 'POST',
       body: form,
     }).then((r) => {
       if (!r.ok) throw new Error(`Upload failed: ${r.status}`)
       return r.json()
     })
   },
 
   qrcodeUrl(cardno: string): string {
     return `${API}/assets/${encodeURIComponent(cardno)}/qrcode`
   },
 
   // Report endpoints
   excelDownloadUrl(params?: { category?: string; status?: string }): string {
     const qs = new URLSearchParams()
     if (params?.category) qs.set('category', params.category)
     if (params?.status) qs.set('status', params.status)
     return `${API}/reports/excel?${qs}`
   },
 
   printReport(params?: { category?: string; status?: string }): Promise<AuditReportData> {
     const qs = new URLSearchParams()
     if (params?.category) qs.set('category', params.category)
     if (params?.status) qs.set('status', params.status)
     return request(`/reports/print?${qs}`)
   },
 }
