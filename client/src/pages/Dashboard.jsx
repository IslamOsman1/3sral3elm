import { useEffect, useState } from 'react'
import {
  Activity,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  PencilLine,
  PlayCircle,
  Plus,
  Save,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { deleteData, getData, postData, putData } from '../api.js'

const resourceConfig = {
  news: {
    label: 'الأخبار',
    icon: FileText,
    empty: 'لا توجد أخبار حتى الآن.',
    fields: [
      { name: 'title', label: 'العنوان' },
      { name: 'summary', label: 'الملخص', type: 'textarea' },
      { name: 'category', label: 'التصنيف' },
      { name: 'date', label: 'التاريخ' },
      { name: 'image', label: 'رابط الصورة', type: 'url' },
      { name: 'isBreaking', label: 'خبر عاجل', type: 'checkbox' },
      { name: 'breakingDuration', label: 'مدة الظهور بالثواني', type: 'number' },
    ],
  },
  videos: {
    label: 'الفيديوهات',
    icon: PlayCircle,
    empty: 'لا توجد فيديوهات حتى الآن.',
    fields: [
      { name: 'title', label: 'العنوان' },
      { name: 'summary', label: 'الوصف', type: 'textarea' },
      { name: 'category', label: 'التصنيف' },
      { name: 'date', label: 'المدة أو التاريخ' },
      { name: 'image', label: 'رابط الصورة', type: 'url' },
      { name: 'videoUrl', label: 'رابط الفيديو أو YouTube', type: 'url' },
    ],
  },
  followups: {
    label: 'المتابعات',
    icon: Activity,
    empty: 'لا توجد متابعات حتى الآن.',
    fields: [
      { name: 'title', label: 'العنوان' },
      { name: 'summary', label: 'الملخص', type: 'textarea' },
      { name: 'date', label: 'نوع المتابعة' },
    ],
  },
}

function createEmptyForm(section) {
  return resourceConfig[section].fields.reduce((acc, field) => {
    if (field.type === 'checkbox') {
      acc[field.name] = false
    } else if (field.type === 'number') {
      acc[field.name] = '15'
    } else {
      acc[field.name] = ''
    }
    return acc
  }, {})
}

export default function Dashboard() {
  const [content, setContent] = useState({ news: [], videos: [], followups: [] })
  const [stats, setStats] = useState([])
  const [loadError, setLoadError] = useState('')
  const [section, setSection] = useState('news')
  const [form, setForm] = useState(createEmptyForm('news'))
  const [editingId, setEditingId] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  async function loadDashboard() {
    try {
      const [news, videos, followups, stats] = await Promise.all([
        getData('/api/news', { suppressError: false }),
        getData('/api/videos', { suppressError: false }),
        getData('/api/followups', { suppressError: false }),
        getData('/api/stats', { suppressError: false }),
      ])

      setContent({ news, videos, followups })
      setStats(stats)
      setLoadError('')
    } catch (dashboardError) {
      setLoadError(dashboardError.message || 'تعذر تحميل بيانات لوحة التحكم.')
    }
  }

  useEffect(() => {
    loadDashboard().catch(() => {})
  }, [])

  useEffect(() => {
    setForm(createEmptyForm(section))
    setEditingId(null)
    setSearch('')
    setMessage('')
    setError('')
    setLoadError('')
  }, [section])

  const sectionItems = content[section]
  const config = resourceConfig[section]
  const SectionIcon = config.icon

  const filteredItems = sectionItems.filter(item =>
    Object.values(item).some(value =>
      String(value).toLowerCase().includes(search.trim().toLowerCase())
    )
  )

  const overviewCards = [
    {
      title: 'إجمالي الأخبار',
      value: content.news.length,
      note: content.news[0]?.title || 'بانتظار أول خبر',
      icon: FileText,
    },
    {
      title: 'إجمالي الفيديوهات',
      value: content.videos.length,
      note: content.videos[0]?.title || 'بانتظار أول فيديو',
      icon: PlayCircle,
    },
    {
      title: 'ملفات المتابعة',
      value: content.followups.length,
      note: content.followups[0]?.title || 'بانتظار أول متابعة',
      icon: Activity,
    },
    {
      title: 'الزيارات الشهرية',
      value: stats[2]?.value || '--',
      note: stats[3]?.value ? `المتابعون ${stats[3].value}` : 'بيانات الأداء الحالية',
      icon: TrendingUp,
    },
  ]

  function resetForm() {
    setForm(createEmptyForm(section))
    setEditingId(null)
  }

  function startEditing(item) {
    setForm(createEmptyForm(section))
    const nextForm = { ...createEmptyForm(section) }

    for (const field of config.fields) {
      if (field.type === 'checkbox') {
        nextForm[field.name] = Boolean(item[field.name])
      } else if (field.type === 'number') {
        nextForm[field.name] = String(item[field.name] ?? '15')
      } else {
        nextForm[field.name] = item[field.name] || ''
      }
    }

    setForm(nextForm)
    setEditingId(item.id)
    setMessage('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setMessage('')
    setError('')

    try {
      if (editingId) {
        await putData(`/api/${section}/${editingId}`, form)
        setMessage(`تم تحديث ${config.label} بنجاح.`)
      } else {
        await postData(`/api/${section}`, form)
        setMessage(`تمت إضافة عنصر جديد إلى ${config.label}.`)
      }

      await loadDashboard()
      resetForm()
    } catch (submitError) {
      setError(submitError.message || 'تعذر حفظ البيانات.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete(itemId) {
    setIsSubmitting(true)
    setMessage('')
    setError('')

    try {
      await deleteData(`/api/${section}/${itemId}`)
      setMessage(`تم حذف العنصر من ${config.label}.`)
      await loadDashboard()

      if (editingId === itemId) {
        resetForm()
      }
    } catch (deleteError) {
      setError(deleteError.message || 'تعذر حذف العنصر حاليًا.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page section dashboard-page">
      <div className="page-title dashboard-header">
        <div>
          <span className="eyebrow">لوحة التحكم</span>
          <h1>إدارة موقع عصر العلم</h1>
          <p>أضف المحتوى، عدله، واحذف العناصر من مكان واحد مع متابعة سريعة لحالة الأقسام الرئيسية.</p>
        </div>
        <div className="dashboard-highlight">
          <LayoutDashboard size={34} />
          <strong>لوحة تحرير متصلة بالواجهة</strong>
          <span>كل تغيير هنا ينعكس مباشرة على البيانات التي تعرضها صفحات الموقع الحالية.</span>
        </div>
      </div>

      <div className="dashboard-overview">
        {overviewCards.map(card => {
          const Icon = card.icon
          return (
            <article className="dashboard-card" key={card.title}>
              <div className="dashboard-card-icon">
                <Icon size={22} />
              </div>
              <span>{card.title}</span>
              <strong>{card.value}</strong>
              <small>{card.note}</small>
            </article>
          )
        })}
      </div>

      <div className="dashboard-layout">
        <div className="dashboard-main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>إدارة المحتوى</h2>
                <p>اختر القسم المناسب ثم أضف أو عدل العناصر الموجودة.</p>
              </div>
              <CheckCircle2 size={20} />
            </div>

            <div className="dashboard-tabs">
              {Object.entries(resourceConfig).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  className={section === key ? 'dashboard-tab active' : 'dashboard-tab'}
                  onClick={() => setSection(key)}
                >
                  {value.label}
                </button>
              ))}
            </div>

            <form className="editor-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                {config.fields.map(field => (
                  <label className={field.type === 'textarea' ? 'form-field full' : 'form-field'} key={field.name}>
                    <span>{field.label}</span>
                    {field.type === 'textarea' ? (
                      <textarea
                        rows="4"
                        required
                        value={form[field.name]}
                        onChange={event => setForm({ ...form, [field.name]: event.target.value })}
                      />
                    ) : field.type === 'checkbox' ? (
                      <span className="checkbox-field">
                        <input
                          type="checkbox"
                          checked={Boolean(form[field.name])}
                          onChange={event => setForm({ ...form, [field.name]: event.target.checked })}
                        />
                        <small>يظهر في الشريط السفلي المتحرك كخبر عاجل</small>
                      </span>
                    ) : (
                      <input
                        type={field.type || 'text'}
                        required={field.type !== 'number'}
                        min={field.type === 'number' ? 5 : undefined}
                        value={form[field.name]}
                        onChange={event => setForm({ ...form, [field.name]: event.target.value })}
                      />
                    )}
                  </label>
                ))}
              </div>

              <div className="form-actions">
                <button className="primary-btn" type="submit" disabled={isSubmitting}>
                  {editingId ? <Save size={18} /> : <Plus size={18} />}
                  <span>{editingId ? 'حفظ التعديلات' : 'إضافة عنصر'}</span>
                </button>
                <button className="secondary-btn" type="button" onClick={resetForm} disabled={isSubmitting}>
                  <PencilLine size={18} />
                  <span>تفريغ النموذج</span>
                </button>
              </div>

              {message ? <p className="feedback success">{message}</p> : null}
              {error ? <p className="feedback error">{error}</p> : null}
              {loadError ? <p className="feedback error">{loadError}</p> : null}
            </form>
          </section>
        </div>

        <aside className="dashboard-side">
          <section className="panel compact-panel">
            <div className="panel-head">
              <div>
                <h2>عناصر القسم</h2>
                <p>استعراض سريع للعناصر الحالية داخل {config.label}.</p>
              </div>
              <SectionIcon size={20} />
            </div>

            <div className="filter-bar compact">
              <input
                className="search-input"
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={`ابحث داخل ${config.label}...`}
              />
              <span className="results-pill">{filteredItems.length}</span>
            </div>

            <div className="resource-list">
              {filteredItems.length === 0 ? (
                <div className="empty-state">{config.empty}</div>
              ) : (
                filteredItems.map(item => (
                  <article className="resource-item" key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.summary}</p>
                      <small>{item.date}</small>
                      {section === 'news' && item.isBreaking ? (
                        <span className="breaking-pill">عاجل • {item.breakingDuration}ث</span>
                      ) : null}
                    </div>
                    <div className="resource-actions">
                      <button type="button" className="secondary-btn small-btn" onClick={() => startEditing(item)}>
                        تعديل
                      </button>
                      <button type="button" className="danger-btn small-btn" onClick={() => handleDelete(item.id)} disabled={isSubmitting}>
                        <Trash2 size={16} />
                        <span>حذف</span>
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </section>
  )
}
