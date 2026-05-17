// Format file size
exports.formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const sizes = ['B','KB','MB','GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`
}

// Paginate query helper
exports.paginateQuery = (query, page = 1, limit = 12) => {
  const skip = (parseInt(page) - 1) * parseInt(limit)
  return query.limit(parseInt(limit)).skip(skip)
}

// Generate random hex color
exports.randomColor = () => {
  const colors = ['#6366f1','#06b6d4','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444']
  return colors[Math.floor(Math.random() * colors.length)]
}

// Sanitize filename
exports.sanitizeFilename = (name) => {
  return name.replace(/[^a-z0-9]/gi, '_').toLowerCase()
}
