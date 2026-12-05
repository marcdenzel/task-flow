/* eslint-disable react-refresh/only-export-components */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

// Self-hosted Roboto (matches the reference UI typography). Latin subset only.
import '@fontsource/roboto/latin-400.css'
import '@fontsource/roboto/latin-500.css'
import '@fontsource/roboto/latin-600.css'
import '@fontsource/roboto/latin-700.css'

// Auth pages use Plus Jakarta Sans (scoped to the auth subtree in AuthLayout).
import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/500.css'
import '@fontsource/plus-jakarta-sans/600.css'
import '@fontsource/plus-jakarta-sans/700.css'

import './index.css'
import App from './App.jsx'
import RateLimitedInterface from './components/RateLimiterUI.jsx'
import { RateLimitProvider, useRateLimit } from './context/RateLimitContext.jsx'
import { TeamsProvider } from './context/TeamsContext.jsx'
import { appTheme, MODE_STORAGE_KEY } from './theme.js'
import { BrowserRouter } from "react-router"
import {AuthProvider} from "./auth/AuthContext.jsx"



function RateLimitHost() {
  const { state, closeRateLimit } = useRateLimit();
  return (
    <RateLimitedInterface
      open={state.open}
      onClose={closeRateLimit}
      onRetry={state.onRetry}
      message={state.message}
      retryAfter={state.retryAfter}
      severity={state.severity}
    />
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StyledEngineProvider injectFirst>
      <ThemeProvider
        theme={appTheme}
        defaultMode="system"
        modeStorageKey={MODE_STORAGE_KEY}
        disableTransitionOnChange
      >
          <CssBaseline enableColorScheme />
          <BrowserRouter>
          <AuthProvider>
            <RateLimitProvider>
              <TeamsProvider>
                <App />
                <RateLimitHost />
              </TeamsProvider>
            </RateLimitProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </StyledEngineProvider>
  </StrictMode>,
)
