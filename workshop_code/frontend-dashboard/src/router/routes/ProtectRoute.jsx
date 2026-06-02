import React, { Suspense } from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const ProtectRoute = ({ route, children }) => {
    const { role, userInfo } = useSelector(state => state.auth)

    if (!role) return <Navigate to='/admin/login' replace />
    if (route.role && userInfo?.role && userInfo.role !== route.role) {
        return <Navigate to='/unauthorized' replace />
    }

    const isOwner = !userInfo?.account_type || userInfo?.account_type === 'owner'
    if (route.ownerOnly && userInfo && !isOwner) {
        return <Navigate to='/unauthorized' replace />
    }

    return <Suspense fallback={null}>{children}</Suspense>
}

export default ProtectRoute
