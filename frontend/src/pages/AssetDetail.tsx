 import { useCallback, useEffect, useState } from 'react'
 import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Camera, Download, Edit, Trash2 } from 'lucide-react'
 import { assetsApi } from '../api/assets'
 import type { Asset } from '../types/asset'
 import { STATUS_LABELS } from '../types/asset'
 import ImageUpload from '../components/ImageUpload'
 
 export default function AssetDetail() {
   const { cardno } = useParams<{ cardno: string }>()
   const navigate = useNavigate()
   const [asset, setAsset] = useState<Asset | null>(null)
   const [loading, setLoading] = useState(true)
   const [error, setError] = useState<string | null>(null)
   const [showScanner, setShowScanner] = useState(false)
 
   const fetchAsset = useCallback(async () => {
     if (!cardno) return
     setLoading(true)
     setError(null)
     try {
       const data = await assetsApi.get(cardno)
       setAsset(data)
     } catch (e) {
       setError((e as Error).message)
     } finally {
       setLoading(false)
     }
   }, [cardno])
 
   useEffect(() => {
     fetchAsset()
   }, [fetchAsset])
 
   const handleDelete = async () => {
     if (!cardno || !confirm('Are you sure you want to delete this asset?')) return
     try {
       await assetsApi.delete(cardno)
       navigate('/')
     } catch (e) {
       alert('Delete failed: ' + (e as Error).message)
     }
   }
 
   const handleImagesSaved = () => {
     fetchAsset()
   }
 
   const handleScan = async () => {
     try {
       const { Html5Qrcode } = await import('html5-qrcode')
       const scanner = new Html5Qrcode('qr-reader')
       setShowScanner(true)
       scanner
         .start(
           { facingMode: 'environment' },
           { fps: 10, qrbox: { width: 250, height: 250 } },
           (decodedText) => {
             scanner.stop().catch(() => {})
             setShowScanner(false)
             // Extract cardno from URL path
             const match = decodedText.match(/\/fa\/(.+)/)
             if (match) {
               navigate(`/fa/${match[1]}`)
             } else {
               alert(`Scanned: ${decodedText}`)
             }
           },
           () => {},
         )
         .catch(() => {
           setShowScanner(false)
           alert('Camera access denied or not available')
         })
     } catch {
       alert('QR scanner not supported in this browser')
     }
   }
 
   if (loading) {
     return <div className="text-center py-12 text-gray-400 text-sm">Loading...</div>
   }
 
   if (error) {
     return (
       <div className="text-center py-12">
         <p className="text-red-600 text-sm mb-3">{error}</p>
         <Link to="/" className="text-blue-600 text-sm hover:underline">Back to list</Link>
       </div>
     )
   }
 
   if (!asset) return null
 
   return (
     <div>
       {/* Back button */}
       <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
         <ArrowLeft className="w-4 h-4" /> Back
       </Link>
 
       {/* Header */}
       <div className="flex items-start justify-between gap-3 mb-6">
         <div>
           <h1 className="text-xl font-bold">{asset.name}</h1>
           <p className="text-sm text-gray-500 mt-0.5">{asset.cardno}</p>
         </div>
         <div className="flex gap-2 shrink-0 no-print">
           <button
             onClick={handleScan}
             className="flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50"
             title="Scan QR code"
           >
             <Camera className="w-4 h-4" />
           </button>
           <Link
             to={`/fa/${asset.cardno}/edit`}
             className="flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50"
           >
             <Edit className="w-4 h-4" />
           </Link>
           <button
             onClick={handleDelete}
             className="flex items-center gap-1.5 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-sm hover:bg-red-50"
           >
             <Trash2 className="w-4 h-4" />
           </button>
         </div>
       </div>
 
       {/* QR Code Scanner */}
       {showScanner && (
         <div className="mb-6 no-print">
           <div id="qr-reader" className="max-w-sm mx-auto" />
           <button
             onClick={() => setShowScanner(false)}
             className="mt-2 text-sm text-gray-500 hover:text-gray-700 w-full text-center"
           >
             Cancel scan
           </button>
         </div>
       )}
 
       {/* Info grid */}
       <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm mb-6">
         <div>
           <span className="text-gray-400">Category</span>
           <p className="font-medium">{asset.category}</p>
         </div>
         <div>
           <span className="text-gray-400">Status</span>
           <p className="font-medium">
             <span
               className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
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
           </p>
         </div>
         <div>
           <span className="text-gray-400">Location</span>
           <p className="font-medium">{asset.location || '—'}</p>
         </div>
         <div>
           <span className="text-gray-400">Purchase Date</span>
           <p className="font-medium">{asset.purchase_date || '—'}</p>
         </div>
         <div>
           <span className="text-gray-400">Purchase Price</span>
           <p className="font-medium">
             {asset.purchase_price != null ? `$${asset.purchase_price.toLocaleString()}` : '—'}
           </p>
         </div>
       </div>
 
       {asset.description && (
         <div className="text-sm mb-6">
           <span className="text-gray-400 block mb-1">Description</span>
           <p className="text-gray-700">{asset.description}</p>
         </div>
       )}
 
       {/* QR Code */}
       <div className="mb-6">
         <div className="flex items-center gap-3">
           <img
             src={assetsApi.qrcodeUrl(asset.cardno)}
             alt={`QR code for ${asset.cardno}`}
             className="w-24 h-24 border border-gray-200 rounded-lg"
           />
           <a
             href={assetsApi.qrcodeUrl(asset.cardno)}
             download={`qrcode-${asset.cardno}.png`}
             className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline no-print"
           >
             <Download className="w-4 h-4" /> Download QR
           </a>
         </div>
       </div>
 
       {/* Photo upload */}
       <div className="mb-6 no-print">
         <h2 className="text-sm font-semibold mb-2">Photos</h2>
         <ImageUpload
           cardno={asset.cardno}
           existingImages={asset.images}
           onSaved={handleImagesSaved}
         />
       </div>
 
       {/* Display uploaded photos */}
       {asset.images.length > 0 && (
         <div className="grid grid-cols-3 gap-2">
           {asset.images.map((img) => (
             <img
               key={img}
               src={`${import.meta.env.VITE_API_BASE_URL ?? ''}/api/uploads/${img}`}
               alt="Asset photo"
               className="w-full aspect-square object-cover rounded-lg border border-gray-200"
             />
           ))}
         </div>
       )}
     </div>
   )
 }
