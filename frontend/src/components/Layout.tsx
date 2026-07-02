 import { type ReactNode } from 'react'
 import { Link, useLocation } from 'react-router-dom'
 import { ClipboardList, FileSpreadsheet, Plus, Settings } from 'lucide-react'
 
 interface LayoutProps {
   children: ReactNode
 }
 
 export default function Layout({ children }: LayoutProps) {
   const { pathname } = useLocation()
 
   const navItems = [
     { to: '/', label: 'Assets', icon: ClipboardList },
     { to: '/fa/new', label: 'Add', icon: Plus },
     { to: '/audit', label: 'Audit', icon: FileSpreadsheet },
     { to: '/settings', label: 'Settings', icon: Settings },
   ]
 
   return (
     <div className="min-h-screen flex flex-col">
       <header className="bg-white border-b border-gray-200 no-print sticky top-0 z-40">
         <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
           <Link to="/" className="text-lg font-bold text-blue-600 tracking-tight">
             FA Manager
           </Link>
           <nav className="flex gap-1">
             {navItems.map(({ to, label, icon: Icon }) => {
               const active = pathname === to
               return (
                 <Link
                   key={to}
                   to={to}
                   className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                     active
                       ? 'bg-blue-50 text-blue-700'
                       : 'text-gray-600 hover:bg-gray-100'
                   }`}
                 >
                   <Icon className="w-4 h-4" />
                   <span className="hidden sm:inline">{label}</span>
                 </Link>
               )
             })}
           </nav>
         </div>
       </header>
       <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
         {children}
       </main>
     </div>
   )
 }
