 export interface Asset {
   id: number
   cardno: string
   name: string
   category: string
   status: 'in_stock' | 'in_use' | 'under_repair' | 'retired'
   location: string | null
   purchase_date: string | null
   purchase_price: number | null
   description: string | null
   images: string[]
   created_at: string
   updated_at: string
 }
 
 export interface AssetListResponse {
   total: number
   page: number
   page_size: number
   items: Asset[]
 }
 
 export interface AssetCreatePayload {
   cardno: string
   name: string
   category: string
   status: string
   location?: string | null
   purchase_date?: string | null
   purchase_price?: number | null
   description?: string | null
 }
 
 export interface AssetUpdatePayload {
   name?: string
   category?: string
   status?: string
   location?: string | null
   purchase_date?: string | null
   purchase_price?: number | null
   description?: string | null
 }
 
 export interface AuditReportData {
   generated_at: string
   count: number
   items: Asset[]
 }
 
 export const STATUS_OPTIONS = [
   { value: 'in_stock', label: 'In Stock' },
   { value: 'in_use', label: 'In Use' },
   { value: 'under_repair', label: 'Under Repair' },
   { value: 'retired', label: 'Retired' },
 ] as const
 
 export const STATUS_LABELS: Record<string, string> = {
   in_stock: 'In Stock',
   in_use: 'In Use',
   under_repair: 'Under Repair',
   retired: 'Retired',
 }
