// ชั้นความลับของข่าว/เอกสาร (5 ระดับ) — ตาม req รองอธิบดี DSI
// ระดับ clearance ของ user ต้อง >= ระดับชั้นความลับของข่าว จึงจะเข้าถึงได้

export const CLASSIFICATION = {
  OPEN: {
    id: 'OPEN', level: 1, label: 'ข่าวเปิด', short: 'เปิด',
    desc: 'เผยแพร่ได้ · ทุกคนเข้าถึง',
    color: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/40',
  },
  RESTRICTED: {
    id: 'RESTRICTED', level: 2, label: 'ลับ', short: 'ลับ',
    desc: 'เฉพาะเจ้าหน้าที่รัฐในระบบ',
    color: '#22d3ee', bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/40',
  },
  SOURCE: {
    id: 'SOURCE', level: 3, label: 'แหล่งข่าว', short: 'แหล่งข่าว',
    desc: 'จำกัด · ปกป้องตัวตนแหล่งข่าว/สมาชิกพิเศษ',
    color: '#a78bfa', bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/40',
  },
  SECRET: {
    id: 'SECRET', level: 4, label: 'ลับมาก', short: 'ลับมาก',
    desc: 'เฉพาะเจาะจง · ผู้ได้รับมอบหมาย',
    color: '#f59e0b', bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/40',
  },
  TOPSECRET: {
    id: 'TOPSECRET', level: 5, label: 'ลับที่สุด', short: 'TOP SECRET',
    desc: 'อธิบดี / รองอธิบดี เปิดได้เท่านั้น',
    color: '#e23c3c', bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/50',
  },
}

export const CLASSIFICATION_LIST = Object.values(CLASSIFICATION).sort((a, b) => a.level - b.level)

// ระดับ clearance ที่ user เลือกได้ (สำหรับ demo สลับมุมมอง)
export const CLEARANCE_PROFILES = [
  { id: 'OFFICER',  level: 2, label: 'เจ้าหน้าที่สืบสวน', clearanceLabel: 'ลับ' },
  { id: 'ANALYST',  level: 3, label: 'นักวิเคราะห์ข่าวกรอง', clearanceLabel: 'แหล่งข่าว' },
  { id: 'DIRECTOR', level: 4, label: 'ผอ.กอง / หัวหน้าชุด', clearanceLabel: 'ลับมาก' },
  { id: 'DEPUTY',   level: 5, label: 'อธิบดี / รองอธิบดี', clearanceLabel: 'ลับที่สุด' },
]

// user clearance (level) เข้าถึงข่าวระดับ classLevel ได้ไหม
export function canAccess(clearanceLevel, classId) {
  const c = CLASSIFICATION[classId]
  if (!c) return true
  return clearanceLevel >= c.level
}
