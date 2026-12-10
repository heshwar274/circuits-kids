import { lazy, Suspense } from 'react'
import App from './App'

// two extra pages: /privacy for parents, /admin for the owner (loaded only when opened)
const Privacy = lazy(() => import('./components/Privacy'))
const AdminPage = lazy(() => import('./components/AdminPage'))

export default function Root() {
  const path = window.location.pathname.replace(/\/+$/, '')
  return <Suspense fallback={null}>{path === '/privacy' ? <Privacy /> : path === '/admin' ? <AdminPage /> : <App />}</Suspense>
}
