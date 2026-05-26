import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import Home from './pages/Home.jsx'
import News from './pages/News.jsx'
import Videos from './pages/Videos.jsx'
import Followups from './pages/Followups.jsx'
import Dashboard from './pages/Dashboard.jsx'
import ContentDetails from './pages/ContentDetails.jsx'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="news" element={<News />} />
          <Route path="news/:id" element={<ContentDetails section="news" />} />
          <Route path="videos" element={<Videos />} />
          <Route path="videos/:id" element={<ContentDetails section="videos" />} />
          <Route path="followups" element={<Followups />} />
          <Route path="followups/:id" element={<ContentDetails section="followups" />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
