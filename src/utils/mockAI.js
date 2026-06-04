const CASE_0421_SUMMARY = {
  role: 'assistant',
  content: `**เคส DSI-2568-0421: เครือข่ายแชร์ลูกโซ่ "GoldenSky Invest"**

**ระดับ:** 🔴 วิกฤต
**สถานะ:** อยู่ระหว่างสืบสวน
**ผู้รับผิดชอบ:** พ.ต.ท. ธนพล วัชรกุล

**สรุปประเด็น:**
เครือข่ายระดมทุนหลอกลงทุนเหมืองทองผ่าน Facebook/LINE Official ใช้ AI-generated content โปรโมตอย่างเป็นระบบ มีการหมุนเงินผ่านบริษัทบังหน้า **7 แห่ง** ใน 4 จังหวัด เงินปลายทางไหลเข้า **บัญชีคริปโต USDT บน TRC-20**

**ตัวเลขสำคัญ:**
- มูลค่าความเสียหาย: **1,280 ล้านบาท**
- ผู้เสียหาย: **3,847 ราย**
- ผู้ต้องหา: **12 คน** (จับกุมแล้ว 4)
- ทรัพย์ที่ยึดได้: **420 ล้านบาท**

**ข้อสังเกตจาก AI:**
⚠️ พบการเชื่อมโยงกับเคส DSI-2568-0389 (FX-Master) — นายสมชายกับนายวีระยุทธเคยจดทะเบียนที่อยู่เดียวกัน อาจเป็นเครือข่ายใหญ่เดียวกัน`,
  citations: [
    { type: 'case', id: 'DSI-2568-0421', label: 'เคส DSI-2568-0421' },
    { type: 'entity', id: 'p1', label: 'นายสมชาย วัฒนกิจ' },
    { type: 'entity', id: 'c1', label: 'บจก. โกลเด้นสกาย' },
  ],
}

const OSINT_ENRICHMENT = {
  role: 'assistant',
  content: `พบ **4 signals** จาก Cyber Agent ใน 24 ชม. ที่ผ่านมา:

1. **[วิกฤต]** โฆษณา GoldenSky ยังรันบน Meta แม้โดนหมายค้น — สร้าง account ใหม่ด้วยนอมินี (09:42)
2. **[กลาง]** ก.ล.ต. ประกาศเตือน "CryptoStar TH" — server fingerprint match กับ GoldenSky 89% (07:30)
3. **[ต่ำ]** YouTube vlog ผู้เสียหาย ยอดวิว 180K — แหล่งข้อมูลผู้เสียหายรายใหม่
4. **[ต่ำ]** กลุ่ม LINE Open Chat "ลงทุนทองคำ AI" โต 23x/ชม.

**คำแนะนำ:** ประสาน ก.ล.ต. ติดตาม CryptoStar TH และ Meta เพื่อ remove account นอมินี`,
  citations: [
    { type: 'osint', id: 's1001', label: 'Signal s1001' },
    { type: 'osint', id: 's1011', label: 'Signal s1011' },
  ],
}

export function mockAIResponse(query) {
  const q = query.toLowerCase()
  if (q.includes('สรุป') && q.includes('0421')) return CASE_0421_SUMMARY
  if (q.includes('osint') || q.includes('ข่าวกรอง')) return OSINT_ENRICHMENT
  if (q.includes('เชื่อมโยง') || q.includes('goldensky')) {
    return {
      role: 'assistant',
      content: `**เครือข่าย GoldenSky Invest — วิเคราะห์การเชื่อมโยง**

พบ **8 entities** ที่เชื่อมโยงโดยตรง:

**บุคคล (2):**
- นายสมชาย วัฒนกิจ — ผู้ต้องหาหลัก (risk 95)
- น.ส. จิราภา มณีรัตน์ — ฝ่ายการเงิน (risk 82) · คู่สมรสของนายสมชาย

**นิติบุคคล (2):**
- บจก. โกลเด้นสกาย อินเวส — บริษัทแม่
- บจก. สยามเทรด แคปปิตอล — บริษัทบังหน้า (ถือหุ้นผ่านนอมินี)

**บัญชี/คริปโต (1):**
- SCB xxx-x-x4210 — flow 340 ลบ./เดือน
- USDT TRC-20 wallet — รับเงินปลายทาง

**🔗 การเชื่อมโยงข้ามเคส (AI-suggested):**
⚠️ wallet USDT เชื่อมกับเคส DSI-2568-0418 (Sihanouk Ops) — confidence 78%
⚠️ นายสมชายเคยจดทะเบียนที่อยู่เดียวกับนายวีระยุทธ (FX-Master) — confidence 71%

**คำแนะนำ:** ขยายผลสืบสวนโดยขอข้อมูล beneficial owner จาก บจก. สยามเทรด แคปปิตอล และประสาน ก.ล.ต./ปปง. ในการอายัดทรัพย์ที่เชื่อมโยง`,
      citations: [
        { type: 'case', id: 'DSI-2568-0421', label: 'DSI-2568-0421' },
        { type: 'entity', id: 'p1', label: 'นายสมชาย' },
        { type: 'entity', id: 'c1', label: 'โกลเด้นสกาย' },
      ],
    }
  }
  if (q.includes('call center') || q.includes('ภาคใต้') || q.includes('sihanouk')) {
    return {
      role: 'assistant',
      content: `**Pattern analysis: เคส call center**

วิเคราะห์เคส call center ที่ active อยู่ทั้งหมด พบ **3 patterns เด่น:**

**1. SEZ pattern (สีหนุวิลล์/ปอยเปต)** — 68% ของเคส
**2. Domestic scam (ในไทย)** — 24%
**3. Hybrid (8%)** — ใหม่

**Hot zones:** หาดใหญ่, ภูเก็ต (ภาคใต้) · พัทยา (ตะวันออก) · แม่สอด (ชายแดน)

**เคสที่ต้องจับตา:** DSI-2568-0418 (Sihanouk Ops)`,
      citations: [{ type: 'case', id: 'DSI-2568-0418', label: 'DSI-2568-0418' }],
    }
  }
  if (q.includes('นอมินี') || q.includes('offshore')) {
    return {
      role: 'assistant',
      content: `**คดีที่มีนอมินี + โครงสร้าง offshore:**

**1. DSI-2568-0398 — ฮั้วประมูล e-bidding**
- นายพัฒนา ชัยบุตร (นอมินี) ถือหุ้น 3 บริษัท
- Sky Trust (SG) Pte — offshore trust สิงคโปร์
- มูลค่า 2,800 ล้านบาท

**2. DSI-2568-0421 — GoldenSky (wishlist)**
- บจก. สยามเทรด แคปปิตอล อาจมีนอมินี (confidence 72%)`,
      citations: [{ type: 'case', id: 'DSI-2568-0398', label: 'DSI-2568-0398' }],
    }
  }
  if (q.includes('081') || q.includes('เบอร์')) {
    return {
      role: 'assistant',
      content: `**Phone intelligence: 081-xxx-x247**

- Cluster กับอีก 1,240 เบอร์ของ Sihanouk Ops
- IMEI fingerprint match device farm SEZ (confidence 91%)
- มี 3 เบอร์ใน cluster ปรากฏในเคส FX-Master ด้วย`,
      citations: [
        { type: 'entity', id: 'ph1', label: '081-xxx-x247' },
        { type: 'case', id: 'DSI-2568-0418', label: 'DSI-2568-0418' },
      ],
    }
  }
  if (q.includes('แชร์') || q.includes('มูลค่า')) {
    return {
      role: 'assistant',
      content: `**สรุปคดีแชร์ลูกโซ่ · เมษายน 2569**

- คดี active: **12 เคส**
- มูลค่าความเสียหายรวม: **2,840 ล้านบาท**
- ผู้เสียหายรวม: **8,240 ราย**
- ยึดทรัพย์ได้: **612 ล้านบาท**

**Top 3:**
1. GoldenSky — 1,280 ลบ.
2. FX-Master — 420 ลบ.
3. CryptoStar TH — กำลังประเมิน

แนวโน้มเพิ่ม 38% เดือนนี้ · target หลัก: วัยเกษียณ + Facebook`,
      citations: [
        { type: 'case', id: 'DSI-2568-0421', label: 'GoldenSky' },
        { type: 'case', id: 'DSI-2568-0389', label: 'FX-Master' },
      ],
    }
  }
  if (q.includes('ประเด็น') || q.includes('top')) {
    return {
      role: 'assistant',
      content: `**Top 3 ประเด็นที่ต้องจัดการวันนี้**

**1. GoldenSky ยังปล่อยโฆษณาต่อ** 🔴
Meta ads ใหม่ 14 ชิ้นใน 24 ชม. ผ่าน account นอมินี → ประสาน Meta เร่งด่วน

**2. Dark web ขาย access `.go.th`** 🔴
BreachForum seller "SiamGhost" · ราคา 2.5 BTC · ต้องระบุหน่วยงาน → เปิดคดีไซเบอร์

**3. Trigger signals ค้างในระบบ 1-2 รายการ** 🟠
ยังไม่มีคนรีวิว → มอบหมาย analyst`,
      citations: [],
    }
  }
  if (q.includes('compare') || q.includes('เทียบ')) {
    return {
      role: 'assistant',
      content: `**เทียบคดี DSI-2568-0421 (GoldenSky) vs DSI-2568-0389 (FX-Master)**

| ประเด็น | GoldenSky | FX-Master |
|---|---|---|
| Severity | วิกฤต | สูง |
| มูลค่า | 1,280 ลบ. | 420 ลบ. |
| เหยื่อ | 3,847 | 1,820 |
| Platform | Meta + LINE | TikTok + YouTube |
| Payment | USDT TRC-20 | USDT TRC-20 |
| Deepfake | ⚠ ใช่ | ✓ ใช่ |
| สถานะ | สืบสวน | ยื่นหมายแล้ว |

**ความเชื่อมโยง (AI-suggested):**
- นายสมชาย (GoldenSky) ↔ นายวีระยุทธ (FX-Master) — จดทะเบียนที่อยู่เดียวกัน
- Wallet USDT TRC-20 — pattern เดียวกัน

**สมมติฐาน:** อาจเป็นเครือข่ายเดียว · แนะนำรวมคดีหรือสืบสวนคู่ขนาน`,
      citations: [
        { type: 'case', id: 'DSI-2568-0421', label: 'GoldenSky' },
        { type: 'case', id: 'DSI-2568-0389', label: 'FX-Master' },
      ],
    }
  }
  return {
    role: 'assistant',
    content: `ผมเข้าใจคำถามแล้ว — ในระบบจริง ผมจะประมวลจาก:

**แหล่งข้อมูล:**
- ฐานข้อมูลคดี DSI (${'>'}800 คดี)
- Entity graph
- Cyber signals (จาก Agent)
- DBD · ก.ล.ต. · ปปง. · ธปท.

ลองถามในรูปแบบ: "สรุปเคส XXX" · "ใครเชื่อมโยงกับ Y" · "Pattern ของ Z" · "เทียบ 2 เคส"`,
    citations: [],
  }
}
