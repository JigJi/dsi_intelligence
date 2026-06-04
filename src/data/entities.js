// Nodes and links for Entity Graph
// Node types: person, company, account, phone, ip, wallet

export const ENTITIES = [
  // === Persons ===
  { id: 'p1',  type: 'person',  label: 'นายสมชาย วัฒนกิจ',      role: 'ผู้ต้องหาหลัก',     cases: ['DSI-2568-0421', 'DSI-2568-0389'], risk: 95, meta: 'เจ้าของ GoldenSky + เชื่อมโยง FX-Master · อายุ 42' },
  { id: 'p2',  type: 'person',  label: 'น.ส. จิราภา มณีรัตน์',    role: 'ผู้ร่วมขบวนการ',   cases: ['DSI-2568-0421'], risk: 82, meta: 'ฝ่ายการเงิน · อยู่เชียงใหม่' },
  { id: 'p3',  type: 'person',  label: 'Mr. Chen Wei',           role: 'หัวหน้าฐาน',        cases: ['DSI-2568-0418'], risk: 98, meta: 'สัญชาติจีน · อยู่สีหนุวิลล์' },
  { id: 'p4',  type: 'person',  label: 'นายพิชัย สุขเกษม',        role: 'broker ไทย',       cases: ['DSI-2568-0418'], risk: 88, meta: 'คนกลาง recruit' },
  { id: 'p5',  type: 'person',  label: 'นายบุญมี ตั้งมั่น',          role: 'นายหน้าลำเลียง',   cases: ['DSI-2568-0412'], risk: 74, meta: 'เจ้าของรถกระบะ 6 คัน' },
  { id: 'p6',  type: 'person',  label: '[เจ้าหน้าที่ท้องถิ่น X]',    role: 'ผู้ต้องสงสัย',      cases: ['DSI-2568-0412', 'DSI-2568-0398'], risk: 78, meta: 'พบในคดีลักลอบ + e-bidding' },
  { id: 'p7',  type: 'person',  label: 'นายธีรพงษ์ โรจน์วัฒนา',   role: 'เจ้าของโรงงาน',    cases: ['DSI-2568-0405'], risk: 79, meta: 'ถูกจับกุมแล้ว' },
  { id: 'p8',  type: 'person',  label: '[ข้าราชการ C9]',          role: 'ผู้เอื้อประโยชน์',    cases: ['DSI-2568-0398'], risk: 86, meta: 'ตำแหน่งผู้อำนวยการกอง' },
  { id: 'p9',  type: 'person',  label: 'นายพัฒนา ชัยบุตร',        role: 'นอมินี',             cases: ['DSI-2568-0398'], risk: 71, meta: 'ถือหุ้น 3 บริษัท' },
  { id: 'p10', type: 'person',  label: 'นายวีระยุทธ ทวีสุข',       role: 'เจ้าของ FX-Master', cases: ['DSI-2568-0389'], risk: 84, meta: 'deepfake campaign' },
  { id: 'p11', type: 'person',  label: '[ผู้ดำเนินการ Telegram]', role: 'ผู้ต้องสงสัย',        cases: ['DSI-2568-0372'], risk: 72, meta: 'ยังไม่ทราบตัวตนจริง' },
  { id: 'p12', type: 'person',  label: 'LockTH Group',           role: 'กลุ่มแฮ็กเกอร์',     cases: ['DSI-2568-0356'], risk: 92, meta: 'อาจเป็นกลุ่มรัสเซีย' },

  // === Companies ===
  { id: 'c1', type: 'company',  label: 'บจก. โกลเด้นสกาย อินเวส',  role: 'บริษัทบังหน้า',   cases: ['DSI-2568-0421'], risk: 94, meta: 'จดทะเบียน ก.พ. 2568 · ทุน 1 ลบ.' },
  { id: 'c2', type: 'company',  label: 'บจก. สยามเทรด แคปปิตอล',  role: 'บริษัทบังหน้า',   cases: ['DSI-2568-0421'], risk: 78, meta: 'เชื่อมโยงผ่านกรรมการ' },
  { id: 'c3', type: 'company',  label: 'Mekong Sun Co., Ltd.',     role: 'ฐานปฏิบัติการ',   cases: ['DSI-2568-0418'], risk: 91, meta: 'จดใน SEZ สีหนุวิลล์' },
  { id: 'c4', type: 'company',  label: 'ขนส่ง บุญมี ทรานสปอร์ต',    role: 'โลจิสติกส์',       cases: ['DSI-2568-0412'], risk: 66, meta: '6 คันรถกระบะ' },
  { id: 'c5', type: 'company',  label: 'โรงงาน SK Bag',            role: 'ผลิตของปลอม',     cases: ['DSI-2568-0405'], risk: 72, meta: 'ปิดกิจการแล้ว' },
  { id: 'c6', type: 'company',  label: 'บจก. ไทยเดเวลลอปเมนท์',    role: 'คู่เทียม',            cases: ['DSI-2568-0398'], risk: 75, meta: 'ชนะประมูล 17 โครงการ' },
  { id: 'c7', type: 'company',  label: 'Sky Trust (SG) Pte',       role: 'offshore trust',    cases: ['DSI-2568-0398', 'DSI-2568-0421'], risk: 85, meta: 'ถือหุ้น 3 บจก.ไทย · เชื่อม GoldenSky ด้วย' },
  { id: 'c8', type: 'company',  label: 'FX-Master Trading',        role: 'แพลตฟอร์มปลอม',    cases: ['DSI-2568-0389'], risk: 77, meta: 'เว็บไซต์ถูกบล็อกแล้ว' },

  // === Accounts / Wallets ===
  { id: 'a1', type: 'account',  label: 'SCB xxx-x-x4210',          role: 'บัญชีรับเงิน',      cases: ['DSI-2568-0421'], risk: 88, meta: 'ยอด flow 340 ลบ./เดือน' },
  { id: 'a2', type: 'account',  label: 'mule accounts (230)',      role: 'บัญชี mule',       cases: ['DSI-2568-0418'], risk: 84, meta: 'กระจาย 8 ธนาคาร' },
  { id: 'a3', type: 'wallet',   label: 'USDT TRC-20: T...kQ9',    role: 'กระเป๋าคริปโต',     cases: ['DSI-2568-0418', 'DSI-2568-0389'], risk: 90, meta: 'รับ 14,200 USDT · ใช้ร่วม 2 เครือข่าย' },
  { id: 'a4', type: 'account',  label: 'ออมสิน xxx-xx-x8812',      role: 'บัญชีค่าหัว',        cases: ['DSI-2568-0412'], risk: 65, meta: 'receive 35K/transaction' },

  // === Infrastructure ===
  { id: 'ph1', type: 'phone',   label: '081-xxx-x247',             role: 'เบอร์ call center', cases: ['DSI-2568-0418'], risk: 76, meta: 'Cluster กับอีก 1,240 เบอร์' },
  { id: 'ip1', type: 'ip',      label: '185.220.xxx.xxx',          role: 'C2 server',         cases: ['DSI-2568-0356'], risk: 89, meta: 'Tor exit node · host ใน NL' },
]

export const ENTITY_LINKS = [
  // GoldenSky network
  { source: 'p1', target: 'c1', label: 'เจ้าของ/กรรมการ', strength: 5 },
  { source: 'p1', target: 'c2', label: 'ถือหุ้นผ่านนอมินี', strength: 4 },
  { source: 'p2', target: 'c1', label: 'ฝ่ายการเงิน', strength: 4 },
  { source: 'c1', target: 'a1', label: 'บัญชีรับเงิน', strength: 5 },
  { source: 'p1', target: 'p2', label: 'คู่สมรส', strength: 3 },
  { source: 'c2', target: 'a1', label: 'โอนเงินเข้า', strength: 4 },

  // Sihanouk Ops
  { source: 'p3', target: 'c3', label: 'ผู้บริหาร', strength: 5 },
  { source: 'p4', target: 'c3', label: 'ตัวแทนในไทย', strength: 4 },
  { source: 'c3', target: 'a2', label: 'ใช้ mule', strength: 5 },
  { source: 'a2', target: 'a3', label: 'โอนต่อเป็น USDT', strength: 5 },
  { source: 'c3', target: 'ph1', label: 'เบอร์ปฏิบัติการ', strength: 4 },

  // Cross-case suspicious link (AI-suggested)
  { source: 'a3', target: 'a1', label: 'พบโอน USDT ข้ามเครือข่าย', strength: 2, suggested: true },
  { source: 'p1', target: 'p10', label: 'เคยจดทะเบียนที่อยู่เดียวกัน', strength: 1, suggested: true },
  { source: 'p3', target: 'p12', label: 'Chinese cyber crime network', strength: 2, suggested: true },
  { source: 'a2', target: 'a1', label: 'mule account pattern คล้ายกัน', strength: 1, suggested: true },
  { source: 'c4', target: 'c5', label: 'route ขนส่งซ้อนทับ', strength: 1, suggested: true },
  { source: 'ip1', target: 'a3', label: 'ransom → wallet เดียวกัน?', strength: 1, suggested: true },
  { source: 'p11', target: 'p3', label: 'Telegram admin → CAM', strength: 1, suggested: true },
  { source: 'c3', target: 'c8', label: 'same hosting fingerprint', strength: 1, suggested: true },
  { source: 'p7', target: 'p5', label: 'โอนเงินเข้าบัญชีเดียวกัน', strength: 1, suggested: true },
  { source: 'p9', target: 'p1', label: 'นอมินีใช้ บจก. เดียวกัน', strength: 1, suggested: true },

  // Human trafficking
  { source: 'p5', target: 'c4', label: 'เจ้าของ', strength: 5 },
  { source: 'p6', target: 'p5', label: 'ติดต่อประจำ', strength: 3 },
  { source: 'c4', target: 'a4', label: 'บัญชีรับเงินค่าหัว', strength: 4 },

  // IP counterfeit
  { source: 'p7', target: 'c5', label: 'เจ้าของโรงงาน', strength: 5 },

  // Corruption
  { source: 'p8', target: 'p9', label: 'ใช้เป็นนอมินี', strength: 4 },
  { source: 'p9', target: 'c6', label: 'ถือหุ้น', strength: 5 },
  { source: 'p9', target: 'c7', label: 'beneficial owner', strength: 4 },
  { source: 'c7', target: 'c6', label: 'ถือหุ้น offshore', strength: 5 },

  // Forex scam
  { source: 'p10', target: 'c8', label: 'เจ้าของ', strength: 5 },

  // Ransomware
  { source: 'p12', target: 'ip1', label: 'ใช้ C2', strength: 5 },
]

export const getEntityById = (id) => ENTITIES.find(e => e.id === id)

export const ENTITY_TYPE_META = {
  person:  { label: 'บุคคล',     color: '#22d3ee', icon: 'User' },
  company: { label: 'นิติบุคคล',   color: '#f59e0b', icon: 'Building2' },
  account: { label: 'บัญชีธนาคาร', color: '#10b981', icon: 'Landmark' },
  wallet:  { label: 'กระเป๋าคริปโต', color: '#a78bfa', icon: 'Wallet' },
  phone:   { label: 'เบอร์โทร',    color: '#e23c3c', icon: 'Phone' },
  ip:      { label: 'IP/Infra',    color: '#d4a017', icon: 'Server' },
}
