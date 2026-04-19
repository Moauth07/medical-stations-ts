import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, Droplet, Settings, LogOut, HeartPulse, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Sidebar: React.FC = () => {
    const { logout, userData } = useAuth();

    // Get allowed stages for this user
    const allowedStages = userData?.allowedStages || [];
    const canTransfer = userData?.capabilities?.includes('transfer_data');

    return (
        <div className="sidebar">
            {/* Logo */}
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{
                    background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)',
                    boxShadow: '0 8px 20px rgba(8, 145, 178, 0.3)'
                }}
            >
                <HeartPulse size={24} className="text-white" />
            </div>

            {/* Main Navigation */}
            <nav className="flex-1 flex flex-col items-center gap-2">
                <NavLink
                    to="/"
                    className={({ isActive }) => `sidebar-icon ${isActive ? 'active' : ''}`}
                    title="لوحة التحكم"
                    aria-label="لوحة التحكم"
                >
                    <Home size={20} />
                </NavLink>

                {/* Stage 1: Registration */}
                {(allowedStages.includes(1) || allowedStages.length === 0) && (
                    <NavLink
                        to="/stage/1"
                        title="المرحلة ١: التسجيل"
                        aria-label="المرحلة الأولى: التسجيل"
                        className={({ isActive }) => `sidebar-icon ${isActive ? 'active' : ''}`}
                        style={({ isActive }) => isActive ? {
                            background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)',
                            boxShadow: '0 8px 24px rgba(8, 145, 178, 0.35)'
                        } : {}}
                    >
                        <ClipboardList size={20} />
                    </NavLink>
                )}

                {/* Stage 2: RGT */}
                {(allowedStages.includes(2) || allowedStages.length === 0) && (
                    <NavLink
                        to="/stage/2"
                        title="المرحلة ٢: السكر العشوائي"
                        aria-label="المرحلة الثانية: السكر العشوائي"
                        className={({ isActive }) => `sidebar-icon ${isActive ? 'active' : ''}`}
                        style={({ isActive }) => isActive ? {
                            background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
                            boxShadow: '0 8px 24px rgba(249, 115, 22, 0.35)'
                        } : {}}
                    >
                        <Droplet size={20} />
                    </NavLink>
                )}

                {/* Stage Transfer */}
                {canTransfer && (
                    <NavLink
                        to="/stage/transfer"
                        title="ترحيل التسجيلات المعلقة"
                        aria-label="ترحيل التسجيلات المعلقة"
                        className={({ isActive }) => `sidebar-icon ${isActive ? 'active' : ''}`}
                        style={({ isActive }) => isActive ? {
                            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                            boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)'
                        } : {}}
                    >
                        <RefreshCw size={20} />
                    </NavLink>
                )}
            </nav>

            {/* Bottom Actions */}
            <div className="flex flex-col items-center gap-2 mt-auto">
                <NavLink
                    to="/admin"
                    className={({ isActive }) => `sidebar-icon ${isActive ? 'active' : ''}`}
                    title="الإدارة"
                    aria-label="لوحة الإدارة"
                >
                    <Settings size={20} />
                </NavLink>

                <button
                    onClick={logout}
                    className="sidebar-icon hover:!bg-red-100 hover:!text-red-600"
                    title="تسجيل الخروج"
                    aria-label="تسجيل الخروج من النظام"
                >
                    <LogOut size={20} />
                </button>
            </div>
        </div>
    );
};
