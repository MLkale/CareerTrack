
import {
    LayoutDashboard,
    BriefcaseBusiness,
    CalendarDays,
    UserRound,
    FileText,
    LogOut,
    BarChart3
} from 'lucide-react';

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        {
            name: 'Dashboard',
            path: '/dashboard',
            icon: LayoutDashboard
        },
        {
            name: 'Applications',
            path: '/applications',
            icon: BriefcaseBusiness
        },
        {
            name: 'Interviews',
            path: '/interviews',
            icon: CalendarDays
        },
        {
            name: 'My Profile',
            path: '/profile',
            icon: UserRound
        },
        {
            name: 'Resumes',
            path: '/resumes',
            icon: FileText
        },
        {
            name: 'Analytics',
            path: '/analytics',
            icon: BarChart3
        }
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="app-sidebar">

            <h3 className="sidebar-brand">CareerTrack</h3>

            <div className="sidebar-user">
                <div className="user-avatar">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>

                <div>
                    <strong>{user?.name || 'User'}</strong>
                    <small>{user?.email || ''}</small>
                </div>
            </div>

            <nav className="sidebar-nav">

                <span className="sidebar-label">MENU</span>

                {menuItems.map(item => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? 'active' : ''
                            }
                        >
                            <Icon size={19} />
                            {item.name}
                        </NavLink>
                    );
                })}

            </nav>

            <button
                className="sidebar-logout"
                onClick={handleLogout}
            >
                <LogOut size={19} />
                Logout
            </button>

        </aside>
    );
};

export default Sidebar;
