export const KPI_TODAY = {
  activeCases: { value: 847, delta: +12, deltaLabel: 'จากสัปดาห์ที่แล้ว' },
  suspects:    { value: 2134, delta: +38, deltaLabel: 'ผู้ต้องสงสัยในระบบ' },
  seizedValue: { value: 4280, unit: 'ล้านบาท', delta: +640, deltaLabel: 'มูลค่ายึดทรัพย์ YTD' },
  alerts:      { value: 17, delta: +5, deltaLabel: 'alert วิกฤตวันนี้', critical: true },
  osintSignals:{ value: 3621, delta: +284, deltaLabel: 'signals 24 ชม.' },
  arrests:     { value: 64, delta: +9, deltaLabel: 'จับกุมเดือนนี้' },
}

export const CASES_BY_CATEGORY = [
  { category: 'เศรษฐกิจ',  count: 312, id: 'ECON' },
  { category: 'ไซเบอร์',    count: 238, id: 'CYBER' },
  { category: 'ค้ามนุษย์',  count: 94,  id: 'HUMAN' },
  { category: 'ทรัพย์สินฯ', count: 127, id: 'IP' },
  { category: 'ทุจริต',      count: 76,  id: 'CORRUPT' },
]

export const TREND_7D = [
  { day: 'จ', econ: 42, cyber: 58, human: 12, ip: 18, corrupt: 9 },
  { day: 'อ', econ: 51, cyber: 64, human: 14, ip: 22, corrupt: 11 },
  { day: 'พ', econ: 48, cyber: 71, human: 11, ip: 19, corrupt: 10 },
  { day: 'พฤ', econ: 55, cyber: 68, human: 16, ip: 24, corrupt: 13 },
  { day: 'ศ', econ: 62, cyber: 82, human: 18, ip: 27, corrupt: 15 },
  { day: 'ส', econ: 58, cyber: 79, human: 14, ip: 21, corrupt: 12 },
  { day: 'อา', econ: 44, cyber: 61, human: 10, ip: 17, corrupt: 8 },
]

// สัดส่วน severity ของคดี active ทั้งหมด (847 คดี)
export const CASES_BY_SEVERITY = [
  { name: 'วิกฤต', value: 48,  color: '#e23c3c' }, // P1 · ต้องลงมือทันที
  { name: 'สูง',    value: 186, color: '#f59e0b' }, // P2
  { name: 'กลาง',   value: 418, color: '#22d3ee' }, // P3
  { name: 'ต่ำ',     value: 195, color: '#64748b' }, // P4/monitor
]

// สัดส่วน severity ของ OSINT signals 24h (ยังเก็บไว้สำหรับหน้าอื่นถ้าต้องใช้)
export const OSINT_SEVERITY_DIST = [
  { name: 'วิกฤต', value: 17, color: '#e23c3c' },
  { name: 'สูง', value: 84, color: '#f59e0b' },
  { name: 'กลาง', value: 312, color: '#22d3ee' },
  { name: 'ต่ำ', value: 3208, color: '#475569' },
]

// จุด hotspot บนแผนที่ (lat, lng, intensity, label)
export const HOTSPOTS = [
  { id: 'h1', lat: 13.7563, lng: 100.5018, intensity: 95, label: 'กรุงเทพมหานคร', cases: 284, primary: 'ECON' },
  { id: 'h2', lat: 18.7883, lng: 98.9853,  intensity: 62, label: 'เชียงใหม่',     cases: 91,  primary: 'HUMAN' },
  { id: 'h3', lat: 7.8804,  lng: 98.3923,  intensity: 71, label: 'ภูเก็ต',        cases: 108, primary: 'CYBER' },
  { id: 'h4', lat: 16.4419, lng: 102.8360, intensity: 48, label: 'ขอนแก่น',      cases: 67,  primary: 'ECON' },
  { id: 'h5', lat: 12.9236, lng: 100.8824, intensity: 58, label: 'พัทยา/ชลบุรี',  cases: 82,  primary: 'CYBER' },
  { id: 'h6', lat: 20.4332, lng: 99.8838,  intensity: 84, label: 'เชียงราย',     cases: 76,  primary: 'HUMAN' },
  { id: 'h7', lat: 7.0083,  lng: 100.4747, intensity: 66, label: 'สงขลา/หาดใหญ่', cases: 54,  primary: 'IP' },
  { id: 'h8', lat: 14.9799, lng: 102.0978, intensity: 38, label: 'นครราชสีมา',   cases: 41,  primary: 'ECON' },
  { id: 'h9', lat: 13.3611, lng: 100.9847, intensity: 44, label: 'ฉะเชิงเทรา',   cases: 36,  primary: 'IP' },
  { id: 'h10', lat: 17.4138, lng: 102.7870, intensity: 33, label: 'อุดรธานี',   cases: 29,  primary: 'CYBER' },
]
