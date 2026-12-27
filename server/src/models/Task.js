import mongoose from 'mongoose'

export const TASK_STATUSES = ['Todo', 'In Progress', 'In Review', 'Completed']
export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required.'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters.'],
      maxlength: [150, 'Task title must not exceed 150 characters.'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Task description must not exceed 2000 characters.'],
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project is required.'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task creator is required.'],
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message:
          'Task status must be Todo, In Progress, In Review, or Completed.',
      },
      default: 'Todo',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Task priority must be Low, Medium, High, or Urgent.',
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true },
)

taskSchema.index({ project: 1, status: 1 })
taskSchema.index({ project: 1, priority: 1 })
taskSchema.index({ project: 1, dueDate: 1 })

const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)

export default Task
