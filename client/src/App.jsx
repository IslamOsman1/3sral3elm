import { Outlet } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import BreakingNewsBar from './components/BreakingNewsBar.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <BreakingNewsBar />
    </div>
  )
}
