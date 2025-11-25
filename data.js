function subDays(dateLike, amount) {
  const date = new Date(dateLike)
  date.setUTCDate(date.getUTCDate() - amount)
  return date
}

const today = new Date("2025-10-01T09:00:00Z")

const projects = [
  {
    id: "proj-001",
    name: "منصة التقنية الذكية",
    sector: "تقنية",
    status: "open",
    offeringStatus: "open",
    createdAt: subDays(today, 10).toISOString(),
  },
  {
    id: "proj-002",
    name: "سلسلة مطاعم الواحة",
    sector: "غذاء",
    status: "review",
    offeringStatus: "closed",
    createdAt: subDays(today, 25).toISOString(),
  },
  {
    id: "proj-003",
    name: "مصنع الأفق",
    sector: "صناعة",
    status: "closed",
    offeringStatus: "closed",
    createdAt: subDays(today, 45).toISOString(),
  },
  {
    id: "proj-004",
    name: "حلول الرعاية الصحية",
    sector: "صحة",
    status: "open",
    offeringStatus: "open",
    createdAt: subDays(today, 5).toISOString(),
  },
  {
    id: "proj-005",
    name: "منصة التعليم الشامل",
    sector: "تعليم",
    status: "closed",
    offeringStatus: "closed",
    createdAt: subDays(today, 15).toISOString(),
  },
]

const commitments = [
  { id: "com-001", projectId: "proj-001", amount: 250000, ts: subDays(today, 28).toISOString() },
  { id: "com-002", projectId: "proj-001", amount: 175000, ts: subDays(today, 21).toISOString() },
  { id: "com-003", projectId: "proj-002", amount: 150000, ts: subDays(today, 19).toISOString() },
  { id: "com-004", projectId: "proj-004", amount: 225000, ts: subDays(today, 4).toISOString() },
  { id: "com-005", projectId: "proj-004", amount: 320000, ts: subDays(today, 2).toISOString() },
  { id: "com-006", projectId: "proj-005", amount: 180000, ts: subDays(today, 12).toISOString() },
  { id: "com-prev-001", projectId: "proj-001", amount: 110000, ts: subDays(today, 58).toISOString() },
  { id: "com-prev-002", projectId: "proj-002", amount: 90000, ts: subDays(today, 53).toISOString() },
]

const collections = [
  { id: "col-001", projectId: "proj-001", amount: 200000, ts: subDays(today, 26).toISOString() },
  { id: "col-002", projectId: "proj-002", amount: 140000, ts: subDays(today, 18).toISOString() },
  { id: "col-003", projectId: "proj-004", amount: 250000, ts: subDays(today, 3).toISOString() },
  { id: "col-004", projectId: "proj-005", amount: 390000, ts: subDays(today, 11).toISOString() },
  { id: "col-prev-001", projectId: "proj-001", amount: 130000, ts: subDays(today, 55).toISOString() },
]

const kycRecords = [
  { id: "kyc-001", status: "pending", updatedAt: subDays(today, 2).toISOString() },
  { id: "kyc-002", status: "pending", updatedAt: subDays(today, 9).toISOString() },
  { id: "kyc-003", status: "approved", updatedAt: subDays(today, 16).toISOString() },
  { id: "kyc-004", status: "rejected", updatedAt: subDays(today, 24).toISOString() },
  { id: "kyc-005", status: "review", updatedAt: subDays(today, 4).toISOString() },
  { id: "kyc-006", status: "pending", updatedAt: subDays(today, 33).toISOString() },
  { id: "kyc-007", status: "approved", updatedAt: subDays(today, 1).toISOString() },
]

const deals = [
  { id: "deal-001", projectId: "proj-003", closedAt: subDays(today, 6).toISOString() },
  { id: "deal-002", projectId: "proj-005", closedAt: subDays(today, 13).toISOString() },
  { id: "deal-003", projectId: "proj-002", closedAt: subDays(today, 34).toISOString() },
]

const reports = [
  {
    id: "rep-123",
    company: "شركة ألف",
    period: "Q3 2025",
    owner: "محمد ن.",
    dueDate: subDays(today, 15).toISOString(),
    submittedAt: null,
  },
  {
    id: "rep-124",
    company: "شركة بيتا",
    period: "سبتمبر 2025",
    owner: "سارة ع.",
    dueDate: subDays(today, 8).toISOString(),
    submittedAt: null,
  },
  {
    id: "rep-125",
    company: "شركة جاما",
    period: "Q2 2025",
    owner: "علي م.",
    dueDate: subDays(today, 5).toISOString(),
    submittedAt: subDays(today, 1).toISOString(),
  },
  {
    id: "rep-126",
    company: "شركة دلتا",
    period: "أغسطس 2025",
    owner: "نورة ح.",
    dueDate: subDays(today, 40).toISOString(),
    submittedAt: null,
  },
]

const settlements = [
  { id: "set-001", projectId: "proj-001", status: "pending", dueDate: subDays(today, 12).toISOString() },
  { id: "set-002", projectId: "proj-003", status: "pending", dueDate: subDays(today, 5).toISOString() },
  { id: "set-003", projectId: "proj-004", status: "complete", dueDate: subDays(today, 2).toISOString() },
]

const submissions = [
  { id: "sub-001", projectId: "proj-001", sector: "تقنية", ts: subDays(today, 12).toISOString() },
  { id: "sub-002", projectId: "proj-001", sector: "تقنية", ts: subDays(today, 4).toISOString() },
  { id: "sub-003", projectId: "proj-002", sector: "غذاء", ts: subDays(today, 20).toISOString() },
  { id: "sub-004", projectId: "proj-004", sector: "صحة", ts: subDays(today, 3).toISOString() },
  { id: "sub-005", projectId: "proj-005", sector: "تعليم", ts: subDays(today, 16).toISOString() },
  { id: "sub-006", projectId: "proj-004", sector: "صحة", ts: subDays(today, 1).toISOString() },
]

const activities = [
  { id: "act-001", ts: subDays(today, 2).toISOString(), type: "KYC", entity: "INV-4421", user: "خالد", action: "Approve" },
  { id: "act-002", ts: subDays(today, 3).toISOString(), type: "PROJECT", entity: "proj-001", user: "هدى", action: "Update" },
  { id: "act-003", ts: subDays(today, 4).toISOString(), type: "REPORT", entity: "rep-123", user: "محمد", action: "Reminder" },
  { id: "act-004", ts: subDays(today, 6).toISOString(), type: "FINANCE", entity: "set-001", user: "ليان", action: "Settle" },
  { id: "act-005", ts: subDays(today, 9).toISOString(), type: "PROJECT", entity: "proj-004", user: "رائد", action: "Create" },
  { id: "act-006", ts: subDays(today, 15).toISOString(), type: "KYC", entity: "kyc-003", user: "منى", action: "Approve" },
  { id: "act-007", ts: subDays(today, 18).toISOString(), type: "PROJECT", entity: "proj-002", user: "سلمان", action: "Review" },
]

module.exports = {
  today,
  projects,
  commitments,
  collections,
  kycRecords,
  deals,
  reports,
  settlements,
  submissions,
  activities,
}
