import { lazy, Suspense } from 'react'
import App from './App'
import AccessDenied from './components/AccessDenied'
import { LoadProblem, NewVersion } from './components/NewVersion'

// extra pages, loaded only when opened: /privacy (parents), /teacher, /school, /admin (owner), /phone (a real phone as the remote control)
const Privacy = lazy(() => import('./components/Privacy'))
const AdminPage = lazy(() => import('./components/AdminPage'))
const TeacherPage = lazy(() => import('./components/TeacherPage'))
const SchoolPage = lazy(() => import('./components/SchoolPage'))
const PhonePage = lazy(() => import('./components/PhonePage'))

const PAGES: Record<string, ReturnType<typeof lazy>> = { '/privacy': Privacy, '/admin': AdminPage, '/teacher': TeacherPage, '/school': SchoolPage, '/phone': PhonePage }

export default function Root() {
  const path = window.location.pathname.replace(/\/+$/, '')
  const Page = PAGES[path]
  return (
    <LoadProblem>
      <Suspense fallback={null}>{Page ? <Page /> : <App />}</Suspense>
      {!Page && <AccessDenied />}
      <NewVersion app={!Page} />
    </LoadProblem>
  )
}
