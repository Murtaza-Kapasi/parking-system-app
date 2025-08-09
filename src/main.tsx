import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Signup from './Signup.tsx'
import { Toaster } from "@/components/ui/sonner"
import Signin from './Signin.tsx'
import UpdatePassword from './UpdatePassword.tsx'
import Dashboard from './Dashboard.tsx'
import ParkingSlots from './ParkingSlots.tsx'
import ProtectedRoute from './ProtectedRoute.tsx'
import Bookings from './Bookings.tsx'
import ManageLots from './ManageLots.tsx'
import ManageBookings from './ManageBookings.tsx'

const router = createBrowserRouter([
  { path: '/', element: <App />, children: [
    { index: true, element: <ProtectedRoute><Dashboard /></ProtectedRoute> },
    { path: 'lot/:lotId', element: <ProtectedRoute><ParkingSlots /></ProtectedRoute>},
    { path: 'bookings', element: <ProtectedRoute><Bookings /></ProtectedRoute> },
    { path: 'manage-lots', element: <ProtectedRoute><ManageLots /></ProtectedRoute> },
    { path: 'manage-bookings', element: <ProtectedRoute><ManageBookings /></ProtectedRoute> },
  ]},
  { path: 'signup', element: <Signup />},
  { path: 'signin', element: <Signin />},
  { path: 'update-password', element: <UpdatePassword />}
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster />
  </StrictMode>,
)
