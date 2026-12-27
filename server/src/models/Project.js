import mongoose from 'mongoose'

export const PROJECT_STATUSES = ['Active', 'On Hold', 'Completed', 'Archived']

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required.'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters.'],
      maxlength: [100, 'Project name must not exceed 100 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Project description must not exceed 1000 characters.'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner is required.'],
    },
    members: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: 'Project status must be Active, On Hold, Completed, or Archived.',
      },
      default: 'Active',
    },
    deadline: {
      type: Date,
    },
  },
  { timestamps: true },
)

projectSchema.index({ owner: 1 })
projectSchema.index({ members: 1 })

const Project =
  mongoose.models.Project || mongoose.model('Project', projectSchema)

export default Project
