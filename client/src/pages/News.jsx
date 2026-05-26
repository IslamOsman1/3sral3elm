import { useEffect, useState } from 'react'
import { getData } from '../api.js'
import Card from '../components/Card.jsx'

export default function News() {
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  useEffect(() => { getData('/api/news').then(setItems) }, [])

  const filteredItems = items.filter(item =>
    [item.title, item.summary, item.category].some(value =>
      value.toLowerCase().includes(query.trim().toLowerCase())
    )
  )

  return (
    <section className="page section">
      <div className="page-title">
        <span className="eyebrow">قسم الأخبار</span>
        <h1>أخبار عصر العلم</h1>
        <p>صفحة مستقلة لعرض الأخبار العلمية والتكنولوجية بطريقة منظمة.</p>
      </div>
      <div className="filter-bar">
        <input
          className="search-input"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="ابحث في الأخبار..."
        />
        <span className="results-pill">{filteredItems.length} نتيجة</span>
      </div>
      <div className="grid cards-grid">
        {filteredItems.map(item => <Card key={item.id} item={item} />)}
      </div>
    </section>
  )
}
