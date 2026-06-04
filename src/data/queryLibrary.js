// Query templates สำหรับ Investigation Workbench
// แบ่งเป็น category ให้ analyst คลิกได้เร็ว

export const QUERY_LIBRARY = [
  {
    id: 'summary',
    label: 'สรุปคดี',
    icon: 'FileText',
    color: '#22d3ee',
    queries: [
      'สรุปสถานการณ์ปัจจุบันของคดีนี้',
      'Top 3 ประเด็นที่ต้องจัดการวันนี้',
      'ความคืบหน้าคดีในเดือนนี้',
      'คดีที่ใกล้ deadline ยื่นฟ้อง',
    ],
  },
  {
    id: 'entity',
    label: 'Entity Analysis',
    icon: 'Network',
    color: '#a78bfa',
    queries: [
      'ใครเชื่อมโยงกับ GoldenSky บ้าง',
      'เครือข่ายการเงินของเคสนี้',
      'Beneficial ownership tracing',
      'หาผู้ต้องสงสัยที่ risk > 85',
      'เบอร์ 081-xxx-x247 ใช้ร่วมกับใคร',
    ],
  },
  {
    id: 'pattern',
    label: 'Pattern Detection',
    icon: 'Sparkles',
    color: '#f59e0b',
    queries: [
      'Pattern ของเคส call center เดือนนี้',
      'คดีที่คล้ายกับเคสนี้ใน 90 วันที่ผ่านมา',
      'Modus operandi ของแชร์ลูกโซ่ล่าสุด',
      'จังหวัดที่ pattern เศรษฐกิจเปลี่ยน',
    ],
  },
  {
    id: 'osint',
    label: 'Cyber Intel',
    icon: 'Radio',
    color: '#10b981',
    queries: [
      'Cyber signals ที่ relate กับเคสนี้',
      'Trigger signals ที่ค้างรอตัดสินใจ',
      'Agent ตรวจเจออะไรวันนี้บ้าง',
      'Dark web chatter เกี่ยวกับ DSI',
    ],
  },
  {
    id: 'compare',
    label: 'Cross-case',
    icon: 'GitCompare',
    color: '#e23c3c',
    queries: [
      'เทียบ DSI-2568-0421 vs DSI-2568-0389',
      'หาคดีที่มี entity ร่วมกับเคสนี้',
      'เครือข่ายที่อาจเกี่ยวข้องกับหลายคดี',
      'คดีที่มีโครงสร้าง offshore/นอมินี',
    ],
  },
]

export const getAllQueries = () => QUERY_LIBRARY.flatMap(c => c.queries.map(q => ({ category: c.id, label: c.label, text: q })))
