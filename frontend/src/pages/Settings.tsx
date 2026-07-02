 import { useCallback, useEffect, useState } from 'react'
 import { Save } from 'lucide-react'
 import { settingsApi, type SettingItem } from '../api/settings'
 
 export default function Settings() {
   const [items, setItems] = useState<SettingItem[]>([])
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState<string | null>(null)
   const [savingKey, setSavingKey] = useState<string | null>(null)
   const [values, setValues] = useState<Record<string, string>>({})
 
   const fetchSettings = useCallback(async () => {
     setLoading(true)
     setError(null)
     try {
       const data = await settingsApi.list()
       setItems(data)
       const v: Record<string, string> = {}
       data.forEach((s) => { v[s.setting_key] = s.setting_value })
       setValues(v)
     } catch (e) {
       setError((e as Error).message)
     } finally {
       setLoading(false)
     }
   }, [])
 
   useEffect(() => {
     fetchSettings()
   }, [fetchSettings])
 
   const handleSave = async (key: string) => {
     setSavingKey(key)
     setError(null)
     try {
       await settingsApi.upsert(key, values[key])
       await fetchSettings()
     } catch (e) {
       setError((e as Error).message)
     } finally {
       setSavingKey(null)
     }
   }
 
   const inputClass =
     'w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
 
   return (
     <div>
       <h1 className="text-xl font-bold mb-6">Settings</h1>
 
       {error && (
         <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>
       )}
 
       {loading && (
         <div className="text-center py-12 text-gray-400 text-sm">Loading...</div>
       )}
 
       {!loading && items.length === 0 && (
         <div className="text-center py-12 text-gray-400 text-sm">
           <p>No settings found.</p>
         </div>
       )}
 
       {!loading && items.length > 0 && (
         <div className="overflow-x-auto">
           <table className="w-full text-sm">
             <thead>
               <tr className="bg-gray-100">
                 <th className="text-left px-3 py-2 font-medium w-48">Key</th>
                 <th className="text-left px-3 py-2 font-medium">Value</th>
                 <th className="text-left px-3 py-2 font-medium hidden md:table-cell">Description</th>
                 <th className="text-right px-3 py-2 font-medium w-20">Action</th>
               </tr>
             </thead>
             <tbody>
               {items.map((item) => (
                 <tr key={item.setting_key} className="border-b border-gray-100">
                   <td className="px-3 py-2 font-mono text-xs">{item.setting_key}</td>
                   <td className="px-3 py-2">
                     <input
                       type="text"
                       value={values[item.setting_key] ?? ''}
                       onChange={(e) =>
                         setValues((prev) => ({ ...prev, [item.setting_key]: e.target.value }))
                       }
                       className={inputClass}
                     />
                   </td>
                   <td className="px-3 py-2 text-gray-500 text-xs hidden md:table-cell">
                     {item.description || '—'}
                   </td>
                   <td className="px-3 py-2 text-right">
                     <button
                       onClick={() => handleSave(item.setting_key)}
                       disabled={savingKey === item.setting_key}
                       className="flex items-center gap-1 ml-auto bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                     >
                       <Save className="w-3 h-3" />
                       {savingKey === item.setting_key ? '...' : 'Save'}
                     </button>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>
       )}
     </div>
   )
 }
