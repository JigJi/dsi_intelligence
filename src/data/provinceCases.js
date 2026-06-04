// จำนวนคดี DSI ต่อจังหวัด · สำหรับ choropleth heat map
// Keys = ids จาก public/data/thailand.geojson (snake_case ภาษาอังกฤษ)

export const CASES_BY_PROVINCE = {
  // Tier 1 — ฮอตมาก (30+)
  bangkok_metropolis: 284,
  phuket: 108,
  chon_buri: 82,
  chiang_mai: 91,
  chiang_rai: 76,
  khon_kaen: 67,
  nonthaburi: 58,
  songkhla: 54,
  tak: 54,
  trat: 48,
  nakhon_ratchasima: 41,
  samut_sakhon: 42,
  pathum_thani: 44,
  chachoengsao: 36,

  // Tier 2 — ปานกลาง (7-29)
  udon_thani: 29,
  samut_prakan: 28,
  phra_nakhon_si_ayutthaya: 24,
  nakhon_sawan: 19,
  nakhon_si_thammarat: 22,
  surat_thani: 21,
  ubon_ratchathani: 18,
  lampang: 14,
  phitsanulok: 16,
  sa_kaeo: 15,
  ranong: 12,
  kanchanaburi: 13,
  rayong: 17,
  saraburi: 11,
  nakhon_pathom: 14,
  ratchaburi: 10,
  phetchaburi: 9,
  prachuap_khiri_khan: 11,
  buri_ram: 8,
  surin: 8,
  si_sa_ket: 7,
  lamphun: 7,
  sukhothai: 7,

  // Tier 3 — น้อย (3-6)
  phayao: 5,
  phrae: 4,
  nan: 4,
  mae_hong_son: 3,
  uttaradit: 3,
  kamphaeng_phet: 3,
  phetchabun: 4,
  lop_buri: 5,
  sing_buri: 3,
  ang_thong: 3,
  nakhon_nayok: 4,
  prachin_buri: 5,
  suphan_buri: 4,
  samut_songkhram: 3,
  chai_nat: 3,
  uthai_thani: 3,
  chaiyaphum: 4,
  roi_et: 4,
  maha_sarakham: 3,
  kalasin: 3,
  loei: 4,
  nong_khai: 5,
  bueng_kan: 3,
  sakon_nakhon: 3,
  nakhon_phanom: 3,
  mukdahan: 3,
  yasothon: 3,
  amnat_charoen: 3,
  nong_bua_lam_phu: 3,

  // Tier 4 — น้อยมาก (1-2)
  trang: 6,
  krabi: 5,
  phangnga: 4,
  chumphon: 4,
  satun: 2,
  pattani: 2,
  yala: 2,
  narathiwat: 2,

  // จังหวัดที่เหลือ · ใส่ 1-3 เคสเพื่อไม่ให้กลืนพื้นหลัง
  phichit: 3,
  phatthalung: 3,
  chanthaburi: 6,
}

// รวมทั้งหมด
export const TOTAL_CASES = Object.values(CASES_BY_PROVINCE).reduce((a, b) => a + b, 0)

// จำนวนคดีตามหมวดของแต่ละจังหวัดใหญ่ (สำหรับ tooltip)
export const CATEGORY_BREAKDOWN = {
  bangkok_metropolis:       { ECON: 118, CYBER: 92, HUMAN: 24, IP: 32, CORRUPT: 18 },
  phuket:        { ECON: 28, CYBER: 52, HUMAN: 14, IP: 10, CORRUPT: 4 },
  chon_buri:      { ECON: 18, CYBER: 38, HUMAN: 12, IP: 10, CORRUPT: 4 },
  chiang_mai:    { ECON: 22, CYBER: 18, HUMAN: 34, IP: 12, CORRUPT: 5 },
  chiang_rai:    { ECON: 12, CYBER: 8, HUMAN: 48, IP: 6, CORRUPT: 2 },
  tak:           { ECON: 4, CYBER: 3, HUMAN: 42, IP: 3, CORRUPT: 2 },
  trat:          { ECON: 2, CYBER: 38, HUMAN: 6, IP: 1, CORRUPT: 1 },
  samut_sakhon:  { ECON: 6, CYBER: 4, HUMAN: 8, IP: 22, CORRUPT: 2 },
}
