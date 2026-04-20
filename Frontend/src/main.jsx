import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css'
import App from './App.jsx'
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';

const GOOGLE_CLIENT_ID = '147027342666-r0meh942ds38k9raoar2dpri3p52sjrb.apps.googleusercontent.com';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminAuthProvider>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <App />
      </GoogleOAuthProvider>
    </AdminAuthProvider>
  </StrictMode>,
)
