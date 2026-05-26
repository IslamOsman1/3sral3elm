import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getData } from '../api.js'

export default function Followups() {
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  useEffect(() => { getData('/api/followups').then(setItems) }, [])

  const filteredItems = items.filter(item =>
    [item.title, item.summary, item.date].some(value =>
      value.toLowerCase().includes(query.trim().toLowerCase())
    )
  )

  return (
    <section className="page section">
      <div className="page-title">
        <span className="eyebrow">قسم المتابعات</span>
        <h1>متابعات وتقارير</h1>
        <p>تحليلات مختصرة ومتابعة مستمرة لأهم الملفات العلمية والتكنولوجية.</p>
      </div>
      <div className="filter-bar">
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="ابحث في المتابعات..."
        />
        <span className="results-pill">{filteredItems.length} نتيجة</span>
      </div>
      <div className="timeline">
        {filteredItems.map(item => (
          <article className="timeline-item" key={item.id}>
            <span>{item.date}</span>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <Link to={`/followups/${item.id}`} className="button-link">عرض المتابعة</Link>
          </article>
        ))}
      </div>
    </section>
  )
}
