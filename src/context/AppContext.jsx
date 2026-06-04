import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)

  const login = (username) => {
    setUser({
      username: username || 'officer',
      name: 'พ.ต.ท. ธนพล วัชรกุล',
      position: 'นักวิเคราะห์ข่าวกรอง · สำนักคดีอาชญากรรมทางเทคโนโลยี',
      clearance: 'SECRET',
    })
  }

  const logout = () => setUser(null)

  return (
    <AppContext.Provider value={{ user, login, logout }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
