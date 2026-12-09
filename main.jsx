import { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import Student from './Student'
import Tools from './Tools'
import { StudentExtras, OwnerNames } from './Extras'
import './index.css'
const Owner = lazy(() => import('./Owner'))
createRoot(document.getElementById('root')).render(
  location.pathname.startsWith('/owner-admin')
    ? <Suspense><Owner /><OwnerNames /></Suspense>
    : <><Student /><StudentExtras /><Tools /></>
)
