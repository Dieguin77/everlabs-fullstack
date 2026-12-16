import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { store } from './store/store'
import { Provider } from 'react-redux'
import { setUnauthorizedHandler, warmUpBackend } from './services/api'
import { sessionExpired } from './store/slices/authSlice'

// Wake a sleeping free-tier backend while the visitor is still on the login screen.
warmUpBackend()
setUnauthorizedHandler(() => store.dispatch(sessionExpired()))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)
