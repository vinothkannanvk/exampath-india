import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { ExamsProvider } from './hooks/useExams'
import { LangProvider } from './hooks/useLang'
import { SavedProvider } from './hooks/useSaved'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <LangProvider>
        <SavedProvider>
          <ExamsProvider>
            <App />
          </ExamsProvider>
        </SavedProvider>
      </LangProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
