import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

const PAGE_META = {
  '/command': { title: 'Command Center', subtitle: 'ภาพรวมสถานการณ์ · แผนที่ข่าวกรอง · อัปเดต real-time' },
  '/osint':   { title: 'Cyber Agent',      subtitle: 'สัญญาณข่าวจากแหล่งสายเปิด · AI คัดกรองและจับคู่กับคดีอัตโนมัติ' },
  '/cases':   { title: 'Case Intelligence', subtitle: 'คดีพิเศษในความรับผิดชอบ DSI' },
  '/graph':   { title: 'Entity Graph',     subtitle: 'เครือข่ายเชื่อมโยง · บุคคล · บริษัท · บัญชี · เบอร์โทร · คริปโต' },
  '/chat':    { title: 'AI Agent',         subtitle: 'ผู้ช่วย AI สำหรับนักวิเคราะห์ · แชท · สรุป · export รายงาน' },
}

export default function Layout() {
  const loc = useLocation()
  const meta = PAGE_META[loc.pathname] || PAGE_META['/command']

  let caseMeta = null
  if (loc.pathname.startsWith('/cases/')) {
    caseMeta = { title: 'Case Detail', subtitle: 'รายละเอียดคดี · timeline · entities · evidence' }
  }

  return (
    <div className="flex h-screen bg-bg-900 text-gray-200">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar {...(caseMeta || meta)} />
        <main className="flex-1 overflow-y-auto bg-grid">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
