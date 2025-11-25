const express = require("express")
const bodyParser = require("body-parser")
const jwt = require("jsonwebtoken")
const {
  parseDateRange,
  resolveFilters,
  paginate,
  getPreviousRange,
  getBucketStart,
  toISODate,
  differenceInCalendarDays,
} = require("./utils")
const {
  projects,
  commitments,
  collections,
  kycRecords,
  deals,
  reports,
  settlements,
  submissions,
  activities,
} = require("./data")

const app = express()
const PORT = process.env.PORT || 3000
const SECRET_KEY = "MUMTALAKAT_SECRET"

const users = [
    { id: 1, email: "test@mumtalakat.sa", password: "123456", name: "عبدالله القرعاوي" }
]

const projectsIndex = new Map(projects.map(project => [project.id, project]))

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization
    if (!authHeader) {
        return res.status(401).json({ message: "لا يوجد توكن" })
    }

    const token = authHeader.split(" ")[1]
    if (!token) {
        return res.status(401).json({ message: "توكن غير صالح" })
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY)
        const user = users.find(u => u.id === decoded.id)
        if (!user) {
            return res.status(401).json({ message: "توكن غير صالح" })
        }
        req.user = user
        next()
    } catch (e) {
        return res.status(401).json({ message: "توكن غير صالح" })
    }
}

function isDateWithinRange(value, range) {
    const date = new Date(value)
    return date >= range.from && date <= range.to
}

function projectMatchesFilters(project, filters) {
    if (filters.statuses.length > 0 && !filters.statuses.includes(project.status)) {
        return false
    }
    if (filters.sectors.length > 0 && !filters.sectors.includes(project.sector)) {
        return false
    }
    return true
}

function getFilteredProjectIds(filters) {
    return new Set(projects.filter(project => projectMatchesFilters(project, filters)).map(project => project.id))
}

function calculateOverdueDays(report, referenceDate) {
    if (report.submittedAt) {
        const submittedAt = new Date(report.submittedAt)
        if (!(submittedAt > referenceDate)) {
            return 0
        }
    }
    const dueDate = new Date(report.dueDate)
    if (dueDate > referenceDate) {
        return 0
    }
    return differenceInCalendarDays(referenceDate, dueDate)
}

function getBucket(items, accessor, range, bucket) {
    const grouped = new Map()
    items.forEach(item => {
        const date = new Date(accessor(item))
        if (!(date >= range.from && date <= range.to)) {
            return
        }
        const bucketStart = getBucketStart(date, bucket)
        const key = toISODate(bucketStart)
        const current = grouped.get(key) || 0
        grouped.set(key, current + item.amount)
    })
    return Array.from(grouped.entries())
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([ts, amount]) => ({ ts, amount }))
}

function handleRangeError(res) {
    return res.status(400).json({ message: "نطاق التاريخ غير صالح" })
}

app.use(bodyParser.json())

app.post("/login", (req, res) => {
    const { email, password } = req.body
    const user = users.find(u => u.email === email && u.password === password)
    if (!user) return res.status(401).json({ message: "بيانات الدخول غير صحيحة" })

    const token = jwt.sign({ id: user.id }, SECRET_KEY, { expiresIn: "1h" })
    res.json({
        token,
        user: {
            id: user.id,
            email: user.email,
            name: user.name
        }
    })
})

app.post("/logout", (req, res) => {
    res.json({ message: "تم تسجيل الخروج" })
})

app.get("/api/v1/stats/kpis", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const filters = resolveFilters(req.query)
    const projectIds = getFilteredProjectIds(filters)

    const filteredProjects = projects.filter(project => projectMatchesFilters(project, filters))

    const newProjects = filteredProjects.filter(project => isDateWithinRange(project.createdAt, range)).length
    const openOfferings = filteredProjects.filter(project => project.offeringStatus === "open").length

    const commitmentsInRange = commitments.filter(record => projectIds.has(record.projectId) && isDateWithinRange(record.ts, range))
    const totalCommitted = commitmentsInRange.reduce((total, record) => total + record.amount, 0)

    const collectionsInRange = collections.filter(record => projectIds.has(record.projectId) && isDateWithinRange(record.ts, range))
    const totalCollected = collectionsInRange.reduce((total, record) => total + record.amount, 0)

    const kycPending = kycRecords.filter(record => ["pending", "review"].includes(record.status) && isDateWithinRange(record.updatedAt, range)).length

    const closedDeals = deals.filter(record => projectIds.has(record.projectId) && isDateWithinRange(record.closedAt, range)).length

    const overdueReportEntries = reports.filter(report => {
        const overdueDays = calculateOverdueDays(report, range.to)
        if (overdueDays <= 0) {
            return false
        }
        return isDateWithinRange(report.dueDate, range)
    })
    const overdueReports = overdueReportEntries.length

    const settlementAlerts = settlements.filter(settlement => {
        if (!projectIds.has(settlement.projectId)) {
            return false
        }
        if (settlement.status === "complete") {
            return false
        }
        const dueDate = new Date(settlement.dueDate)
        if (!(dueDate >= range.from && dueDate <= range.to)) {
            return false
        }
        const overdueDays = differenceInCalendarDays(range.to, dueDate)
        return overdueDays > 7
    }).length

    const previousRange = getPreviousRange(range)

    const previousCommitmentsSum = commitments
        .filter(record => projectIds.has(record.projectId) && isDateWithinRange(record.ts, previousRange))
        .reduce((total, record) => total + record.amount, 0)

    const previousCollectionsSum = collections
        .filter(record => projectIds.has(record.projectId) && isDateWithinRange(record.ts, previousRange))
        .reduce((total, record) => total + record.amount, 0)

    const periodDelta = {}
    if (previousCommitmentsSum > 0) {
        periodDelta.TOTAL_COMMITTED = (totalCommitted - previousCommitmentsSum) / previousCommitmentsSum
    }
    if (previousCollectionsSum > 0) {
        periodDelta.TOTAL_COLLECTED = (totalCollected - previousCollectionsSum) / previousCollectionsSum
    }

    res.json({
        NEW_PROJECTS: newProjects,
        OPEN_OFFERINGS: openOfferings,
        TOTAL_COMMITTED: Number(totalCommitted.toFixed(2)),
        TOTAL_COLLECTED: Number(totalCollected.toFixed(2)),
        KYC_PENDING: kycPending,
        CLOSED_DEALS: closedDeals,
        OVERDUE_REPORTS: overdueReports,
        SETTLEMENT_ALERTS: settlementAlerts,
        periodDelta,
    })
})

app.get("/api/v1/stats/commitments", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const filters = resolveFilters(req.query)
    const projectIds = getFilteredProjectIds(filters)

    const bucket = ["day", "week", "month"].includes(req.query.bucket) ? req.query.bucket : "day"

    const grouped = getBucket(
        commitments.filter(record => projectIds.has(record.projectId)),
        record => record.ts,
        range,
        bucket
    )

    res.json(grouped)
})

app.get("/api/v1/stats/submissions-by-sector", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const filters = resolveFilters(req.query)

    const counts = new Map()

    submissions.forEach(submission => {
        if (!isDateWithinRange(submission.ts, range)) {
            return
        }
        const project = projectsIndex.get(submission.projectId)
        if (!project || !projectMatchesFilters(project, filters)) {
            return
        }
        const value = counts.get(submission.sector) || 0
        counts.set(submission.sector, value + 1)
    })

    const response = Array.from(counts.entries())
        .map(([sector, count]) => ({ sector, count }))
        .sort((a, b) => b.count - a.count)

    res.json(response)
})

app.get("/api/v1/stats/kyc-funnel", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const funnel = {
        new: 0,
        review: 0,
        rejected: 0,
        approved: 0,
    }

    kycRecords.forEach(record => {
        if (!isDateWithinRange(record.updatedAt, range)) {
            return
        }
        if (record.status === "pending") {
            funnel.new += 1
        } else if (record.status === "review") {
            funnel.review += 1
        } else if (record.status === "rejected") {
            funnel.rejected += 1
        } else if (record.status === "approved") {
            funnel.approved += 1
        }
    })

    res.json(funnel)
})

app.get("/api/v1/reports/overdue", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const items = reports
        .map(report => {
            const overdueDays = calculateOverdueDays(report, range.to)
            return { report, overdueDays }
        })
        .filter(entry => entry.overdueDays > 0 && isDateWithinRange(entry.report.dueDate, range))
        .map(entry => ({
            id: entry.report.id,
            company: entry.report.company,
            period: entry.report.period,
            owner: entry.report.owner,
            overdueDays: entry.overdueDays,
        }))

    const pagination = paginate(items, req.query.page, req.query.pageSize)

    res.json(pagination.items)
})

app.get("/api/v1/activity", authenticate, (req, res) => {
    let range
    try {
        range = parseDateRange(req.query.from, req.query.to)
    } catch (error) {
        return handleRangeError(res)
    }

    const filtered = activities
        .filter(activity => isDateWithinRange(activity.ts, range))
        .sort((a, b) => (a.ts < b.ts ? 1 : -1))

    const pagination = paginate(filtered, req.query.page, req.query.pageSize)

    res.json(pagination.items)
})

app.get("/me", authenticate, (req, res) => {
    res.json(req.user)
})

app.listen(PORT, () => {
    console.log(`✅ Mumtalakat API شغال على المنفذ ${PORT}`)
})
