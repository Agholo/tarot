import { createBrowserRouter, RouterProvider } from 'react-router'
import Layout from './components/Layout.tsx'
import CardPage from './pages/CardPage.tsx'
import Home from './pages/Home.tsx'
import Library from './pages/Library.tsx'
import NotFound from './pages/NotFound.tsx'
import Reading from './pages/Reading.tsx'

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: '/', element: <Home /> },
        { path: '/cards', element: <Library /> },
        { path: '/cards/:id', element: <CardPage /> },
        { path: '/reading', element: <Reading /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  {
    // "/" normally; "/<repository>" when the site is served from a sub-path.
    basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
  },
)

export default function App() {
  return <RouterProvider router={router} />
}
