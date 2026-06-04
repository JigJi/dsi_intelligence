// การกระจายข่าว / สั่งการ (Intelligence Dissemination & Tasking)
// โมเดลอ้างอิง: วงจรข่าวกรอง (Intelligence Cycle) ของ Fusion Center —
//   วางแผน → รวบรวม → ประมวล → วิเคราะห์ → "กระจาย/สั่งการ" → ประเมินผลย้อนกลับ
// ไฟล์นี้คือชั้น "กระจาย/สั่งการ": ข่าวที่ผ่านการวิเคราะห์ → ส่งไปยังหน่วยปลายทาง → ติดตามผล

// ── สถานะการส่ง-รับของแต่ละหน่วยปลายทาง ────────────────────
export const DISPATCH_STATUS = {
  SENT:     { label: 'ส่งแล้ว',        step: 1, color: '#64748b', bg: 'bg-slate-500/15',   text: 'text-slate-300',   border: 'border-slate-500/40' },
  ACK:      { label: 'รับทราบ',        step: 2, color: '#22d3ee', bg: 'bg-cyan-500/15',    text: 'text-cyan-400',    border: 'border-cyan-500/40' },
  ACTING:   { label: 'กำลังดำเนินการ', step: 3, color: '#f59e0b', bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/40' },
  REPORTED: { label: 'รายงานกลับ',     step: 4, color: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/40' },
}
export const DISPATCH_FLOW = ['SENT', 'ACK', 'ACTING', 'REPORTED']

// ── ระดับความเร่งด่วนของคำสั่ง (precedence — แบบ military message) ──
export const PRECEDENCE = {
  FLASH:     { label: 'ด่วนที่สุด (FLASH)', color: '#e23c3c', bg: 'bg-red-500/15',   text: 'text-red-400',   sla: 'ภายใน 15 นาที' },
  IMMEDIATE: { label: 'ด่วนมาก',            color: '#f59e0b', bg: 'bg-amber-500/15', text: 'text-amber-400', sla: 'ภายใน 1 ชม.' },
  PRIORITY:  { label: 'ด่วน',               color: '#22d3ee', bg: 'bg-cyan-500/15',  text: 'text-cyan-400',  sla: 'ภายในวันนี้' },
  ROUTINE:   { label: 'ปกติ',               color: '#64748b', bg: 'bg-slate-500/15', text: 'text-slate-300', sla: 'ภายใน 3 วัน' },
}

// ── ประเภทการกระจาย ───────────────────────────────────────
export const DISPATCH_KIND = {
  TASKING:    { label: 'สั่งการปฏิบัติ', desc: 'มอบหมายให้หน่วยลงมือ' },
  ALERT:      { label: 'แจ้งเตือน',      desc: 'กระจายข่าวเตือนภัย' },
  RFI:        { label: 'ขอข้อมูล (RFI)', desc: 'ขอข่าว/ข้อมูลจากหน่วย' },
  BROADCAST:  { label: 'แจ้งทุกหน่วย',   desc: 'กระจายทั่วเครือข่าย' },
}

// ── ข่าวที่ผ่านวิเคราะห์แล้ว รอการกระจาย/สั่งการ (queue) ──────
export const INTEL_QUEUE = [
  {
    id: 'INT-2026-0613',
    title: 'พบเส้นเงินเชื่อมโยงเจ้าหน้าที่รัฐระดับสูง เอื้อขบวนการทุนสีเทา',
    category: 'CORRUPT',
    severity: 'CRITICAL',
    classification: 'TOPSECRET',
    summary: 'ข่าวกรองชั้นลับที่สุด — ปรากฏชื่อผู้ดำรงตำแหน่งระดับสูงในเส้นทางการเงิน เปิดเผยได้เฉพาะระดับอธิบดี/รองอธิบดี',
    sourceRef: null,
    linkedCase: null,
    recommendedUnits: ['DIV-FIN', 'DIV-BID', 'EXT-AMLO'],
    createdAt: '2026-06-04T08:40:00',
  },
  {
    id: 'INT-2026-0612',
    title: 'เครือข่ายสแกมเมียวดีย้ายฐานเข้าฝั่งไทย — เป้าหมาย 3 จุดในแม่สอด',
    category: 'CYBER',
    severity: 'CRITICAL',
    classification: 'SECRET',
    summary: 'ข่าวกรองยืนยันการเคลื่อนย้ายอุปกรณ์/บุคลากรจากเมียวดีเข้าพื้นที่ อ.แม่สอด คาดเปิดศูนย์ใหม่ภายใน 48 ชม. มีคนไทยเป็นนอมินีเช่าอาคาร 3 หลัง',
    sourceRef: 's1009',
    linkedCase: 'DSI-2568-0418',
    recommendedUnits: ['ST-TAK', 'REG-N', 'DIV-TECH', 'EXT-CCIB'],
    createdAt: '2026-06-04T08:12:00',
  },
  {
    id: 'INT-2026-0611',
    title: 'พบบัญชีม้าใหม่ 230 บัญชี เชื่อมขบวนการ GoldenSky',
    category: 'ECON',
    severity: 'CRITICAL',
    classification: 'SECRET',
    summary: 'ปปง.ส่งเส้นทางการเงินยืนยัน mule accounts ชุดใหม่กระจาย 8 ธนาคาร ยอดหมุนเวียน 1,240 ลบ. ใน 30 วัน ต้องอายัดก่อนถอน',
    sourceRef: 's1001',
    linkedCase: 'DSI-2568-0421',
    recommendedUnits: ['DIV-FIN', 'EXT-AMLO', 'DIV-SPECOP'],
    createdAt: '2026-06-04T07:45:00',
  },
  {
    id: 'INT-2026-0610',
    title: 'ขบวนการลักลอบแรงงานทางทะเล จ.ระนอง เตรียมขนรอบใหม่',
    category: 'HUMAN',
    severity: 'HIGH',
    classification: 'SOURCE',
    summary: 'แหล่งข่าวภาคสนามระบุเรือประมงดัดแปลง 2 ลำ เตรียมรับแรงงานเมียนมา ~80 คน บริเวณปากน้ำระนอง คืนวันที่ 6 มิ.ย.',
    sourceRef: null,
    linkedCase: 'DSI-2568-0402',
    recommendedUnits: ['ST-RNG', 'REG-S', 'DIV-HT'],
    createdAt: '2026-06-04T06:30:00',
  },
  {
    id: 'INT-2026-0609',
    title: 'นอมินีต่างชาติกว้านซื้ออสังหาฯ ภูเก็ต ผ่านบริษัทบังหน้า 14 แห่ง',
    category: 'ECON',
    severity: 'HIGH',
    classification: 'RESTRICTED',
    summary: 'วิเคราะห์ผังนิติบุคคลพบทุนต่างชาติถือหุ้นเกินเพดานผ่านนอมินีไทย มูลค่าประเมินรวม 3,800 ลบ. เข้าข่ายฟอกเงิน',
    sourceRef: null,
    linkedCase: null,
    recommendedUnits: ['ST-PKT', 'REG-S', 'DIV-FIN', 'DIV-INTL'],
    createdAt: '2026-06-03T22:10:00',
  },
]

// ── คำสั่ง/การกระจายที่ส่งออกไปแล้ว (มีสถานะติดตาม) ───────────
// helper สร้าง record การส่งไปยังแต่ละหน่วย
const tgt = (unitId, status, at) => ({ unitId, status, updatedAt: at })

export const SEED_TASKINGS = [
  {
    id: 'TSK-2026-0451',
    intelId: 'INT-2026-0608',
    kind: 'TASKING',
    precedence: 'FLASH',
    title: 'เข้าตรวจค้นบ่อนพนันออนไลน์ ต.หนองปรือ ชลบุรี',
    category: 'CYBER',
    severity: 'CRITICAL',
    classification: 'SECRET',
    issuedBy: 'War Room',
    issuedAt: '2026-06-04T07:05:00',
    note: 'นำกำลังเข้าตรวจค้นพร้อมกัน 06:00 · ประสาน บช.สอท. ตัดเน็ต · อายัดเซิร์ฟเวอร์',
    targets: [
      tgt('REG-E', 'ACTING', '2026-06-04T07:58:00'),
      tgt('DIV-SPECOP', 'ACTING', '2026-06-04T07:40:00'),
      tgt('DIV-TECH', 'REPORTED', '2026-06-04T08:30:00'),
      tgt('EXT-CCIB', 'ACK', '2026-06-04T07:20:00'),
    ],
  },
  {
    id: 'TSK-2026-0450',
    intelId: 'INT-2026-0607',
    kind: 'ALERT',
    precedence: 'IMMEDIATE',
    title: 'แจ้งเตือนรูปแบบสแกม "ลงทุนทองคำ AI" — กระจายทุกศูนย์ภาค',
    category: 'CYBER',
    severity: 'HIGH',
    classification: 'RESTRICTED',
    issuedBy: 'War Room',
    issuedAt: '2026-06-04T06:20:00',
    note: 'เฝ้าระวัง pattern เดียวกันในพื้นที่ · รายงานกลับหากพบกลุ่ม/เพจต้องสงสัย',
    targets: [
      tgt('REG-N', 'REPORTED', '2026-06-04T09:10:00'),
      tgt('REG-NE', 'ACK', '2026-06-04T06:45:00'),
      tgt('REG-E', 'ACTING', '2026-06-04T08:05:00'),
      tgt('REG-S', 'SENT', '2026-06-04T06:20:00'),
    ],
  },
  {
    id: 'TSK-2026-0449',
    intelId: 'INT-2026-0606',
    kind: 'RFI',
    precedence: 'PRIORITY',
    title: 'ขอข้อมูลเส้นทางเงิน mule accounts ชุด GoldenSky',
    category: 'ECON',
    severity: 'HIGH',
    classification: 'SOURCE',
    issuedBy: 'กองคดีการเงินฯ',
    issuedAt: '2026-06-03T16:40:00',
    note: 'ขอ statement ย้อนหลัง 90 วัน + ผังการโอน · ใช้ประกอบคำขออายัด',
    targets: [
      tgt('EXT-AMLO', 'REPORTED', '2026-06-04T05:30:00'),
      tgt('EXT-NBTC', 'ACTING', '2026-06-04T07:15:00'),
    ],
  },
]
