 import { useEffect, useState } from 'react'
 import { Download, Printer } from 'lucide-react'
 import { assetsApi } from '../api/assets'
 import type { Asset, AuditReportData } from '../types/asset'
 import { STATUS_LABELS } from '../types/asset'
 
 export default function AuditReport() {
   const [data, setData] = useState<AuditReportData | null>(null)
   const [categories, setCategories] = useState<string[]>([])
   const [categoryFilter, setCategoryFilter] = useState('')
   const [statusFilter, setStatusFilter] = useState('')
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState<string | null>(null)
 
   useEffect(() => {
     assetsApi.categories().then(setCategories).catch(() => {})
   }, [])
 
   useEffect(() => {
     setLoading(true)
     setError(null)
     assetsApi
       .printReport({
         category: categoryFilter || undefined,
         status: statusFilter || undefined,
       })
       .then(setData)
       .catch((e) => setError((e as Error).message))
       .finally(() => setLoading(false))
   }, [categoryFilter, statusFilter])
 
   const handlePrint = () => window.print()
 
   const handleExcelDownload = () => {
     const url = assetsApi.excelDownloadUrl({
       category: categoryFilter || undefined,
       status: statusFilter || undefined,
     })
     window.open(url, '_blank')
   }
 
   // Group by category for display
   const grouped: Record<string, Asset[]> = {}
   if (data) {
     for (const item of data.items) {
       if (!grouped[item.category]) grouped[item.category] = []
       grouped[item.category].push(item)
     }
   }
 
   return (
     <div>
       {/* Controls — hidden when printing */}
       <div className="no-print mb-4">
         <div className="flex items-center justify-between mb-4">
           <h1 className="text-xl font-bold">Audit Report</h1>
           <div className="flex gap-2">
             <button
               onClick={handlePrint}
               className="flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50"
             >
               <Printer className="w-4 h-4" /> Print
             </button>
             <button
               onClick={handleExcelDownload}
               className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700"
             >
               <Download className="w-4 h-4" /> Excel
             </button>
           </div>
         </div>
 
         <div className="flex flex-wrap gap-2">
           <select
             value={categoryFilter}
             onChange={(e) => setCategoryFilter(e.target.value)}
             className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
           >
             <option value="">All Categories</option>
             {categories.map((c) => (
               <option key={c} value={c}>{c}</option>
             ))}
           </select>
           <select
             value={statusFilter}
             onChange={(e) => setStatusFilter(e.target.value)}
             className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
           >
             <option value="">All Statuses</option>
             {Object.entries(STATUS_LABELS).map(([k, v]) => (
               <option key={k} value={k}>{v}</option>
             ))}
           </select>
         </div>
       </div>
 
       {error && (
         <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4 no-print">{error}</div>
       )}
 
       {loading && (
         <div className="text-center py-12 text-gray-400 text-sm no-print">Loading...</div>
       )}
 
       {/* Report content */}
       {data && !loading && (
         <div>
           {/* Header info */}
           <div className="text-center mb-6 print:mb-4">
             <h2 className="text-lg font-bold">Fixed Assets Audit Report</h2>
             <p className="text-sm text-gray-500">
               Generated: {new Date(data.generated_at).toLocaleString()}
               &nbsp;|&nbsp;Total: {data.count} assets
             </p>
           </div>
 
           {/* Category groups */}
           {Object.entries(grouped).map(([category, assets]) => (
             <div key={category} className="mb-6">
               <h3 className="text-base font-semibold border-b border-gray-300 pb-1 mb-2">
                 {category}
                 <span className="text-sm font-normal text-gray-400 ml-2">({assets.length})</span>
               </h3>
 
               {/* Cards for mobile, table for larger screens */}
               <div className="hidden sm:block overflow-x-auto">
                 <table className="w-full text-xs">
                   <thead>
                     <tr className="bg-gray-100">
                       <th className="text-left px-2 py-1.5 font-medium">Card No</th>
                       <th className="text-left px-2 py-1.5 font-medium">Name</th>
                       <th className="text-left px-2 py-1.5 font-medium">Status</th>
                       <th className="text-left px-2 py-1.5 font-medium">Location</th>
                       <th className="text-left px-2 py-1.5 font-medium">Purchase Date</th>
                       <th className="text-right px-2 py-1.5 font-medium">Price</th>
                     </tr>
                   </thead>
                   <tbody>
                     {assets.map((a) => (
                       <tr key={a.id} className="border-b border-gray-100">
                         <td className="px-2 py-1.5 font-mono">{a.cardno}</td>
                         <td className="px-2 py-1.5">{a.name}</td>
                         <td className="px-2 py-1.5">{STATUS_LABELS[a.status]}</td>
                         <td className="px-2 py-1.5">{a.location || '—'}</td>
                         <td className="px-2 py-1.5">{a.purchase_date || '—'}</td>
                         <td className="px-2 py-1.5 text-right">
                           {a.purchase_price != null ? `$${a.purchase_price.toLocaleString()}` : '—'}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
 
               {/* Mobile card view */}
               <div className="sm:hidden space-y-2">
                 {assets.map((a) => (
                   <div key={a.id} className="border border-gray-200 rounded-lg p-3 text-sm">
                     <div className="font-semibold">{a.name}</div>
                     <div className="text-xs text-gray-500 mt-0.5">{a.cardno}</div>
                     <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5 text-xs text-gray-600">
                       <span>{STATUS_LABELS[a.status]}</span>
                       {a.location && <span>{a.location}</span>}
                       {a.purchase_date && <span>{a.purchase_date}</span>}
                       {a.purchase_price != null && <span>${a.purchase_price.toLocaleString()}</span>}
                     </div>
                   </div>
                 ))}
               </div>
             </div>
           ))}
 
           {/* Signature lines for print */}
           <div className="hidden print:block mt-12 grid grid-cols-2 gap-8">
             <div className="border-t border-gray-400 pt-2 text-sm text-center">
               Prepared by
             </div>
             <div className="border-t border-gray-400 pt-2 text-sm text-center">
               Verified by
             </div>
           </div>
         </div>
       )}
     </div>
   )
 }
