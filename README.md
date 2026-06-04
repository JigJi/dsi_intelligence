# DSI Intelligence System (DSI-IS)

ระบบข่าวกรองอัจฉริยะสำหรับการสอบสวนคดีพิเศษของกรมสอบสวนคดีพิเศษ (DSI)

> **สถานะปัจจุบัน:** Mockup v0.1.0 — สำหรับพรีเซนต์ผู้บริหาร
> ข้อมูลทั้งหมดเป็น mock data · ไม่มี backend จริง

## การพรีเซนต์ผู้บริหาร — เริ่มที่ไหนดี?

**ลำดับการเดินเรื่อง (15-20 นาที):**

1. **Login page** — เล่าเรื่อง 3 user roles ที่ระบบรองรับ
2. **Executive Command Center** — โชว์ KPI + Thailand threat map + critical alerts (5 นาที)
3. **OSINT Live Feed** — โชว์ว่าระบบ monitor แหล่งข้อมูลไหนบ้าง · AI filter ได้ยังไง (3 นาที)
4. **Case Intelligence → เข้าคดี DSI-2568-0421** — โชว์ AI summary + timeline + entities (4 นาที)
5. **Entity Graph** — คลิก node เชื่อมโยง · โชว์ AI-suggested links (3 นาที)
6. **AI Analyst Chat** — ถาม "ใครเชื่อมโยงกับ GoldenSky บ้าง?" (2 นาที)
7. **Geo Intelligence** — ปิดท้ายด้วย hotspot + route analysis

**ไฮไลต์ที่ควรเน้น:**
- Hybrid architecture: OSINT + Case internal + AI fusion
- 3 user roles ที่แยกชัด (Executive / Analyst / Investigator)
- AI ช่วยใน 4 จุด: case summary · entity extraction · cross-case linking · conversational query
- รองรับทั้ง 5 กลุ่มคดีพิเศษของ DSI

## Setup

```bash
cd D:/0_product_dev/dsi_news_ai
npm install
npm run dev
```

เปิด **http://localhost:5600**

## Ports

- Frontend (Vite): **5600**

## Stack

- React 18 + Vite 5
- TailwindCSS (dark command-center theme)
- React Router v6
- Leaflet + React Leaflet (แผนที่)
- react-force-graph-2d (entity network)
- Recharts (charts)
- lucide-react (icons)
- **ไม่มี backend** — mock data ทั้งหมดอยู่ใน `src/data/`

## โครงสร้าง

```
src/
├── App.jsx                    # routing + auth guard
├── main.jsx
├── index.css                  # tailwind + dark theme
├── context/
│   └── AppContext.jsx         # role + user state
├── components/
│   ├── layout/                # Sidebar · TopBar · Layout
│   ├── common/                # Badges · ThaiMap
│   └── chat/                  # ChatInterface · FloatingChat · ChatMessage
├── pages/
│   ├── Login.jsx              # เลือก role
│   ├── CommandCenter.jsx      # KPI + map + alerts (Executive main view)
│   ├── OsintFeed.jsx          # Real-time OSINT signals
│   ├── CaseList.jsx           # ตารางคดี + filters
│   ├── CaseDetail.jsx         # คดีเดี่ยว + timeline + AI summary
│   ├── EntityGraph.jsx        # network graph แบบ interactive
│   ├── AnalystChat.jsx        # AI chat หน้าเต็ม
│   └── GeoIntel.jsx           # แผนที่ข่าวกรอง
└── data/                      # MOCK DATA ทั้งหมด
    ├── categories.js          # 5 กลุ่มคดีพิเศษ + severity + status
    ├── cases.js               # 8 คดีตัวอย่าง
    ├── entities.js            # 24 entities + links
    ├── osint.js               # 12 signals + 7 sources
    ├── kpi.js                 # KPI + trends + hotspots
    └── chat.js                # mock AI conversations + canned responses
```

## Mission Scope ที่ระบบครอบคลุม

| # | กลุ่มคดี | สี | ตัวอย่าง |
|---|---|---|---|
| 1 | อาชญากรรมเศรษฐกิจ | 🟠 | แชร์ลูกโซ่ · ฟอกเงิน · forex scam · คริปโต |
| 2 | อาชญากรรมไซเบอร์  | 🔵 | Call center · SMS scam · ransomware |
| 3 | ค้ามนุษย์ / ข้ามชาติ | 🔴 | แรงงานเถื่อน · ค้าประเวณี |
| 4 | ทรัพย์สินทางปัญญา | 🟣 | สินค้าปลอม · ลิขสิทธิ์ · เลี่ยงภาษี |
| 5 | ทุจริตภาครัฐ       | 🟡 | ฮั้วประมูล · นอมินี · offshore trust |

## Roadmap (หลังจากได้ไฟเขียว)

### Phase 1 — MVP (2-3 เดือน)
- [ ] Backend จริง (Node.js/Python) + PostgreSQL
- [ ] OSINT pipeline: RSS + social scraper + AI entity extraction
- [ ] เชื่อมฐานข้อมูลคดี DSI (API หรือ CSV sync)
- [ ] Claude API integration สำหรับ AI chat จริง
- [ ] SSO + role-based access control

### Phase 2 — Intelligence Fusion (3-6 เดือน)
- [ ] Entity resolution & deduplication
- [ ] Cross-case link detection (ML)
- [ ] Financial flow tracing (ร่วมกับ ปปง.)
- [ ] Phone cluster analysis (ร่วมกับ กสทช.)
- [ ] Dark web monitoring

### Phase 3 — Advanced (6-12 เดือน)
- [ ] Mobile app สำหรับพนักงานสอบสวนภาคสนาม
- [ ] Real-time alerting + case assignment
- [ ] Deepfake/AI-generated content detection
- [ ] Multilingual OSINT (เมียนมา/เขมร/จีน)
- [ ] Predictive analytics (hotspot forecasting)

## หมายเหตุ

- **การพรีเซนต์:** Vite dev server ต้องรันอยู่ที่ port 5600 ตลอดการ demo
- **Browser:** แนะนำ Chrome/Edge · ขนาดจอ 1440+ ขึ้นไปจะสวยที่สุด
- **Build production:** `npm run build` (ทดสอบแล้วไม่มี error · bundle 1 MB)
