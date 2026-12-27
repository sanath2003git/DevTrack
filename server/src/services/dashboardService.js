import Project from '../models/Project.js'
import Task from '../models/Task.js'

const RECENT_LIMIT = 5
const PROJECT_POPULATE_FIELDS = 'name status'
const EMPTY_TASK_STATS = Object.freeze({
  total: 0,
  completed: 0,
  progress: 0,
})

const getStartOfTodayUtc = () => {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

const computeIsOverdue = (task, startOfTodayUtc) => {
  if (!task.dueDate || task.status === 'Completed') {
    return false
  }

  return new Date(task.dueDate) < startOfTodayUtc
}

const calculateProgress = (completed, total) =>
  total > 0 ? Math.round((completed / total) * 100) : 0

export const getDashboardStats = async (userId) => {
  const accessibleProjects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .select('_id name status deadline updatedAt')
    .sort({ updatedAt: -1, _id: -1 })

  const totalProjects = accessibleProjects.length

  if (totalProjects === 0) {
    return {
      counts: {
        totalProjects: 0,
        archivedProjects: 0,
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        overdueTasks: 0,
      },
      overallProgress: 0,
      recentProjects: [],
      recentTasks: [],
    }
  }

  const archivedProjects = accessibleProjects.filter(
    (project) => project.status === 'Archived',
  ).length
  const projectIds = accessibleProjects.map((project) => project._id)
  const startOfTodayUtc = getStartOfTodayUtc()

  const [aggregationResult, recentTaskDocs] = await Promise.all([
    Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalTasks: { $sum: 1 },
                completedTasks: {
                  $sum: {
                    $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0],
                  },
                },
                inProgressTasks: {
                  $sum: {
                    $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0],
                  },
                },
                pendingTasks: {
                  $sum: {
                    $cond: [{ $in: ['$status', ['Todo', 'In Review']] }, 1, 0],
                  },
                },
                overdueTasks: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $ne: [{ $ifNull: ['$dueDate', null] }, null] },
                          { $lt: ['$dueDate', startOfTodayUtc] },
                          { $ne: ['$status', 'Completed'] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],
          byProject: [
            {
              $group: {
                _id: '$project',
                total: { $sum: 1 },
                completed: {
                  $sum: {
                    $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0],
                  },
                },
              },
            },
          ],
        },
      },
    ]),
    Task.find({ project: { $in: projectIds } })
      .sort({ updatedAt: -1, _id: -1 })
      .limit(RECENT_LIMIT)
      .select('_id title status priority dueDate project updatedAt')
      .populate('project', PROJECT_POPULATE_FIELDS),
  ])

  const facet = aggregationResult[0] || { summary: [], byProject: [] }
  const summary = facet.summary[0] || {
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
  }

  const projectStatsMap = new Map()
  for (const row of facet.byProject) {
    const total = row.total || 0
    const completed = row.completed || 0
    projectStatsMap.set(row._id.toString(), {
      total,
      completed,
      progress: calculateProgress(completed, total),
    })
  }

  const recentProjects = accessibleProjects.slice(0, RECENT_LIMIT).map((project) => {
    const projectId = project._id.toString()
    const stats = projectStatsMap.get(projectId) || EMPTY_TASK_STATS

    return {
      id: projectId,
      name: project.name,
      status: project.status || 'Active',
      deadline: project.deadline ?? null,
      taskStats: {
        total: stats.total,
        completed: stats.completed,
        progress: stats.progress,
      },
      updatedAt: project.updatedAt,
    }
  })

  const recentTasks = recentTaskDocs.map((task) => ({
    id: task._id.toString(),
    title: task.title,
    status: task.status || 'Todo',
    priority: task.priority || 'Medium',
    dueDate: task.dueDate ?? null,
    isOverdue: computeIsOverdue(task, startOfTodayUtc),
    project: task.project
      ? {
          id: task.project._id.toString(),
          name: task.project.name,
          status: task.project.status,
        }
      : null,
    updatedAt: task.updatedAt,
  }))

  return {
    counts: {
      totalProjects,
      archivedProjects,
      totalTasks: summary.totalTasks,
      completedTasks: summary.completedTasks,
      pendingTasks: summary.pendingTasks,
      inProgressTasks: summary.inProgressTasks,
      overdueTasks: summary.overdueTasks,
    },
    overallProgress: calculateProgress(summary.completedTasks, summary.totalTasks),
    recentProjects,
    recentTasks,
  }
}
