import type { RouteObject } from 'react-router-dom'
import Home from '@/pages/Home'
import About from '@/pages/About'
import Preview3d from '@/pages/Preview3d'

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/preview',
    element: <Preview3d />,
  },
  {
    path: '/about',
    element: <About />,
  },
]

export default routes

