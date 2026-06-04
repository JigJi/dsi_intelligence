import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { CasesProvider } from './context/CasesContext'
import { OsintProvider } from './context/OsintContext'
import { WorkbenchProvider } from './context/WorkbenchContext'
import { OpsProvider } from './context/OpsContext'
import Layout from './components/layout/Layout'
import Login from './pages/Login'
import CommandCenter from './pages/CommandCenter'
import WarRoom from './pages/WarRoom'
import Dissemination from './pages/Dissemination'
import Units from './pages/Units'
import Officers from './pages/Officers'
import Alerts from './pages/Alerts'
import OsintFeed from './pages/OsintFeed'
import CaseList from './pages/CaseList'
import CaseDetail from './pages/CaseDetail'
import EntityGraph from './pages/EntityGraph'
import AnalystChat from './pages/AnalystChat'

function Protected({ children }) {
  const { user } = useApp()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user } = useApp()
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/command" replace /> : <Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/command" element={<CommandCenter />} />
        <Route path="/warroom" element={<WarRoom />} />
        <Route path="/dissemination" element={<Dissemination />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/units" element={<Units />} />
        <Route path="/officers" element={<Officers />} />
        <Route path="/osint" element={<OsintFeed />} />
        <Route path="/cases" element={<CaseList />} />
        <Route path="/cases/:id" element={<CaseDetail />} />
        <Route path="/graph" element={<EntityGraph />} />
        <Route path="/chat" element={<AnalystChat />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? '/command' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <CasesProvider>
        <OsintProvider>
          <WorkbenchProvider>
            <OpsProvider>
              <AppRoutes />
            </OpsProvider>
          </WorkbenchProvider>
        </OsintProvider>
      </CasesProvider>
    </AppProvider>
  )
}
