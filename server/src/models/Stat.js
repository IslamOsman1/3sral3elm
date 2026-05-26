import mongoose from 'mongoose'

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, unique: true },
    value: { type: String, required: true, trim: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
)

export const Stat = mongoose.model('Stat', statSchema)
