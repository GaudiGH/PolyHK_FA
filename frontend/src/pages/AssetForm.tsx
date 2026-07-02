 import { useEffect, useState } from 'react'
 import { useNavigate, useParams, Link } from 'react-router-dom'
 import { ArrowLeft, Save } from 'lucide-react'
 import { assetsApi } from '../api/assets'
 import { STATUS_OPTIONS } from '../types/asset'
 
 interface FormData {
   cardno: string
   name: string
   category: string
   status: string
   location: string
   purchase_date: string
   purchase_price: string
   description: string
 }
 
 const emptyForm: FormData = {
   cardno: '',
   name: '',
   category: '',
   status: 'in_stock',
   location: '',
   purchase_date: '',
   purchase_price: '',
   description: '',
 }
 
 export default function AssetForm() {
   const { cardno } = useParams<{ cardno: string }>()
   const navigate = useNavigate()
   const isEdit = Boolean(cardno)
 
   const [form, setForm] = useState<FormData>(emptyForm)
   const [saving, setSaving] = useState(false)
   const [error, setError] = useState<string | null>(null)
 
   useEffect(() => {
     if (!cardno) return
     assetsApi
       .get(cardno)
       .then((asset) => {
         setForm({
           cardno: asset.cardno,
           name: asset.name,
           category: asset.category,
           status: asset.status,
           location: asset.location ?? '',
           purchase_date: asset.purchase_date ?? '',
           purchase_price: asset.purchase_price != null ? String(asset.purchase_price) : '',
           description: asset.description ?? '',
         })
       })
       .catch((e) => setError((e as Error).message))
   }, [cardno])
 
   const handleChange = (field: keyof FormData, value: string) => {
     setForm((prev) => ({ ...prev, [field]: value }))
   }
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault()
     setSaving(true)
     setError(null)
     try {
       if (isEdit && cardno) {
         await assetsApi.update(cardno, {
           name: form.name,
           category: form.category,
           status: form.status,
           location: form.location || null,
           purchase_date: form.purchase_date || null,
           purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
           description: form.description || null,
         })
         navigate(`/fa/${cardno}`)
       } else {
         const created = await assetsApi.create({
           cardno: form.cardno,
           name: form.name,
           category: form.category,
           status: form.status,
           location: form.location || null,
           purchase_date: form.purchase_date || null,
           purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
           description: form.description || null,
         })
         navigate(`/fa/${created.cardno}`)
       }
     } catch (e) {
       setError((e as Error).message)
     } finally {
       setSaving(false)
     }
   }
 
   const inputClass =
     'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
   const labelClass = 'block text-sm font-medium text-gray-700 mb-1'
 
   return (
     <div>
       <Link
         to={isEdit ? `/fa/${cardno}` : '/'}
         className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
       >
         <ArrowLeft className="w-4 h-4" /> Back
       </Link>
 
       <h1 className="text-xl font-bold mb-6">{isEdit ? 'Edit Asset' : 'Add Asset'}</h1>
 
       {error && (
         <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">{error}</div>
       )}
 
       <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
         <div>
           <label className={labelClass}>Card No *</label>
           <input
             type="text"
             required
             disabled={isEdit}
             value={form.cardno}
             onChange={(e) => handleChange('cardno', e.target.value)}
             className={`${inputClass} ${isEdit ? 'bg-gray-100 text-gray-500' : ''}`}
             placeholder="e.g. FA-2026-0001"
           />
         </div>
 
         <div>
           <label className={labelClass}>Name *</label>
           <input
             type="text"
             required
             value={form.name}
             onChange={(e) => handleChange('name', e.target.value)}
             className={inputClass}
           />
         </div>
 
         <div>
           <label className={labelClass}>Category *</label>
           <input
             type="text"
             required
             value={form.category}
             onChange={(e) => handleChange('category', e.target.value)}
             className={inputClass}
             placeholder="e.g. Electronics, Furniture"
           />
         </div>
 
         <div>
           <label className={labelClass}>Status</label>
           <select
             value={form.status}
             onChange={(e) => handleChange('status', e.target.value)}
             className={inputClass}
           >
             {STATUS_OPTIONS.map((opt) => (
               <option key={opt.value} value={opt.value}>{opt.label}</option>
             ))}
           </select>
         </div>
 
         <div>
           <label className={labelClass}>Location</label>
           <input
             type="text"
             value={form.location}
             onChange={(e) => handleChange('location', e.target.value)}
             className={inputClass}
             placeholder="Department or physical location"
           />
         </div>
 
         <div>
           <label className={labelClass}>Purchase Date</label>
           <input
             type="date"
             value={form.purchase_date}
             onChange={(e) => handleChange('purchase_date', e.target.value)}
             className={inputClass}
           />
         </div>
 
         <div>
           <label className={labelClass}>Purchase Price ($)</label>
           <input
             type="number"
             step="0.01"
             min="0"
             value={form.purchase_price}
             onChange={(e) => handleChange('purchase_price', e.target.value)}
             className={inputClass}
           />
         </div>
 
         <div>
           <label className={labelClass}>Description</label>
           <textarea
             rows={3}
             value={form.description}
             onChange={(e) => handleChange('description', e.target.value)}
             className={inputClass}
           />
         </div>
 
         <button
           type="submit"
           disabled={saving}
           className="flex items-center gap-1.5 bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
         >
           <Save className="w-4 h-4" />
           {saving ? 'Saving...' : isEdit ? 'Update Asset' : 'Create Asset'}
         </button>
       </form>
     </div>
   )
 }
