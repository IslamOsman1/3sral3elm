import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, X } from 'lucide-react'
import { getData } from '../api.js'

const DISMISSED_KEY = 'dismissed-breaking-news'

export default function BreakingNewsBar() {
  const [item, setItem] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let mounted = true
    let hideTimer = null
    let pollTimer = null

    async function loadBreakingNews() {
      const breakingNews = await getData('/api/breaking-news')

      if (!mounted) {
        return
      }

      clearTimeout(hideTimer)

      if (breakingNews) {
        const dismissedToken = window.localStorage.getItem(DISMISSED_KEY)
        const currentToken = `${breakingNews.id}:${breakingNews.breakingStartedAt || ''}`

        setItem(breakingNews)

        if (dismissedToken === currentToken) {
          setVisible(false)
          return
        }

        setVisible(true)

        if (breakingNews.remainingMs > 0) {
          hideTimer = setTimeout(() => {
            if (mounted) {
              setVisible(false)
            }
          }, breakingNews.remainingMs)
        }
      } else {
        setVisible(false)
        setItem(null)
      }
    }

    loadBreakingNews()
    pollTimer = setInterval(loadBreakingNews, 10000)

    return () => {
      mounted = false
      clearTimeout(hideTimer)
      clearInterval(pollTimer)
    }
  }, [])

  function handleDismiss() {
    if (!item) {
      return
    }

    const token = `${item.id}:${item.breakingStartedAt || ''}`
    window.localStorage.setItem(DISMISSED_KEY, token)
    setVisible(false)
  }

  if (!item) {
    return null
  }

  return (
    <aside className={visible ? 'breaking-news-bar visible' : 'breaking-news-bar'}>
      <div className="breaking-news-content">
        <span className="breaking-news-badge">
          <BellRing size={18} />
          <span>عاجل</span>
        </span>
        <div className="breaking-news-copy">
          <strong>{item.title}</strong>
          <p>{item.summary}</p>
        </div>
        <Link to={`/news/${item.id}`} className="breaking-news-link">
          اقرأ الخبر
        </Link>
        <button type="button" className="breaking-news-close" onClick={handleDismiss} aria-label="إغلاق الخبر العاجل">
          <X size={18} />
        </button>
      </div>
    </aside>
  )
}
