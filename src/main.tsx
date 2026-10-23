import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/geist'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom'
import { registerSW } from 'virtual:pwa-register'
import { AppShell } from './components/AppShell'
import Coach from './pages/Coach'
import Community from './pages/Community'
import Home from './pages/Home'
import NewRequest from './pages/NewRequest'
import Rewards from './pages/Rewards'
import Services from './pages/Services'
import Settings from './pages/Settings'
import Track from './pages/Track'
import { AppProvider } from './store'

// Hash routing keeps deep links working on any static host without server rewrites.
const router = createHashRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/track', element: <Navigate to="/track/recycling" replace /> },
      { path: '/track/:kind', element: <Track /> },
      { path: '/rewards', element: <Rewards /> },
      { path: '/community', element: <Community /> },
      { path: '/services', element: <Services /> },
      { path: '/services/new', element: <NewRequest /> },
      { path: '/coach', element: <Coach /> },
      { path: '/settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

// Offline support. When a new version is deployed, the new service worker takes over and the page
// reloads once, so nobody is left on a stale cached build.
registerSW({ immediate: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  </StrictMode>,
)
