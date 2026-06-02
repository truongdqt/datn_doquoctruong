import { allNav } from './allNav';

export const getNav = (role, userInfo = {}) => {
    const isOwner = !userInfo?.account_type || userInfo?.account_type === 'owner'
    return allNav.filter(navItem => role === navItem.role && (!navItem.ownerOnly || isOwner))
}
