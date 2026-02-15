import React from 'react'
import { createBrowserRouter,RouterProvider } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Layout from './Components/Layout'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetails'
import Board from './pages/Board'
import Task from './pages/Task'
const App = () => {
  const router = createBrowserRouter([
    { path: '/login', element: <Login /> },
    {path: '/signup', element: <Signup /> },
    {
      path: '/',
      element:<Layout/>,
      children:[
        { path: '/', element: <Home/> },
        {
          path:"/projects/:id", element:<ProjectDetail />
        },
        {
          path:"/boards/:proid/:id", element:<Board/>
        },
      ],
    },
  ]);
  return (
    <div>
      <RouterProvider router={router} />
    </div>
  )
}

export default App