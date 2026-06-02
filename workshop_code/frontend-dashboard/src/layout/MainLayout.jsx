import React, { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import { socket } from '../utils/utils'
import { useDispatch, useSelector } from 'react-redux'
import { updateCustomer, updateSellers } from '../store/Reducers/chatReducer'

const MainLayout = () => {
    const dispatch = useDispatch()
    const { userInfo } = useSelector(state => state.auth)
    const [showSidebar, setShowSidebar] = useState(false)

    useEffect(() => {
        if (userInfo) socket.emit('add_admin', userInfo)
    }, [userInfo])

    useEffect(() => {
        socket.on('activeCustomer', customers => dispatch(updateCustomer(customers)))
        socket.on('activeSeller', shops => dispatch(updateSellers(shops)))

        return () => {
            socket.off('activeCustomer')
            socket.off('activeSeller')
        }
    }, [dispatch])

    return (
        <div className='min-h-screen bg-[#f5f7fb] text-slate-900'>
            <div className='fixed inset-0 pointer-events-none overflow-hidden'>
                <div className='absolute -top-40 left-72 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl' />
                <div className='absolute top-1/3 right-0 h-96 w-96 rounded-full bg-cyan-200/35 blur-3xl' />
                <div className='absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-rose-100/70 blur-3xl' />
            </div>
            <Header showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
            <Sidebar showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
            <main className='relative ml-0 lg:ml-[280px] pt-[96px] transition-all duration-300 px-4 sm:px-6 lg:px-8 pb-8'>
                <Outlet />
            </main>
        </div>
    )
}

export default MainLayout
