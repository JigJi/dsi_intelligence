// แจ้งเตือน "งานเข้า" + งานที่ต้องทำ (Todo) — ตาม req รองอธิบดี
// flow: Alert/งานเข้า → สร้าง Todo → มอบหมาย จนท. → ติดตามจนเสร็จ

export const TODO_STATUS = {
  OPEN:  { label: 'ค้าง',        color: '#f59e0b', bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/40' },
  DOING: { label: 'กำลังทำ',     color: '#22d3ee', bg: 'bg-cyan-500/15',    text: 'text-cyan-400',    border: 'border-cyan-500/40' },
  DONE:  { label: 'เสร็จ',       color: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/40' },
}
export const TODO_FLOW = ['OPEN', 'DOING', 'DONE']

// แจ้งเตือน "งานเข้า" ที่ยังไม่ได้แปลงเป็น Todo
export const ALERTS = [
  {
    id: 'AL-2026-0091', severity: 'CRITICAL', category: 'CYBER', classification: 'SECRET',
    title: 'Cyber Agent: signal วิกฤต ยังไม่มีผู้รับผิดชอบ — สแกมแม่สอด',
    source: 'Cyber Agent', time: '2026-06-04T08:15:00',
    detail: 'severity สูง · ยังไม่เชื่อมคดี · ต้องมอบหมายเจ้าหน้าที่ตรวจสอบภายใน 1 ชม.',
    suggestUnit: 'ST-TAK',
  },
  {
    id: 'AL-2026-0090', severity: 'CRITICAL', category: 'ECON', classification: 'SECRET',
    title: 'ปปง.ส่งเส้นเงินด่วน — ต้องยื่นอายัดบัญชีม้า GoldenSky ก่อน 12:00',
    source: 'ปปง. (MOU)', time: '2026-06-04T07:50:00',
    detail: 'มีกรอบเวลา · เลยกำหนดเงินถูกถอนออก · ต้องจัดทำคำขออายัด',
    suggestUnit: 'DIV-FIN',
  },
  {
    id: 'AL-2026-0089', severity: 'HIGH', category: 'HUMAN', classification: 'SOURCE',
    title: 'แหล่งข่าวภาคสนามแจ้ง: เรือเตรียมขนแรงงาน ระนอง คืน 6 มิ.ย.',
    source: 'DSI Station ระนอง', time: '2026-06-04T06:35:00',
    detail: 'ต้องวางกำลังเฝ้า + ประสานหน่วยในพื้นที่',
    suggestUnit: 'ST-RNG',
  },
  {
    id: 'AL-2026-0088', severity: 'MEDIUM', category: 'IP', classification: 'RESTRICTED',
    title: 'พบ listing สินค้าปลอมเพิ่ม 820 รายการใน 7 วัน',
    source: 'Cyber Agent', time: '2026-06-04T05:10:00',
    detail: 'pattern ภาพซ้ำ · ควรรวบเปิดคดีทรัพย์สินทางปัญญา',
    suggestUnit: 'DIV-IP',
  },
]

// Todo ที่มีอยู่แล้ว (seed) — บางอันแปลงมาจาก alert แล้ว
export const SEED_TODOS = [
  {
    id: 'TD-501', title: 'จัดทำคำขออายัดบัญชีม้า 230 บัญชี ส่งศาล',
    fromAlert: 'AL-2026-0090', category: 'ECON', severity: 'CRITICAL', classification: 'SECRET',
    assignee: 'OFF-03', status: 'DOING', due: '2026-06-04T12:00:00', createdAt: '2026-06-04T07:55:00',
  },
  {
    id: 'TD-500', title: 'ตรวจสอบ 3 อาคารต้องสงสัยในแม่สอด + ทำรายงานข่าว',
    fromAlert: 'AL-2026-0091', category: 'CYBER', severity: 'CRITICAL', classification: 'SECRET',
    assignee: 'OFF-05', status: 'OPEN', due: '2026-06-04T16:00:00', createdAt: '2026-06-04T08:20:00',
  },
  {
    id: 'TD-499', title: 'ประสานเรือตรวจการณ์ + วางกำลังเฝ้าปากน้ำระนอง',
    fromAlert: 'AL-2026-0089', category: 'HUMAN', severity: 'HIGH', classification: 'SOURCE',
    assignee: 'OFF-08', status: 'OPEN', due: '2026-06-06T18:00:00', createdAt: '2026-06-04T06:40:00',
  },
  {
    id: 'TD-498', title: 'สรุปสำนวนคดี FX-Master ส่งพนักงานอัยการ',
    fromAlert: null, category: 'ECON', severity: 'HIGH', classification: 'RESTRICTED',
    assignee: 'OFF-02', status: 'DONE', due: '2026-06-03T17:00:00', createdAt: '2026-06-02T09:00:00',
  },
]
