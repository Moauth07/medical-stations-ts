import React from 'react';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { Outlet } from 'react-router-dom';

export const MainLayout: React.FC = () => {
    return (
        <div className="app-layout" dir="rtl">
            <Sidebar />
            <div className="main-content">
                <TopBar />
                <div className="flex-1 relative animate-fade-in">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};
