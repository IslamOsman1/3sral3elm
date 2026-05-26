import { NavLink } from 'react-router-dom'
import { BookOpen, ExternalLink, Menu } from 'lucide-react'
import { useState } from 'react'

const facebookPageUrl = 'https://www.facebook.com/share/p/16qpVaGobb/'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/news', label: 'الأخبار' },
  { to: '/videos', label: 'الفيديوهات' },
  { to: '/followups', label: 'المتابعات' },
  { to: '/dashboard', label: 'لوحة التحكم' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <span className="brand-icon"><BookOpen size={24} /></span>
        <span>عصر العلم</span>
      </NavLink>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="فتح القائمة"><Menu /></button>
      <nav className={open ? 'nav-links open' : 'nav-links'}>
        {links.map(link => (
          <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)} className={({isActive}) => isActive ? 'active' : ''}>
            {link.label}
          </NavLink>
        ))}
        <a
          href={facebookPageUrl}
          target="_blank"
          rel="noreferrer"
          className="social-link"
          onClick={() => setOpen(false)}
        >
          <span>فيسبوك</span>
          <ExternalLink size={16} />
        </a>
      </nav>
    </header>
  )
}
