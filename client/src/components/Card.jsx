import { Link } from 'react-router-dom'

export default function Card({ item, type = 'article' }) {
  const detailsPath = type === 'video' ? `/videos/${item.id}` : `/news/${item.id}`

  return (
    <article className="card">
      <div className="card-image" style={{ backgroundImage: `url(${item.image})` }}>
        {type === 'video' && <span className="play-badge">▶</span>}
        <span className="category">{item.category}</span>
      </div>
      <div className="card-content">
        <small>{item.date}</small>
        <h3>{item.title}</h3>
        <p>{item.summary}</p>
        <Link to={detailsPath} className="button-link">{type === 'video' ? 'شاهد الفيديو' : 'اقرأ المزيد'}</Link>
      </div>
    </article>
  )
}
