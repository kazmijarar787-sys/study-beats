import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Student from './Student'
import Tools from './Tools'
import './index.css'
const Owner = lazy(() => import('./Owner'))
createRoot(document.getElementById('root')).render(
  location.pathname.startsWith('/owner-admin')
    ? <Suspense><Owner /></Suspense>
    : <><Student /><Tools /></>
)
