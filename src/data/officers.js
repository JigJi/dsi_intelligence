// ข้อมูลเจ้าหน้าที่ + KPI รายบุคคล — ตาม req รองอธิบดี (ติดตามผลงาน/พฤติกรรมรายคน)
// mock ทั้งหมด · score คำนวณจาก คดีปิด + SLA ตรงเวลา + alert ที่จัดการ

export const OFFICERS = [
  {
    id: 'OFF-01', name: 'พ.ต.ท. ธนพล วัชรกุล', initials: 'ธพ',
    position: 'นักวิเคราะห์ข่าวกรอง', unitId: 'DIV-TECH', clearance: 3,
    kpi: { assigned: 18, closed: 12, pending: 6, overdue: 1, slaOnTime: 92, alertsActioned: 47, arrests: 5 },
    trend: +6, isMe: true,
  },
  {
    id: 'OFF-02', name: 'พ.ต.ต. ศิริชัย พงษ์ภักดี', initials: 'ศช',
    position: 'หัวหน้าชุดปฏิบัติการ', unitId: 'DIV-SPECOP', clearance: 4,
    kpi: { assigned: 22, closed: 19, pending: 3, overdue: 0, slaOnTime: 96, alertsActioned: 38, arrests: 11 },
    trend: +9,
  },
  {
    id: 'OFF-03', name: 'ร.ต.อ. กิตติพงศ์ แสนสุข', initials: 'กพ',
    position: 'พนักงานสอบสวน', unitId: 'DIV-FIN', clearance: 3,
    kpi: { assigned: 25, closed: 14, pending: 11, overdue: 4, slaOnTime: 71, alertsActioned: 29, arrests: 3 },
    trend: -3,
  },
  {
    id: 'OFF-04', name: 'ร.ต.ท. ปวีณา จันทรเกษม', initials: 'ปว',
    position: 'นักวิเคราะห์ข่าวกรอง', unitId: 'REG-N', clearance: 3,
    kpi: { assigned: 16, closed: 13, pending: 3, overdue: 0, slaOnTime: 94, alertsActioned: 41, arrests: 6 },
    trend: +5,
  },
  {
    id: 'OFF-05', name: 'จนท. อนุชา ทองดี', initials: 'อช',
    position: 'เจ้าหน้าที่คดีพิเศษ', unitId: 'ST-TAK', clearance: 2,
    kpi: { assigned: 14, closed: 9, pending: 5, overdue: 2, slaOnTime: 79, alertsActioned: 33, arrests: 4 },
    trend: +2,
  },
  {
    id: 'OFF-06', name: 'พ.ต.ต. วราพร สีหะวงษ์', initials: 'วพ',
    position: 'ผอ.ส่วนสืบสวน', unitId: 'DIV-HT', clearance: 4,
    kpi: { assigned: 20, closed: 17, pending: 3, overdue: 1, slaOnTime: 90, alertsActioned: 36, arrests: 8 },
    trend: +4,
  },
  {
    id: 'OFF-07', name: 'ร.ต.อ. เมธี อุดมศักดิ์', initials: 'มธ',
    position: 'พนักงานสอบสวน', unitId: 'REG-E', clearance: 3,
    kpi: { assigned: 19, closed: 8, pending: 11, overdue: 5, slaOnTime: 64, alertsActioned: 22, arrests: 2 },
    trend: -7,
  },
  {
    id: 'OFF-08', name: 'จนท. สุนิสา แก้วประเสริฐ', initials: 'สน',
    position: 'เจ้าหน้าที่วิเคราะห์', unitId: 'ST-SK', clearance: 2,
    kpi: { assigned: 12, closed: 10, pending: 2, overdue: 0, slaOnTime: 95, alertsActioned: 44, arrests: 5 },
    trend: +8,
  },
]

// คะแนนผลงานรวม (0-100) — ถ่วงน้ำหนัก: ปิดคดี 40% · SLA 35% · alert 25% · หัก overdue
export function perfScore(k) {
  const closeRate = k.assigned ? k.closed / k.assigned : 0
  const raw = closeRate * 40 + (k.slaOnTime / 100) * 35 + Math.min(k.alertsActioned / 50, 1) * 25
  return Math.max(0, Math.round(raw - k.overdue * 2))
}

export const OFFICER_BY_ID = Object.fromEntries(OFFICERS.map(o => [o.id, o]))
