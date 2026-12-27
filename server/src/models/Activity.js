import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required.'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Activity user is required.'],
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
    },
    action: {
      type: String,
      required: [true, 'Activity action is required.'],
      enum: {
        values: [
          'Project created',
          'Project updated',
          'Task created',
          'Task updated',
          'Task status changed',
          'Task priority changed',
          'Task assigned',
        ],
        message: 'Activity action is not supported.',
      },
    },
    details: {
      type: String,
      trim: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

const Activity =
  mongoose.models.Activity || mongoose.model('Activity', activitySchema)

export default Activity
