 import { Route, Routes } from 'react-router-dom'
 import Layout from './components/Layout'
 import AssetList from './pages/AssetList'
 import AssetDetail from './pages/AssetDetail'
 import AssetForm from './pages/AssetForm'
 import AuditReport from './pages/AuditReport'
 import Settings from './pages/Settings'
 
 export default function App() {
   return (
     <Layout>
       <Routes>
         <Route path="/" element={<AssetList />} />
         <Route path="/fa/new" element={<AssetForm />} />
         <Route path="/fa/:cardno" element={<AssetDetail />} />
         <Route path="/fa/:cardno/edit" element={<AssetForm />} />
         <Route path="/audit" element={<AuditReport />} />
         <Route path="/settings" element={<Settings />} />
       </Routes>
     </Layout>
   )
 }
