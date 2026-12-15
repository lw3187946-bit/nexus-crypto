import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

try {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
} catch (error) {
  console.error("App Crash:", error);
  document.getElementById('root').innerHTML = `<h1 style="color:red; padding:20px;">Error Loading App: ${error.message}</h1>`;
}
