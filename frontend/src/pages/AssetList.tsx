 import { useCallback, useEffect, useState } from 'react'
 import { Link } from 'react-router-dom'
 import { Plus, Search, QrCode, ChevronLeft, ChevronRight } from 'lucide-react'
 import { assetsApi } from '../api/assets'
 import type { Asset } from '../types/asset'
 import { STATUS_LABELS } from '../types/asset'
 
 export default function AssetList() {
   const [items, setItems] = useState<Asset[]>([])
   const [total, setTotal] = useState(0)
   const [page, setPage] = useState(1)
   const [pageSize, setPageSize] = useState(20)
   const [search, setSearch] = useState('')
   const [statusFilter, setStatusFilter] = useState('')
   const [categories, setCategories] = useState<string[]>([])
   const [categoryFilter, setCategoryFilter] = useState('')
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState<string | null>(null)
 
   const fetchList = useCallback(async () => {
     setLoading(true)
     setError(null)
     try {
       const data = await assetsApi.list({
         q: search || undefined,
         status: statusFilter || undefined,
         category: categoryFilter || undefined,
         page,
         page_size: pageSize,
         sort_by: 'created_at',
         sort_order: 'desc',
       })
       setItems(data.items)
       setTotal(data.total)
     } catch (e) {
       setError((e as Error).message)
     } finally {
       setLoading(false)
     }
   }, [search, statusFilter, categoryFilter, page, pageSize])
 
   useEffect(() => {
     fetchList()
   }, [fetchList])
 
   useEffect(() => {
     assetsApi.categories().then(setCategories).catch(() => {})
   }, [])
 
   // Debounced search
   const [searchInput, setSearchInput] = useState('')
   useEffect(() => {
     const t = setTimeout(() => setSearch(searchInput), 300)
     return () => clearTimeout(t)
   }, [searchInput])
 
   const totalPages = Math.ceil(total / pageSize)
 
   return (
     <div>
       {/* Header */}
       <div className="flex items-center justify-between mb-4">
         <h1 className="text-xl font-bold">Fixed Assets</h1>
         <Link
           to="/fa/new"
           className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
         >
           <Plus className="w-4 h-4" />
           <span>Add</span>
         </Link>
       </div>
 
       {/* Filters */}
       <div className="flex flex-wrap gap-2 mb-4">
         <div className="relative flex-1 min-w-[200px]">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
           <input
             type="text"
             placeholder="Search cardno, name, category..."
             value={searchInput}
             onChange={(e) => { setSearchInput(e.target.value); setPage(1) }}
             className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
           />
         </div>
         <select
           value={statusFilter}
           onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
           className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
         >
           <option value="">All Status</option>
           {Object.entries(STATUS_LABELS).map(([k, v]) => (
             <option key={k} value={k}>{v}</option>
           ))}
         </select>
         <select
           value={categoryFilter}
           onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
           className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
         >
           <option value="">All Categories</option>
           {categories.map((c) => (
             <option key={c} value={c}>{c}</option>
           ))}
         </select>
         <select
           value={pageSize}
           onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
           className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
         >
           <option value="10">10 / page</option>
           <option value="20">20 / page</option>
           <option value="50">50 / page</option>
         </select>
       </div>
 
       {/* Error */}
       {error && (
         <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>
       )}
 
       {/* Loading */}
       {loading && (
         <div className="text-center py-12 text-gray-400 text-sm">Loading...</div>
       )}
 
       {/* Empty state */}
       {!loading && !error && items.length === 0 && (
         <div className="text-center py-12 text-gray-400">
           <QrCode className="w-12 h-12 mx-auto mb-3 opacity-30" />
           <p className="text-sm">No assets found.</p>
           <Link to="/fa/new" className="text-blue-600 text-sm mt-1 inline-block hover:underline">
             Add your first asset
           </Link>
         </div>
       )}
 
       {/* Asset list */}
       {!loading && items.length > 0 && (
         <>
           <div className="space-y-2">
             {items.map((asset) => (
               <Link
                 key={asset.id}
                 to={`/fa/${asset.cardno}`}
                 className="block bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all"
               >
                 <div className="flex items-start justify-between gap-2">
                   <div className="min-w-0">
                     <div className="font-semibold text-sm truncate">{asset.name}</div>
                     <div className="text-xs text-gray-500 mt-0.5">{asset.cardno}</div>
                   </div>
                   <span
                     className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                       asset.status === 'in_stock'
                         ? 'bg-green-100 text-green-700'
                         : asset.status === 'in_use'
                           ? 'bg-blue-100 text-blue-700'
                           : asset.status === 'under_repair'
                             ? 'bg-yellow-100 text-yellow-700'
                             : 'bg-gray-100 text-gray-600'
                     }`}
                   >
                     {STATUS_LABELS[asset.status]}
                   </span>
                 </div>
                 <div className="flex gap-3 mt-2 text-xs text-gray-400">
                   <span>{asset.category}</span>
                   {asset.location && <span>{asset.location}</span>}
                   {asset.images.length > 0 && <span>{asset.images.length} photo(s)</span>}
                 </div>
               </Link>
             ))}
           </div>
 
           {/* Pagination with page numbers */}
           {totalPages > 1 && (
             <div className="flex flex-wrap items-center justify-center gap-2 mt-6 text-sm">
               <button
                 disabled={page <= 1}
                 onClick={() => setPage((p) => p - 1)}
                 className="flex items-center gap-1 px-3 py-1.5 border rounded-lg disabled:opacity-30 hover:bg-gray-50"
               >
                 <ChevronLeft className="w-4 h-4" />
               </button>
               {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                 <button
                   key={p}
                   onClick={() => setPage(p)}
                   className={`px-3 py-1.5 border rounded-lg transition-colors ${
                     p === page
                       ? 'bg-blue-600 text-white border-blue-600'
                       : 'hover:bg-gray-50'
                   }`}
                 >
                   {p}
                 </button>
               ))}
               <button
                 disabled={page >= totalPages}
                 onClick={() => setPage((p) => p + 1)}
                 className="flex items-center gap-1 px-3 py-1.5 border rounded-lg disabled:opacity-30 hover:bg-gray-50"
               >
                 <ChevronRight className="w-4 h-4" />
               </button>
               <span className="text-gray-400 ml-1">
                 {total} total
               </span>
             </div>
           )}
         </>
       )}
     </div>
   )
 }
