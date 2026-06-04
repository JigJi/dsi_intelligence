import { DollarSign, Shield, Users, Package, Scale } from 'lucide-react'

export const CATEGORIES = {
  ECON: {
    id: 'ECON',
    label: 'อาชญากรรมเศรษฐกิจ',
    short: 'เศรษฐกิจ',
    color: '#f59e0b',
    bg: 'bg-amber-500/15',
    text: 'text-amber-400',
    border: 'border-amber-500/40',
    icon: DollarSign,
    examples: 'แชร์ลูกโซ่ · ฟอกเงิน · หลอกลงทุน · คริปโต',
  },
  CYBER: {
    id: 'CYBER',
    label: 'อาชญากรรมไซเบอร์',
    short: 'ไซเบอร์',
    color: '#22d3ee',
    bg: 'bg-cyan-500/15',
    text: 'text-cyan-400',
    border: 'border-cyan-500/40',
    icon: Shield,
    examples: 'Call center · SMS scam · แฮ็กเกอร์ · ransomware',
  },
  HUMAN: {
    id: 'HUMAN',
    label: 'ค้ามนุษย์ / ข้ามชาติ',
    short: 'ค้ามนุษย์',
    color: '#e23c3c',
    bg: 'bg-red-500/15',
    text: 'text-red-400',
    border: 'border-red-500/40',
    icon: Users,
    examples: 'แรงงานเถื่อน · ค้าประเวณี · ลักลอบข้ามแดน',
  },
  IP: {
    id: 'IP',
    label: 'ทรัพย์สินทางปัญญา',
    short: 'ทรัพย์สินฯ',
    color: '#a78bfa',
    bg: 'bg-violet-500/15',
    text: 'text-violet-400',
    border: 'border-violet-500/40',
    icon: Package,
    examples: 'สินค้าปลอม · ละเมิดลิขสิทธิ์ · เลี่ยงภาษี',
  },
  CORRUPT: {
    id: 'CORRUPT',
    label: 'ทุจริตภาครัฐ',
    short: 'ทุจริต',
    color: '#d4a017',
    bg: 'bg-yellow-600/15',
    text: 'text-yellow-500',
    border: 'border-yellow-600/40',
    icon: Scale,
    examples: 'ฮั้วประมูล · เรียกรับผลประโยชน์',
  },
}

export const CATEGORY_LIST = Object.values(CATEGORIES)

export const SEVERITY = {
  CRITICAL: { label: 'วิกฤต', color: '#e23c3c', bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/50' },
  HIGH:     { label: 'สูง',   color: '#f59e0b', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/50' },
  MEDIUM:   { label: 'กลาง',  color: '#22d3ee', bg: 'bg-cyan-500/20', text: 'text-cyan-400', border: 'border-cyan-500/50' },
  LOW:      { label: 'ต่ำ',    color: '#64748b', bg: 'bg-slate-500/20', text: 'text-slate-400', border: 'border-slate-500/50' },
}

export const CASE_STATUS = {
  INTAKE:       { label: 'รับเรื่อง',        color: '#64748b' },
  INVESTIGATE:  { label: 'สืบสวน',          color: '#22d3ee' },
  SURVEIL:      { label: 'เฝ้าติดตาม',      color: '#a78bfa' },
  WARRANT:      { label: 'ยื่นหมาย',        color: '#f59e0b' },
  PROSECUTE:    { label: 'ส่งฟ้อง',         color: '#10b981' },
  CLOSED:       { label: 'ปิดคดี',           color: '#475569' },
}
