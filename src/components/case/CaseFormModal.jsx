import { useState, useEffect } from 'react'
import { X, Plus, Sparkles, CheckCircle2, Save, Radio } from 'lucide-react'
import { CATEGORY_LIST, SEVERITY } from '../../data/categories'
import { useCases } from '../../context/CasesContext'
import { useOsint } from '../../context/OsintContext'

const THAI_PROVINCES = [
  'กรุงเทพมหานคร', 'นนทบุรี', 'ปทุมธานี', 'สมุทรปราการ', 'สมุทรสาคร',
  'ชลบุรี', 'ระยอง', 'ฉะเชิงเทรา', 'ปราจีนบุรี', 'สระแก้ว', 'ตราด',
  'เชียงใหม่', 'เชียงราย', 'ลำพูน', 'ลำปาง', 'แพร่', 'น่าน', 'พะเยา',
  'ตาก', 'พิษณุโลก', 'สุโขทัย', 'อุตรดิตถ์',
  'นครราชสีมา', 'ขอนแก่น', 'อุดรธานี', 'อุบลราชธานี', 'บุรีรัมย์', 'สุรินทร์',
  'ภูเก็ต', 'สงขลา', 'สุราษฎร์ธานี', 'นครศรีธรรมราช', 'กระบี่', 'พังงา', 'ระนอง',
]

const emptyForm = {
  title: '', category: '', severity: '', province: '', description: '',
  leadOfficer: 'พ.ต.ท. ธนพล วัชรกุล', damageValue: '', victims: '', tags: '',
  source: 'direct',
}

export default function CaseFormModal({ open, onClose, editCase = null, seedFromSignal = null }) {
  const { addCase, updateCase, addTimelineEvent } = useCases()
  const { linkSignalToCase } = useOsint()
  const isEdit = !!editCase
  const isSeeded = !!seedFromSignal

  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(null)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (editCase) {
      setForm({
        title: editCase.title || '',
        category: editCase.category || '',
        severity: editCase.severity || '',
        province: editCase.province || '',
        description: editCase.aiSummary || '',
        leadOfficer: editCase.leadOfficer || 'พ.ต.ท. ธนพล วัชรกุล',
        damageValue: editCase.damageValue ? String(editCase.damageValue) : '',
        victims: editCase.victims ? String(editCase.victims) : '',
        tags: (editCase.tags || []).join(', '),
        source: 'direct',
      })
      setStep(1)
    } else if (seedFromSignal) {
      setForm({
        ...emptyForm,
        title: seedFromSignal.title || '',
        category: seedFromSignal.category || '',
        severity: seedFromSignal.severity || '',
        description: `[จาก Cyber Agent · ${seedFromSignal.id}] ${seedFromSignal.snippet || seedFromSignal.title}`,
        tags: (seedFromSignal.entities || []).slice(0, 4).join(', '),
        source: 'osint',
      })
      setStep(1)
    } else {
      setForm(emptyForm)
      setStep(1)
    }
  }, [editCase, seedFromSignal, open])

  if (!open) return null

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const canNext = form.title && form.category && form.severity
  const canSubmit = form.province && form.description

  const submit = () => {
    if (isEdit) {
      updateCase(editCase.id, {
        title: form.title,
        category: form.category,
        severity: form.severity,
        province: form.province,
        location: form.province,
        aiSummary: form.description,
        leadOfficer: form.leadOfficer,
        damageValue: form.damageValue ? Number(form.damageValue) : 0,
        victims: form.victims ? Number(form.victims) : 0,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      })
      setSubmitted({ id: editCase.id, edit: true })
    } else {
      const c = addCase(form)
      // If seeded from a signal, auto-link + add provenance event
      if (seedFromSignal) {
        linkSignalToCase(seedFromSignal.id, c.id)
        addTimelineEvent(c.id, {
          date: new Date().toISOString().slice(0, 10),
          type: 'intel',
          label: `🤖 Cyber Agent triggered case from signal ${seedFromSignal.id} (${seedFromSignal.source})`,
          by: 'Cyber Agent · Sentinel',
        })
      }
      setSubmitted({ id: c.id, edit: false, seeded: !!seedFromSignal })
    }
    setTimeout(() => {
      setSubmitted(null)
      setForm(emptyForm)
      setStep(1)
      onClose()
    }, 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-2xl card bg-bg-800 shadow-2xl max-h-[90vh] flex flex-col animate-slide-up">
        <div className="px-5 py-4 border-b border-bg-600/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-dsi-cyan/15 border border-dsi-cyan/30 flex items-center justify-center">
              {isEdit ? <Save className="w-4 h-4 text-dsi-cyan" /> : <Plus className="w-4 h-4 text-dsi-cyan" />}
            </div>
            <div>
              <div className="text-sm font-semibold text-white">{isEdit ? 'แก้ไขคดี' : 'เปิดคดีใหม่'}</div>
              <div className="text-[11px] text-gray-400">
                {isEdit && <span className="font-mono text-dsi-cyan mr-1">{editCase.id}</span>}
                Step {step} / 2 · {step === 1 ? 'ข้อมูลพื้นฐาน' : 'พื้นที่ + รายละเอียด'}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="px-5 py-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dsi-green/15 border-2 border-dsi-green/50 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-dsi-green" />
            </div>
            <div className="text-lg font-semibold text-white mb-1">
              {submitted.edit ? 'บันทึกการแก้ไขเรียบร้อย' : 'เปิดคดีเรียบร้อย'}
            </div>
            <div className="text-sm text-gray-400 mb-3">
              รหัสคดี: <span className="font-mono text-dsi-cyan">{submitted.id}</span>
            </div>
            {!submitted.edit && (
              <div className="inline-flex items-center gap-1.5 text-[11px] text-dsi-cyan bg-dsi-cyan/10 px-3 py-1.5 rounded border border-dsi-cyan/30">
                <Sparkles className="w-3 h-3" /> AI กำลังเชื่อมโยงกับ entities ที่มีอยู่...
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {isSeeded && (
                <div className="p-3 rounded-md border border-dsi-gold/40 bg-dsi-gold/5 flex items-start gap-2">
                  <Radio className="w-4 h-4 text-dsi-gold shrink-0 mt-0.5" />
                  <div className="text-[12px] text-gray-200 leading-relaxed">
                    <div className="text-dsi-gold font-semibold">เปิดคดีจาก Cyber Agent · signal {seedFromSignal.id}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      แหล่ง: <span className="text-gray-200">{seedFromSignal.source}</span> · ระบบเติมข้อมูลเบื้องต้นให้แล้ว · Agent จะผูก signal นี้เข้ากับคดีใหม่อัตโนมัติ
                    </div>
                  </div>
                </div>
              )}
              {step === 1 && (
                <>
                  <Field label="ชื่อคดี *" hint="สรุปสั้นๆ ใช้เป็นชื่อในระบบ">
                    <input
                      value={form.title}
                      onChange={e => update('title', e.target.value)}
                      placeholder='เช่น "เครือข่ายแชร์ลูกโซ่ CryptoStar TH"'
                      className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                      autoFocus
                    />
                  </Field>

                  <Field label="หมวดคดี *">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                      {CATEGORY_LIST.map(c => {
                        const Icon = c.icon
                        const active = form.category === c.id
                        return (
                          <button
                            key={c.id}
                            onClick={() => update('category', c.id)}
                            className={`flex items-center gap-2 p-2 rounded-md border text-left text-sm transition-all ${
                              active ? `${c.bg} ${c.border} ${c.text}` : 'border-bg-600/60 text-gray-400 hover:border-bg-600'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <div className="min-w-0">
                              <div className={`text-[12px] font-medium ${active ? '' : 'text-gray-200'}`}>{c.label}</div>
                              <div className="text-[10px] opacity-70 truncate">{c.examples}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </Field>

                  <Field label="ความรุนแรงเบื้องต้น *">
                    <div className="grid grid-cols-4 gap-1.5">
                      {Object.entries(SEVERITY).map(([k, s]) => {
                        const active = form.severity === k
                        return (
                          <button
                            key={k}
                            onClick={() => update('severity', k)}
                            className={`py-2 rounded-md border text-sm font-medium transition-all ${
                              active ? `${s.bg} ${s.border} ${s.text}` : 'border-bg-600/60 text-gray-400 hover:border-bg-600'
                            }`}
                          >
                            {s.label}
                          </button>
                        )
                      })}
                    </div>
                  </Field>

                  {!isEdit && (
                    <Field label="แหล่งที่มาของเรื่อง">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 text-xs">
                        {[
                          { id: 'direct', label: 'รับเรื่องตรง' },
                          { id: 'osint', label: 'จาก Cyber Agent' },
                          { id: 'gov', label: 'ส่งต่อจากหน่วยงาน' },
                          { id: 'ai', label: 'AI detect' },
                        ].map(s => (
                          <button
                            key={s.id}
                            onClick={() => update('source', s.id)}
                            className={`py-2 rounded-md border transition-all ${
                              form.source === s.id ? 'bg-dsi-cyan/15 border-dsi-cyan/40 text-dsi-cyan' : 'border-bg-600/60 text-gray-400 hover:border-bg-600'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </Field>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <Field label="จังหวัดหลัก *">
                    <select
                      value={form.province}
                      onChange={e => update('province', e.target.value)}
                      className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                    >
                      <option value="">— เลือกจังหวัด —</option>
                      {THAI_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </Field>

                  <Field label="รายละเอียด / AI Summary *" hint="AI จะสกัด entities จากข้อความนี้ให้อัตโนมัติ">
                    <textarea
                      value={form.description}
                      onChange={e => update('description', e.target.value)}
                      rows={4}
                      placeholder='เช่น "ได้รับแจ้งจาก ก.ล.ต. พบ platform หลอกลงทุนคริปโต ผู้เสียหาย 40+ ราย เบอร์ติดต่อ 081-xxx-xxxx"'
                      className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none resize-none"
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-3">
                    <Field label="มูลค่าความเสียหาย (ลบ.)">
                      <input
                        type="number"
                        value={form.damageValue}
                        onChange={e => update('damageValue', e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                      />
                    </Field>
                    <Field label="จำนวนผู้เสียหาย">
                      <input
                        type="number"
                        value={form.victims}
                        onChange={e => update('victims', e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                      />
                    </Field>
                  </div>

                  <Field label="ผู้รับผิดชอบคดี">
                    <input
                      value={form.leadOfficer}
                      onChange={e => update('leadOfficer', e.target.value)}
                      className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                    />
                  </Field>

                  <Field label="Tags" hint="คั่นด้วย , · AI จะเสนอ tags เพิ่มเติมหลังบันทึก">
                    <input
                      value={form.tags}
                      onChange={e => update('tags', e.target.value)}
                      placeholder="เช่น แชร์ลูกโซ่, คริปโต, deepfake"
                      className="w-full px-3 py-2 bg-bg-900 border border-bg-600/60 rounded-md text-sm focus:border-dsi-cyan/50 focus:outline-none"
                    />
                  </Field>

                  {!isEdit && (
                    <div className="p-3 rounded-md border border-dsi-cyan/30 bg-dsi-cyan/5 flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-dsi-cyan shrink-0 mt-0.5" />
                      <div className="text-[11px] text-gray-300 leading-relaxed">
                        <span className="text-dsi-cyan font-medium">AI จะช่วย:</span> สกัด entities (คน/บริษัท/บัญชี/เบอร์) จากรายละเอียด · เชื่อมโยงคดีที่มี pattern คล้ายกัน · แนะนำแหล่งสายเปิดที่ Cyber Agent ควร monitor
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="px-5 py-3 border-t border-bg-600/60 flex items-center justify-between shrink-0">
              <div className="text-[11px] text-gray-500">* จำเป็นต้องระบุ</div>
              <div className="flex items-center gap-2">
                <button onClick={onClose} className="btn btn-ghost">ยกเลิก</button>
                {step === 2 && <button onClick={() => setStep(1)} className="btn btn-ghost">← ย้อนกลับ</button>}
                {step === 1 ? (
                  <button onClick={() => setStep(2)} disabled={!canNext} className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
                    ถัดไป →
                  </button>
                ) : (
                  <button
                    onClick={submit}
                    disabled={!canSubmit}
                    className="px-4 py-1.5 rounded-md bg-dsi-cyan text-bg-900 font-semibold text-sm hover:bg-dsi-cyan/90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                  >
                    {isEdit ? <><Save className="w-3.5 h-3.5" /> บันทึก</> : <><Plus className="w-3.5 h-3.5" /> เปิดคดี</>}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">{label}</label>
      {children}
      {hint && <div className="text-[10px] text-gray-500 mt-1">{hint}</div>}
    </div>
  )
}
