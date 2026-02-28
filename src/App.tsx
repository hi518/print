import { useEffect } from 'react'
import { Link, useNavigate, useRoutes } from 'react-router-dom'
import routes from '@/config/routes'

function App() {
  const navigate = useNavigate()
  const element = useRoutes(routes)

  useEffect(() => {
    if (!window.ipcRenderer) return

    const handleNavigateHome = () => {
      navigate('/')
    }

    window.ipcRenderer.on('navigate-home', handleNavigateHome)

    return () => {
      window.ipcRenderer.off('navigate-home', handleNavigateHome)
    }
  }, [navigate])

  return (
    <div className='flex h-screen flex-col bg-background-dark'>
      <main className='flex-1'>{element}</main>
    </div>
  )
}

export default App
