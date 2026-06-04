// เครือข่ายหน่วยปฏิบัติการ DSI — อิงโครงสร้างจริงของกรมสอบสวนคดีพิเศษ
// อ้างอิง: หน่วยงานในสังกัด DSI (กอง/สำนัก) + เครือข่าย "DSI STATION" ภูมิภาค
//          + จุดประสานหน่วยงานภายนอก (ปปง./กสทช./ตร.ไซเบอร์/Interpol)
// พิกัด lat/lng ใช้สำหรับวางหมุดบนแผนที่ War Room (ค่าโดยประมาณระดับจังหวัด)

// ── สถานะความพร้อมของหน่วย ─────────────────────────────────
export const UNIT_STATUS = {
  ACTIVE:   { label: 'ปฏิบัติงาน', short: 'พร้อม',     color: '#10b981', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/40' },
  FIELD_OP: { label: 'ลงพื้นที่',   short: 'ลงพื้นที่', color: '#f59e0b', bg: 'bg-amber-500/15',   text: 'text-amber-400',   border: 'border-amber-500/40' },
  STANDBY:  { label: 'เตรียมพร้อม', short: 'สแตนด์บาย', color: '#22d3ee', bg: 'bg-cyan-500/15',    text: 'text-cyan-400',    border: 'border-cyan-500/40' },
  OFFLINE:  { label: 'ออฟไลน์',     short: 'ออฟไลน์',   color: '#64748b', bg: 'bg-slate-500/10',   text: 'text-slate-400',   border: 'border-slate-500/30' },
}

// ── ประเภทหน่วย ───────────────────────────────────────────
export const UNIT_TYPE = {
  HQ:       { label: 'ศูนย์บัญชาการ', icon: '★' },
  DIVISION: { label: 'กองคดี/ส่วนกลาง', icon: '■' },
  REGION:   { label: 'ศูนย์ปฏิบัติการภาค', icon: '◆' },
  STATION:  { label: 'DSI Station (จุดภูมิภาค)', icon: '●' },
  EXTERNAL: { label: 'หน่วยประสานภายนอก', icon: '◇' },
}

// ── เครือข่ายหน่วย ────────────────────────────────────────
export const UNITS = [
  // ════ ศูนย์บัญชาการ (War Room) ════
  {
    id: 'HQ',
    name: 'ศูนย์บัญชาการเหตุการณ์ DSI (War Room)',
    code: 'DSI-WAR-ROOM',
    type: 'HQ',
    parent: null,
    region: 'ส่วนกลาง',
    province: 'กรุงเทพมหานคร',
    lat: 13.903, lng: 100.553, // ศูนย์ราชการ แจ้งวัฒนะ
    status: 'ACTIVE',
    load: 72,
    commander: 'พ.ต.ต. จตุพล บงกชมาศ (รองอธิบดี)',
    personnel: 24,
    categories: ['ECON', 'CYBER', 'HUMAN', 'IP', 'CORRUPT'],
    channel: 'C2 · ทุกช่องทาง',
  },

  // ════ กองคดี / ส่วนกลาง (อิงกองจริงของ DSI) ════
  {
    id: 'DIV-FIN',
    name: 'กองคดีการเงินการธนาคารและการฟอกเงิน',
    code: 'DSI-FIN',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.896, lng: 100.546, status: 'ACTIVE', load: 81,
    commander: 'ผอ.กองคดีการเงินฯ', personnel: 38,
    categories: ['ECON'], channel: 'SECRET · CMS',
  },
  {
    id: 'DIV-UGF',
    name: 'กองคดีธุรกิจการเงินนอกระบบ',
    code: 'DSI-UGF',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.899, lng: 100.560, status: 'ACTIVE', load: 64,
    commander: 'ผอ.กองคดีธุรกิจการเงินนอกระบบ', personnel: 29,
    categories: ['ECON'], channel: 'SECRET · CMS',
  },
  {
    id: 'DIV-TECH',
    name: 'กองคดีเทคโนโลยีและสารสนเทศ',
    code: 'DSI-CYBER',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.908, lng: 100.548, status: 'FIELD_OP', load: 88,
    commander: 'ผอ.กองคดีเทคโนโลยีฯ', personnel: 41,
    categories: ['CYBER'], channel: 'SECRET · SOC',
  },
  {
    id: 'DIV-HT',
    name: 'กองคดีการค้ามนุษย์',
    code: 'DSI-HT',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.901, lng: 100.541, status: 'ACTIVE', load: 76,
    commander: 'ผอ.กองคดีการค้ามนุษย์', personnel: 33,
    categories: ['HUMAN'], channel: 'SECRET · CMS',
  },
  {
    id: 'DIV-IP',
    name: 'กองคดีทรัพย์สินทางปัญญา',
    code: 'DSI-IP',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.894, lng: 100.557, status: 'STANDBY', load: 42,
    commander: 'ผอ.กองคดีทรัพย์สินทางปัญญา', personnel: 22,
    categories: ['IP'], channel: 'CONFIDENTIAL · CMS',
  },
  {
    id: 'DIV-BID',
    name: 'กองคดีความผิดเกี่ยวกับการเสนอราคาต่อหน่วยงานของรัฐ',
    code: 'DSI-BID',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.907, lng: 100.562, status: 'ACTIVE', load: 58,
    commander: 'ผอ.กองคดีฮั้วประมูล', personnel: 26,
    categories: ['CORRUPT'], channel: 'SECRET · CMS',
  },
  {
    id: 'DIV-INTL',
    name: 'กองกิจการต่างประเทศและคดีอาชญากรรมระหว่างประเทศ',
    code: 'DSI-INTL',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.911, lng: 100.555, status: 'FIELD_OP', load: 79,
    commander: 'ผอ.กองกิจการต่างประเทศฯ', personnel: 19,
    categories: ['HUMAN', 'CYBER', 'ECON'],
    channel: 'SECRET · Interpol I-24/7',
    note: 'ประสานคดีข้ามชาติ · Interpol · ASEANAPOL · MLAT',
  },
  {
    id: 'DIV-SPECOP',
    name: 'กองปฏิบัติการพิเศษ',
    code: 'DSI-SPECOP',
    type: 'DIVISION', parent: 'HQ', region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.890, lng: 100.551, status: 'STANDBY', load: 35,
    commander: 'ผอ.กองปฏิบัติการพิเศษ', personnel: 48,
    categories: ['ECON', 'CYBER', 'HUMAN', 'IP', 'CORRUPT'],
    channel: 'SECRET · Tactical', note: 'ชุดจู่โจม/เข้าตรวจค้น · พร้อมเคลื่อนกำลัง',
  },

  // ════ ศูนย์ปฏิบัติการคดีพิเศษภาค (กองปฏิบัติการคดีพิเศษภาค) ════
  {
    id: 'REG-N',
    name: 'ศูนย์ปฏิบัติการคดีพิเศษภาคเหนือ',
    code: 'DSI-RGN-N',
    type: 'REGION', parent: 'HQ', region: 'ภาคเหนือ', province: 'เชียงใหม่',
    lat: 18.788, lng: 98.985, status: 'ACTIVE', load: 69,
    commander: 'ผอ.ศปก.ภาคเหนือ', personnel: 31,
    categories: ['HUMAN', 'ECON', 'IP'], channel: 'SECRET · VPN',
  },
  {
    id: 'REG-NE',
    name: 'ศูนย์ปฏิบัติการคดีพิเศษภาคตะวันออกเฉียงเหนือ',
    code: 'DSI-RGN-NE',
    type: 'REGION', parent: 'HQ', region: 'ภาคอีสาน', province: 'ขอนแก่น',
    lat: 16.439, lng: 102.835, status: 'ACTIVE', load: 61,
    commander: 'ผอ.ศปก.ภาคอีสาน', personnel: 28,
    categories: ['HUMAN', 'CYBER', 'ECON'], channel: 'SECRET · VPN',
  },
  {
    id: 'REG-E',
    name: 'ศูนย์ปฏิบัติการคดีพิเศษภาคตะวันออก',
    code: 'DSI-RGN-E',
    type: 'REGION', parent: 'HQ', region: 'ภาคตะวันออก', province: 'ชลบุรี',
    lat: 13.361, lng: 100.984, status: 'FIELD_OP', load: 83,
    commander: 'ผอ.ศปก.ภาคตะวันออก', personnel: 27,
    categories: ['CYBER', 'HUMAN', 'ECON'], channel: 'SECRET · VPN',
  },
  {
    id: 'REG-S',
    name: 'ศูนย์ปฏิบัติการคดีพิเศษภาคใต้',
    code: 'DSI-RGN-S',
    type: 'REGION', parent: 'HQ', region: 'ภาคใต้', province: 'สงขลา',
    lat: 7.198, lng: 100.595, status: 'ACTIVE', load: 54,
    commander: 'ผอ.ศปก.ภาคใต้', personnel: 25,
    categories: ['HUMAN', 'IP', 'ECON'], channel: 'SECRET · VPN',
  },

  // ════ DSI STATION — จุดภูมิภาค/ชายแดน (เครือข่ายข่าวภาคสนาม) ════
  {
    id: 'ST-CR',
    name: 'DSI Station เชียงราย (สามเหลี่ยมทองคำ)',
    code: 'DSI-ST-CR',
    type: 'STATION', parent: 'REG-N', region: 'ภาคเหนือ', province: 'เชียงราย',
    lat: 19.910, lng: 99.840, status: 'FIELD_OP', load: 77,
    commander: 'หน.ชุดเชียงราย', personnel: 9,
    categories: ['HUMAN', 'ECON'], channel: 'FIELD · LINE OA',
    note: 'เฝ้าชายแดนเมียนมา-ลาว · ยาเสพติด/ค้ามนุษย์/ทุนจีนเทา',
  },
  {
    id: 'ST-TAK',
    name: 'DSI Station แม่สอด (ตาก)',
    code: 'DSI-ST-TAK',
    type: 'STATION', parent: 'REG-N', region: 'ภาคเหนือ', province: 'ตาก',
    lat: 16.713, lng: 98.574, status: 'FIELD_OP', load: 91,
    commander: 'หน.ชุดแม่สอด', personnel: 11,
    categories: ['HUMAN', 'CYBER'], channel: 'FIELD · LINE OA',
    note: 'ชายแดนเมียวดี · ศูนย์ scam/แก๊งคอลเซ็นเตอร์ · ค้ามนุษย์',
  },
  {
    id: 'ST-NK',
    name: 'DSI Station หนองคาย',
    code: 'DSI-ST-NK',
    type: 'STATION', parent: 'REG-NE', region: 'ภาคอีสาน', province: 'หนองคาย',
    lat: 17.878, lng: 102.742, status: 'ACTIVE', load: 48,
    commander: 'หน.ชุดหนองคาย', personnel: 7,
    categories: ['ECON', 'HUMAN'], channel: 'FIELD · LINE OA',
    note: 'ชายแดนลาว · เส้นทางการเงิน/ฟอกเงินข้ามแดน',
  },
  {
    id: 'ST-UBN',
    name: 'DSI Station อุบลราชธานี',
    code: 'DSI-ST-UBN',
    type: 'STATION', parent: 'REG-NE', region: 'ภาคอีสาน', province: 'อุบลราชธานี',
    lat: 15.244, lng: 104.847, status: 'STANDBY', load: 33,
    commander: 'หน.ชุดอุบลฯ', personnel: 6,
    categories: ['HUMAN', 'ECON'], channel: 'FIELD · LINE OA',
  },
  {
    id: 'ST-SK',
    name: 'DSI Station อรัญประเทศ (สระแก้ว)',
    code: 'DSI-ST-SK',
    type: 'STATION', parent: 'REG-E', region: 'ภาคตะวันออก', province: 'สระแก้ว',
    lat: 13.692, lng: 102.511, status: 'FIELD_OP', load: 85,
    commander: 'หน.ชุดอรัญฯ', personnel: 8,
    categories: ['CYBER', 'HUMAN'], channel: 'FIELD · LINE OA',
    note: 'ชายแดนกัมพูชา (ปอยเปต) · ศูนย์พนัน/สแกมออนไลน์',
  },
  {
    id: 'ST-TRAT',
    name: 'DSI Station ตราด (เกาะช้าง)',
    code: 'DSI-ST-TRAT',
    type: 'STATION', parent: 'REG-E', region: 'ภาคตะวันออก', province: 'ตราด',
    lat: 12.243, lng: 102.515, status: 'STANDBY', load: 29,
    commander: 'หน.ชุดตราด', personnel: 6,
    categories: ['HUMAN', 'IP'], channel: 'FIELD · LINE OA',
  },
  {
    id: 'ST-SKN',
    name: 'DSI Station สมุทรสาคร',
    code: 'DSI-ST-SKN',
    type: 'STATION', parent: 'HQ', region: 'ภาคกลาง', province: 'สมุทรสาคร',
    lat: 13.547, lng: 100.274, status: 'ACTIVE', load: 57,
    commander: 'หน.ชุดสมุทรสาคร', personnel: 7,
    categories: ['HUMAN', 'IP'], channel: 'FIELD · LINE OA',
    note: 'แรงงานข้ามชาติ/ประมง · สินค้าละเมิด',
  },
  {
    id: 'ST-PKT',
    name: 'DSI Station ภูเก็ต',
    code: 'DSI-ST-PKT',
    type: 'STATION', parent: 'REG-S', region: 'ภาคใต้', province: 'ภูเก็ต',
    lat: 7.884, lng: 98.391, status: 'ACTIVE', load: 51,
    commander: 'หน.ชุดภูเก็ต', personnel: 8,
    categories: ['ECON', 'IP', 'HUMAN'], channel: 'FIELD · LINE OA',
    note: 'นอมินีต่างชาติ/อสังหาฯ · ฟอกเงินผ่านธุรกิจท่องเที่ยว',
  },
  {
    id: 'ST-RNG',
    name: 'DSI Station ระนอง',
    code: 'DSI-ST-RNG',
    type: 'STATION', parent: 'REG-S', region: 'ภาคใต้', province: 'ระนอง',
    lat: 9.962, lng: 98.638, status: 'STANDBY', load: 31,
    commander: 'หน.ชุดระนอง', personnel: 5,
    categories: ['HUMAN'], channel: 'FIELD · LINE OA',
    note: 'ชายแดนเมียนมาทางทะเล · ลักลอบแรงงาน',
  },

  // ════ จุดประสานหน่วยงานภายนอก (Inter-agency liaison) ════
  {
    id: 'EXT-AMLO',
    name: 'สำนักงาน ปปง. (ฟอกเงิน/อายัดทรัพย์)',
    code: 'AMLO',
    type: 'EXTERNAL', parent: null, region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.782, lng: 100.541, status: 'ACTIVE', load: 0,
    commander: 'จุดประสาน ปปง.', personnel: null,
    categories: ['ECON'], channel: 'MOU · เส้นทางการเงิน',
    note: 'ขอเส้นทางการเงิน · อายัด/ยึดทรัพย์',
  },
  {
    id: 'EXT-NBTC',
    name: 'สำนักงาน กสทช. (เบอร์/คลื่น/ข้อมูลผู้ใช้)',
    code: 'NBTC',
    type: 'EXTERNAL', parent: null, region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.796, lng: 100.572, status: 'ACTIVE', load: 0,
    commander: 'จุดประสาน กสทช.', personnel: null,
    categories: ['CYBER'], channel: 'MOU · phone cluster',
    note: 'ข้อมูลเบอร์/ซิม · cluster เบอร์มิจฉาชีพ',
  },
  {
    id: 'EXT-CCIB',
    name: 'กองบัญชาการตำรวจสืบสวนสอบสวนอาชญากรรมทางเทคโนโลยี (บช.สอท.)',
    code: 'CCIB',
    type: 'EXTERNAL', parent: null, region: 'ส่วนกลาง', province: 'กรุงเทพมหานคร',
    lat: 13.852, lng: 100.523, status: 'ACTIVE', load: 0,
    commander: 'จุดประสาน บช.สอท.', personnel: null,
    categories: ['CYBER', 'ECON'], channel: 'MOU · ปฏิบัติการร่วม',
    note: 'ปฏิบัติการร่วมไซเบอร์ · เส้นบัญชีม้า',
  },
  {
    id: 'EXT-INTERPOL',
    name: 'Interpol / ASEANAPOL (NCB Bangkok)',
    code: 'INTERPOL',
    type: 'EXTERNAL', parent: 'DIV-INTL', region: 'ต่างประเทศ', province: 'กรุงเทพมหานคร',
    lat: 13.770, lng: 100.503, status: 'STANDBY', load: 0,
    commander: 'NCB Bangkok', personnel: null,
    categories: ['HUMAN', 'CYBER', 'ECON'], channel: 'I-24/7 · Notices',
    note: 'คดีข้ามชาติ · Red Notice · ส่งผู้ร้ายข้ามแดน · MLAT',
  },
]

// ── เหตุการณ์ active บนแผนที่ (incident pulses) ─────────────
export const ACTIVE_INCIDENTS = [
  { id: 'INC-01', lat: 16.713, lng: 98.574, severity: 'CRITICAL', label: 'บุกค้นศูนย์สแกม เมียวดี', unitId: 'ST-TAK' },
  { id: 'INC-02', lat: 13.692, lng: 102.511, severity: 'HIGH',     label: 'เฝ้าติดตามเส้นเงิน ปอยเปต', unitId: 'ST-SK' },
  { id: 'INC-03', lat: 19.910, lng: 99.840, severity: 'HIGH',      label: 'ปฏิบัติการร่วมทุนจีนเทา', unitId: 'ST-CR' },
  { id: 'INC-04', lat: 13.361, lng: 100.984, severity: 'CRITICAL', label: 'เข้าตรวจค้นบ่อนออนไลน์ ชลบุรี', unitId: 'REG-E' },
]

// helpers
export const UNIT_BY_ID = Object.fromEntries(UNITS.map(u => [u.id, u]))
export const FIELD_UNITS = UNITS.filter(u => u.type !== 'EXTERNAL')

export function unitsForCategory(catId) {
  return UNITS.filter(u => u.categories?.includes(catId))
}

export const READINESS = {
  level: 'ALPHA',          // ALPHA = ระดับเฝ้าระวังสูง
  label: 'ระดับเฝ้าระวังสูง',
  activeOps: ACTIVE_INCIDENTS.length,
  unitsOnline: UNITS.filter(u => u.status !== 'OFFLINE').length,
  unitsTotal: UNITS.length,
}
