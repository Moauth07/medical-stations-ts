import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, HeartPulse, Calendar, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEvent } from '../contexts/EventContext';

export const TopBar: React.FC = () => {
    const { user } = useAuth();
    const { activeEvent } = useEvent();
    const location = useLocation();
    const [notifOpen, setNotifOpen] = useState(false);
    const notifRef = useRef<HTMLDivElement>(null);

    // Close notifications on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const getPageTitle = () => {
        const path = location.pathname;
        if (path === '/') return 'لوحة التحكم';
        if (path === '/admin') return 'الإدارة';
        if (path.startsWith('/stage/1')) return 'مرحلة التسجيل';
        if (path.startsWith('/stage/2')) return 'فحص السكر العشوائي';
        if (path.startsWith('/stage/3')) return 'فحص السكر التراكمي';
        if (path.startsWith('/stage/4')) return 'الاستشارة الطبية';
        return 'المحطات الطبية';
    };

    return (
        <div
            className="top-bar"
            dir="rtl"
            style={{
                margin: '16px 0 8px 0',
                borderRadius: '20px',
                padding: '0 20px',
                border: '1.5px solid rgba(255,255,255,0.85)',
                boxShadow: '0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)',
            }}
        >
            {/* Right: Page Title */}
            <div>
                <h2 style={{ color: '#134E4A', margin: 0, fontSize: '20px', fontWeight: 800, lineHeight: 1.2 }}>
                    {getPageTitle()}
                </h2>
                <nav style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', marginTop: '2px' }}>
                    <span style={{ color: '#164E63', opacity: 0.5 }}>الرئيسية</span>
                    <span style={{ color: '#164E63', opacity: 0.3 }}>/</span>
                    <span style={{ color: '#0891B2', fontWeight: 600 }}>{getPageTitle()}</span>
                </nav>
            </div>

            {/* Center: Event Info */}
            <div
                className="glass-panel-compact topbar-event-pill"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px 18px',
                    borderRadius: '999px',
                }}
            >
                {activeEvent ? (
                    <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                                width: '8px', height: '8px', borderRadius: '50%',
                                backgroundColor: '#22C55E',
                                boxShadow: '0 0 0 3px rgba(34,197,94,0.2)',
                                animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite'
                            }} />
                            <span style={{ fontSize: '13px', fontWeight: 700, color: '#134E4A' }}>
                                {activeEvent.name}
                            </span>
                        </div>
                        <div style={{ width: '1px', height: '16px', backgroundColor: 'rgba(8,145,178,0.15)' }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={13} style={{ color: '#0891B2' }} />
                            <span style={{ fontSize: '11px', color: '#164E63', opacity: 0.65 }}>فعالية نشطة حالياً</span>
                        </div>
                    </>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F59E0B' }}>
                        <HeartPulse size={15} />
                        <span style={{ fontSize: '13px', fontWeight: 700 }}>لا توجد فعالية نشطة</span>
                    </div>
                )}
            </div>

            {/* Left: Actions & User */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Notification Bell */}
                <div style={{ position: 'relative' }} ref={notifRef}>
                    <button
                        className="action-btn"
                        title="الإشعارات"
                        aria-label="الإشعارات"
                        onClick={() => setNotifOpen(v => !v)}
                        style={{ position: 'relative' }}
                    >
                        <Bell size={18} />
                        {/* Red dot */}
                        <span style={{
                            position: 'absolute',
                            top: '6px', right: '6px',
                            width: '8px', height: '8px',
                            borderRadius: '50%',
                            backgroundColor: '#DC2626',
                            border: '2px solid white'
                        }} />
                    </button>

                    {/* Notification Dropdown */}
                    {notifOpen && (
                        <div
                            dir="rtl"
                            style={{
                                position: 'absolute',
                                top: 'calc(100% + 12px)',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '300px',
                                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%)',
                                backdropFilter: 'blur(20px)',
                                WebkitBackdropFilter: 'blur(20px)',
                                border: '1.5px solid rgba(255,255,255,0.9)',
                                borderRadius: '16px',
                                boxShadow: '0 16px 48px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,1)',
                                zIndex: 999,
                                overflow: 'hidden',
                            }}
                        >
                            {/* Header */}
                            <div style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '16px 18px 12px',
                                borderBottom: '1px solid rgba(8,145,178,0.08)'
                            }}>
                                <span style={{ fontWeight: 700, fontSize: '14px', color: '#134E4A' }}>الإشعارات</span>
                                <button
                                    onClick={() => setNotifOpen(false)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: '#64748B', padding: '4px'
                                    }}
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Content */}
                            <div style={{ padding: '12px 18px 18px' }}>
                                {activeEvent ? (
                                    <div style={{
                                        padding: '12px',
                                        borderRadius: '12px',
                                        background: 'rgba(8,145,178,0.06)',
                                        border: '1px solid rgba(8,145,178,0.12)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '10px'
                                    }}>
                                        <div style={{
                                            width: '8px', height: '8px', borderRadius: '50%',
                                            backgroundColor: '#22C55E', marginTop: '5px', flexShrink: 0,
                                            boxShadow: '0 0 0 3px rgba(34,197,94,0.2)'
                                        }} />
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '13px', color: '#134E4A' }}>
                                                فعالية نشطة: {activeEvent.name}
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                                                النظام يعمل بشكل طبيعي
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{
                                        textAlign: 'center', padding: '24px 0',
                                        color: '#94A3B8', display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', gap: '8px'
                                    }}>
                                        <Bell size={28} style={{ opacity: 0.4 }} />
                                        <span style={{ fontSize: '13px' }}>لا توجد إشعارات جديدة</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Divider */}
                <div className="topbar-divider" style={{ width: '1px', height: '28px', backgroundColor: 'rgba(8,145,178,0.12)' }} />

                {/* User Badge */}
                <div
                    className="glass-panel-compact"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '6px 6px 6px 14px',
                        borderRadius: '999px',
                    }}
                >
                    <div className="topbar-user-label" style={{ textAlign: 'left' }}>
                        <p style={{
                            fontSize: '12px', fontWeight: 700, lineHeight: 1, margin: 0,
                            color: '#134E4A'
                        }}>
                            {user?.email?.split('@')[0] || 'مستخدم'}
                        </p>
                        <p style={{ fontSize: '10px', color: '#164E63', opacity: 0.55, margin: '2px 0 0' }}>
                            طاقم طبي
                        </p>
                    </div>
                    <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)',
                        boxShadow: '0 4px 12px rgba(8,145,178,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 700, fontSize: '14px', flexShrink: 0
                    }}>
                        {user?.email?.charAt(0).toUpperCase() || 'م'}
                    </div>
                </div>
            </div>
        </div>
    );
};
