import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, CalendarDays, FolderOpen, PlayCircle } from 'lucide-react'
import { getData } from '../api.js'
import { getFacebookEmbedUrl, getYouTubeEmbedUrl, isXUrl } from '../video.js'

const sectionMeta = {
  news: {
    endpoint: '/api/news',
    title: 'الأخبار',
    backTo: '/news',
    cta: 'العودة إلى الأخبار',
  },
  videos: {
    endpoint: '/api/videos',
    title: 'الفيديوهات',
    backTo: '/videos',
    cta: 'العودة إلى الفيديوهات',
  },
  followups: {
    endpoint: '/api/followups',
    title: 'المتابعات',
    backTo: '/followups',
    cta: 'العودة إلى المتابعات',
  },
}

function XEmbed({ url }) {
  useEffect(() => {
    const existingScript = document.querySelector('script[src="https://platform.twitter.com/widgets.js"]')

    if (existingScript) {
      if (window.twttr?.widgets?.load) {
        window.twttr.widgets.load()
      }
      return
    }

    const script = document.createElement('script')
    script.src = 'https://platform.twitter.com/widgets.js'
    script.async = true
    script.charset = 'utf-8'
    script.onload = () => {
      if (window.twttr?.widgets?.load) {
        window.twttr.widgets.load()
      }
    }
    document.body.appendChild(script)
  }, [url])

  return (
    <div className="details-social-wrap">
      <blockquote className="twitter-tweet" data-theme="light" data-dnt="true">
        <a href={url}>{url}</a>
      </blockquote>
    </div>
  )
}

export default function ContentDetails({ section }) {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const meta = sectionMeta[section]
  const youtubeEmbedUrl = getYouTubeEmbedUrl(item?.videoUrl)
  const facebookEmbedUrl = getFacebookEmbedUrl(item?.videoUrl)
  const xEmbed = isXUrl(item?.videoUrl)

  useEffect(() => {
    let active = true

    async function loadItem() {
      setLoading(true)
      const items = await getData(meta.endpoint)
      const matchedItem = items.find(entry => String(entry.id) === id) || null

      if (active) {
        setItem(matchedItem)
        setLoading(false)
      }
    }

    loadItem()

    return () => {
      active = false
    }
  }, [id, meta.endpoint])

  if (loading) {
    return (
      <section className="page section details-page">
        <div className="details-empty">
          <h1>جارٍ تحميل المحتوى...</h1>
        </div>
      </section>
    )
  }

  if (!item) {
    return (
      <section className="page section details-page">
        <div className="details-empty">
          <h1>العنصر غير موجود</h1>
          <p>قد يكون تم حذفه أو أن الرابط غير صحيح.</p>
          <Link to={meta.backTo} className="primary-btn">العودة</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="page section details-page">
      <Link to={meta.backTo} className="details-back">
        <ArrowRight size={18} />
        <span>{meta.cta}</span>
      </Link>

      <article className="details-card">
        {section === 'videos' && youtubeEmbedUrl ? (
          <div className="details-video-wrap">
            <iframe
              className="details-youtube"
              src={youtubeEmbedUrl}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        ) : section === 'videos' && facebookEmbedUrl ? (
          <div className="details-video-wrap">
            <iframe
              className="details-youtube"
              src={facebookEmbedUrl}
              title={item.title}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              scrolling="no"
              allowFullScreen
            />
          </div>
        ) : section === 'videos' && xEmbed ? (
          <XEmbed url={item.videoUrl} />
        ) : section === 'videos' && item.videoUrl ? (
          <div className="details-video-wrap">
            <video className="details-video" controls preload="metadata" poster={item.image || ''}>
              <source src={item.videoUrl} type="video/mp4" />
              متصفحك لا يدعم تشغيل الفيديو.
            </video>
          </div>
        ) : item.image ? (
          <div className="details-image" style={{ backgroundImage: `url(${item.image})` }}>
            {section === 'videos' ? (
              <span className="details-play">
                <PlayCircle size={30} />
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="details-content">
          <span className="eyebrow">{meta.title}</span>
          <h1>{item.title}</h1>

          <div className="details-meta">
            <div>
              <CalendarDays size={18} />
              <span>{item.date}</span>
            </div>
            {item.category ? (
              <div>
                <FolderOpen size={18} />
                <span>{item.category}</span>
              </div>
            ) : null}
          </div>

          <p>{item.summary}</p>

          {section === 'videos' && item.videoUrl ? (
            <a href={item.videoUrl} target="_blank" rel="noreferrer" className="secondary-btn details-source-link">
              فتح المصدر الأصلي
            </a>
          ) : null}
        </div>
      </article>
    </section>
  )
}
