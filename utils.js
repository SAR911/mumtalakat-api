const MS_IN_DAY = 24 * 60 * 60 * 1000

function toDate(value) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new Error("invalid-date")
  }
  return date
}

function startOfDay(dateLike) {
  const date = toDate(dateLike)
  date.setUTCHours(0, 0, 0, 0)
  return date
}

function endOfDay(dateLike) {
  const date = toDate(dateLike)
  date.setUTCHours(23, 59, 59, 999)
  return date
}

function addDays(dateLike, amount) {
  const date = toDate(dateLike)
  date.setUTCDate(date.getUTCDate() + amount)
  return date
}

function differenceInCalendarDays(later, earlier) {
  const start = startOfDay(later)
  const end = startOfDay(earlier)
  return Math.round((start - end) / MS_IN_DAY)
}

function parseDateRange(fromParam, toParam) {
  let to = toParam ? toDate(toParam) : new Date()
  to = endOfDay(to)

  let from
  if (fromParam) {
    from = toDate(fromParam)
  } else {
    from = addDays(to, -30)
  }
  from = startOfDay(from)

  if (from > to) {
    throw new Error("range")
  }

  return { from, to }
}

function resolveFilters(query) {
  const statuses = normalizeQueryArray(query, "status")
  const sectors = normalizeQueryArray(query, "sector")
  return { statuses, sectors }
}

function normalizeQueryArray(query, key) {
  const direct = query[key]
  const bracket = query[`${key}[]`]
  const value = bracket ?? direct
  if (Array.isArray(value)) {
    return value.filter(Boolean)
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return [value]
  }
  return []
}

function paginate(collection, pageParam, pageSizeParam) {
  const page = Math.max(parseInt(pageParam ?? "1", 10) || 1, 1)
  const pageSize = Math.max(parseInt(pageSizeParam ?? "20", 10) || 20, 1)
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return {
    page,
    pageSize,
    total: collection.length,
    items: collection.slice(start, end),
  }
}

function getPreviousRange(range) {
  const length = differenceInCalendarDays(range.to, range.from) + 1
  const previousTo = addDays(range.from, -1)
  const previousFrom = addDays(previousTo, -(length - 1))
  return { from: startOfDay(previousFrom), to: endOfDay(previousTo) }
}

function startOfMonth(dateLike) {
  const date = startOfDay(dateLike)
  date.setUTCDate(1)
  return date
}

function startOfWeek(dateLike, weekStartsOn = 6) {
  const date = startOfDay(dateLike)
  const day = date.getUTCDay()
  const diff = (day - weekStartsOn + 7) % 7
  date.setUTCDate(date.getUTCDate() - diff)
  return date
}

function getBucketStart(dateLike, bucket) {
  if (bucket === "week") {
    return startOfWeek(dateLike)
  }
  if (bucket === "month") {
    return startOfMonth(dateLike)
  }
  return startOfDay(dateLike)
}

function toISODate(dateLike) {
  return startOfDay(dateLike).toISOString().slice(0, 10)
}

module.exports = {
  parseDateRange,
  resolveFilters,
  normalizeQueryArray,
  paginate,
  getPreviousRange,
  getBucketStart,
  toISODate,
  differenceInCalendarDays,
}
