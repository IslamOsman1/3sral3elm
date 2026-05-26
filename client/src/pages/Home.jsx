import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getData } from '../api.js'
import Card from '../components/Card.jsx'
import { Newspaper, Video, Eye, Users } from 'lucide-react'

const cairoUniversityImage = 'https://commons.wikimedia.org/wiki/Special:FilePath/Principal%20building%20(El%20Qupa)%20of%20cairo%20university.jpg'

export default function Home() {
  const [news, setNews] = useState([])
  const [stats, setStats] = useState([])

  useEffect(() => {
    getData('/api/news').then(data => setNews(data.slice(0, 3)))
    getData('/api/stats').then(setStats)
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">منصة عربية للمعرفة</span>
          <h1>عصر العلم يبدأ من هنا</h1>
          <p>تابع أحدث الأخبار العلمية والتقنية، شاهد فيديوهات تعليمية، واطلع على متابعات مختصرة وموثوقة في مكان واحد.</p>
          <div className="hero-actions">
            <Link to="/news" className="primary-btn">تصفح الأخبار</Link>
            <Link to="/videos" className="secondary-btn">شاهد الفيديوهات</Link>
          </div>
        </div>
        <div className="hero-panel">
          <div className="hero-panel-image-wrap">
            <img className="hero-panel-image" src={cairoUniversityImage} alt="جامعة القاهرة" />
          </div>
        </div>
      </section>

      <section className="stats-grid">
        {stats.map((stat, index) => {
          const icons = [Newspaper, Video, Eye, Users]
          const Icon = icons[index] || Newspaper
          return <div className="stat" key={stat.label}><Icon /><strong>{stat.value}</strong><span>{stat.label}</span></div>
        })}
      </section>

      <section className="section">
        <div className="section-head">
          <h2>أحدث الأخبار</h2>
          <p>مختارات سريعة من أخبار العلم والتكنولوجيا.</p>
        </div>
        <div className="grid cards-grid">
          {news.map(item => <Card key={item.id} item={item} />)}
        </div>
      </section>
    </>
  )
}
