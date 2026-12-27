const toIdString = (value) => {
  if (value === null || value === undefined) {
    return null
  }

  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'object' && value._id !== undefined && value._id !== null) {
    return value._id.toString()
  }

  if (typeof value === 'object' && typeof value.id === 'string') {
    return value.id
  }

  return typeof value.toString === 'function' ? value.toString() : null
}

export const isProjectOwner = (project, userId) => {
  const ownerId = toIdString(project?.owner)
  const targetUserId = toIdString(userId)

  if (!ownerId || !targetUserId) {
    return false
  }

  return ownerId === targetUserId
}

export const isProjectMember = (project, userId) => {
  const targetUserId = toIdString(userId)

  if (!targetUserId || !Array.isArray(project?.members)) {
    return false
  }

  return project.members.some((member) => toIdString(member) === targetUserId)
}

export const canAccessProject = (project, userId) =>
  isProjectOwner(project, userId) || isProjectMember(project, userId)
