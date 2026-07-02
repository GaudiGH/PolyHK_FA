 import { Camera, Upload } from 'lucide-react'
 import { useRef, useState } from 'react'
 import { assetsApi } from '../api/assets'
 
 interface ImageUploadProps {
   cardno: string
   existingImages: string[]
   onSaved: () => void
 }
 
 export default function ImageUpload({ cardno, existingImages, onSaved }: ImageUploadProps) {
   const fileInputRef = useRef<HTMLInputElement>(null)
   const [uploading, setUploading] = useState(false)
   const [previews, setPreviews] = useState<string[]>([])
   const [error, setError] = useState<string | null>(null)
 
   const handleFiles = (files: FileList | null) => {
     if (!files || files.length === 0) return
     if (files.length + existingImages.length > 3) {
       setError('Maximum 3 photos per asset')
       return
     }
     setError(null)
     const newPreviews: string[] = []
     for (let i = 0; i < files.length; i++) {
       newPreviews.push(URL.createObjectURL(files[i]))
     }
     setPreviews(newPreviews)
 
     // Upload immediately
     setUploading(true)
     assetsApi
       .uploadImages(cardno, Array.from(files))
       .then(() => {
         setPreviews([])
         onSaved()
       })
       .catch((e) => setError((e as Error).message))
       .finally(() => setUploading(false))
   }
 
   const triggerCamera = () => {
     // Use capture attribute to prefer the rear camera
     const input = document.createElement('input')
     input.type = 'file'
     input.accept = 'image/*'
     input.capture = 'environment'
     input.multiple = true
     input.onchange = (e) => handleFiles((e.target as HTMLInputElement).files)
     input.click()
   }
 
   if (existingImages.length >= 3) {
     return (
       <p className="text-xs text-gray-400">Maximum 3 photos reached. Remove existing photos first to upload new ones.</p>
     )
   }
 
   return (
     <div>
       {error && <p className="text-xs text-red-600 mb-2">{error}</p>}
 
       {uploading && <p className="text-xs text-blue-600 mb-2">Uploading...</p>}
 
       {/* Preview before upload */}
       {previews.length > 0 && (
         <div className="flex gap-2 mb-2">
           {previews.map((src, i) => (
             <div key={i} className="relative">
               <img src={src} alt="Preview" className="w-16 h-16 object-cover rounded-lg border" />
             </div>
           ))}
         </div>
       )}
 
       <div className="flex gap-2">
         <button
           type="button"
           onClick={triggerCamera}
           disabled={uploading}
           className="flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
         >
           <Camera className="w-4 h-4" /> Take Photo
         </button>
         <button
           type="button"
           onClick={() => fileInputRef.current?.click()}
           disabled={uploading}
           className="flex items-center gap-1.5 border border-gray-300 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50"
         >
           <Upload className="w-4 h-4" /> Upload
         </button>
         <input
           ref={fileInputRef}
           type="file"
           accept="image/*"
           multiple
           className="hidden"
           onChange={(e) => handleFiles(e.target.files)}
         />
       </div>
 
       {existingImages.length > 0 && (
         <p className="text-xs text-gray-400 mt-1">{existingImages.length}/3 photos uploaded</p>
       )}
     </div>
   )
 }
