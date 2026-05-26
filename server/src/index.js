import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import path from 'path'
import { fileURLToPath } from 'url'
import { news, videos, followups, stats as defaultStats } from './data.js'
import { ContentItem } from './models/ContentItem.js'
import { Stat } from './models/Stat.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/asr-alelm'
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const clientDistPath = path.resolve(__dirname, '../../client/dist')
const allowedOrigins = new Set([
  CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
])

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true)
    }

    try {
      const parsedOrigin = new URL(origin)
      const isLocalNetwork =
        parsedOrigin.protocol.startsWith('http') &&
        (parsedOrigin.hostname === 'localhost' ||
          parsedOrigin.hostname === '127.0.0.1' ||
          parsedOrigin.hostname.startsWith('192.168.') ||
          parsedOrigin.hostname.startsWith('10.') ||
          parsedOrigin.hostname.startsWith('172.16.') ||
          parsedOrigin.hostname.startsWith('172.17.') ||
          parsedOrigin.hostname.startsWith('172.18.') ||
          parsedOrigin.hostname.startsWith('172.19.') ||
          parsedOrigin.hostname.startsWith('172.2') ||
          parsedOrigin.hostname.startsWith('172.30.') ||
          parsedOrigin.hostname.startsWith('172.31.')) &&
        ['5173', '5174', '4173'].includes(parsedOrigin.port)

      if (isLocalNetwork) {
        return callback(null, true)
      }
    } catch {
      return callback(new Error('Invalid origin'))
    }

    return callback(new Error(`Origin not allowed by CORS: ${origin}`))
  },
}))
app.use(express.json())

const validCollections = ['news', 'videos', 'followups']

function normalizeContent(section, payload) {
  const isBreaking = section === 'news' ? Boolean(payload.isBreaking) : false
  const breakingDuration = section === 'news'
    ? Math.max(5, Number(payload.breakingDuration) || 15)
    : 15

  return {
    title: payload.title.trim(),
    summary: payload.summary.trim(),
    date: payload.date.trim(),
    ...(section === 'followups'
      ? {
          category: '',
          image: '',
          videoUrl: '',
          isBreaking: false,
          breakingDuration: 15,
          breakingStartedAt: null,
        }
      : {
          category: payload.category.trim(),
          image: payload.image.trim(),
          videoUrl: section === 'videos' ? payload.videoUrl.trim() : '',
          isBreaking,
          breakingDuration,
          breakingStartedAt: section === 'news' && isBreaking ? new Date() : null,
        }),
  }
}

function validatePayload(type, payload) {
  const baseFields = ['title', 'summary', 'date']
  const mediaFields = type === 'followups'
    ? []
    : type === 'videos'
      ? ['category', 'image', 'videoUrl']
      : ['category', 'image']
  const missing = [...baseFields, ...mediaFields].filter(field => !String(payload[field] || '').trim())

  if (missing.length) {
    return `الحقول المطلوبة غير مكتملة: ${missing.join(', ')}`
  }

  return null
}

function ensureValidCollection(collection) {
  return validCollections.includes(collection)
}

async function getNextId(section) {
  const lastItem = await ContentItem.findOne({ section }).sort({ id: -1 }).lean()
  return (lastItem?.id || 0) + 1
}

async function getCollection(section) {
  return ContentItem.find({ section }).sort({ id: -1 }).lean()
}

async function buildSummary() {
  const [newsItems, videoItems, followupItems, stats] = await Promise.all([
    getCollection('news'),
    getCollection('videos'),
    getCollection('followups'),
    Stat.find().sort({ createdAt: 1 }).lean(),
  ])

  return {
    totals: {
      news: newsItems.length,
      videos: videoItems.length,
      followups: followupItems.length,
    },
    latest: {
      news: newsItems[0] || null,
      videos: videoItems[0] || null,
      followups: followupItems[0] || null,
    },
    stats,
  }
}

function getBreakingNewsItem(items) {
  const now = Date.now()

  return items.find(item => {
    if (!item.isBreaking || !item.breakingStartedAt) {
      return false
    }

    const startedAt = new Date(item.breakingStartedAt).getTime()
    const durationMs = (Number(item.breakingDuration) || 15) * 1000
    return now - startedAt < durationMs
  }) || null
}

async function seedDatabase() {
  const contentCount = await ContentItem.countDocuments()
  if (contentCount === 0) {
    const seedItems = [
      ...news.map(item => ({
        ...item,
        section: 'news',
        isBreaking: false,
        breakingDuration: 15,
        breakingStartedAt: null,
      })),
      ...videos.map(item => ({
        ...item,
        section: 'videos',
        isBreaking: false,
        breakingDuration: 15,
        breakingStartedAt: null,
      })),
      ...followups.map(item => ({
        ...item,
        section: 'followups',
        category: '',
        image: '',
        videoUrl: '',
        isBreaking: false,
        breakingDuration: 15,
        breakingStartedAt: null,
      })),
    ]

    await ContentItem.insertMany(seedItems)
  }

  for (const video of videos) {
    await ContentItem.updateOne(
      { section: 'videos', id: video.id, $or: [{ videoUrl: { $exists: false } }, { videoUrl: '' }] },
      { $set: { videoUrl: video.videoUrl } }
    )
  }

  await ContentItem.updateMany(
    { isBreaking: { $exists: false } },
    { $set: { isBreaking: false, breakingDuration: 15, breakingStartedAt: null } }
  )

  const statsCount = await Stat.countDocuments()
  if (statsCount === 0) {
    await Stat.insertMany(defaultStats)
  }
}

app.get('/', (req, res) => {
  res.json({
    message: 'Asr Al Elm API is running',
    database: mongoose.connection.name,
    endpoints: [
      '/api/news',
      '/api/videos',
      '/api/followups',
      '/api/stats',
      '/api/summary',
      '/api/breaking-news',
      '/api/:collection',
      '/api/:collection/:id',
    ],
  })
})

app.get('/api/news', async (req, res) => res.json(await getCollection('news')))
app.get('/api/videos', async (req, res) => res.json(await getCollection('videos')))
app.get('/api/followups', async (req, res) => res.json(await getCollection('followups')))
app.get('/api/stats', async (req, res) => res.json(await Stat.find().sort({ createdAt: 1 }).lean()))
app.get('/api/summary', async (req, res) => res.json(await buildSummary()))
app.get('/api/breaking-news', async (req, res) => {
  const newsItems = await getCollection('news')
  const breakingNews = getBreakingNewsItem(newsItems)

  if (!breakingNews) {
    return res.json(null)
  }

  const startedAt = new Date(breakingNews.breakingStartedAt).getTime()
  const durationMs = (Number(breakingNews.breakingDuration) || 15) * 1000

  return res.json({
    ...breakingNews,
    remainingMs: Math.max(0, startedAt + durationMs - Date.now()),
  })
})

app.post('/api/:collection', async (req, res) => {
  const { collection } = req.params

  if (!ensureValidCollection(collection)) {
    return res.status(404).json({ message: 'Collection not found' })
  }

  const validationError = validatePayload(collection, req.body)
  if (validationError) {
    return res.status(400).json({ message: validationError })
  }

  const newItem = await ContentItem.create({
    id: await getNextId(collection),
    section: collection,
    ...normalizeContent(collection, req.body),
  })

  return res.status(201).json(newItem.toObject())
})

app.put('/api/:collection/:id', async (req, res) => {
  const { collection, id } = req.params

  if (!ensureValidCollection(collection)) {
    return res.status(404).json({ message: 'Collection not found' })
  }

  const validationError = validatePayload(collection, req.body)
  if (validationError) {
    return res.status(400).json({ message: validationError })
  }

  const updatedItem = await ContentItem.findOneAndUpdate(
    { section: collection, id: Number(id) },
    normalizeContent(collection, req.body),
    { new: true, runValidators: true }
  ).lean()

  if (!updatedItem) {
    return res.status(404).json({ message: 'Item not found' })
  }

  return res.json(updatedItem)
})

app.delete('/api/:collection/:id', async (req, res) => {
  const { collection, id } = req.params

  if (!ensureValidCollection(collection)) {
    return res.status(404).json({ message: 'Collection not found' })
  }

  const deletedItem = await ContentItem.findOneAndDelete({ section: collection, id: Number(id) }).lean()

  if (!deletedItem) {
    return res.status(404).json({ message: 'Item not found' })
  }

  return res.json(deletedItem)
})

app.use(express.static(clientDistPath))

app.get(/^(?!\/api\/).*/, (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return next()
  }

  return res.sendFile(path.join(clientDistPath, 'index.html'))
})

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI)
    await seedDatabase()

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Asr Al Elm API running on http://localhost:${PORT}`)
      console.log(`MongoDB connected to ${mongoose.connection.host}/${mongoose.connection.name}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
