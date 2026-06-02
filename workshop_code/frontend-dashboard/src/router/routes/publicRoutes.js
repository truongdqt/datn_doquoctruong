import { lazy } from "react";

const AdminLogin = lazy(() => import('../../views/auth/AdminLogin'))
const Home = lazy(() => import('../../views/Home'))
const UnAuthorized = lazy(() => import('../../views/UnAuthorized'))

const publicRoutes = [
    { path: '/', element: <Home /> },
    { path: '/admin/login', element: <AdminLogin /> },
    { path: '/unauthorized', element: <UnAuthorized /> }
]

export default publicRoutes
