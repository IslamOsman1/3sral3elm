import mongoose from 'mongoose'

const contentItemSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    section: {
      type: String,
      enum: ['news', 'videos', 'followups'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' },
    videoUrl: { type: String, trim: true, default: '' },
    isBreaking: { type: Boolean, default: false },
    breakingDuration: { type: Number, default: 15 },
    breakingStartedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
)

contentItemSchema.index({ section: 1, id: 1 }, { unique: true })

export const ContentItem = mongoose.model('ContentItem', contentItemSchema)
