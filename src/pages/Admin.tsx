import React, { useState, useEffect } from 'react';
import { useEvent } from '../contexts/EventContext';
import { useAuth } from '../contexts/AuthContext';
import { EventService } from '../services/event.service';
import { BeneficiaryService } from '../services/beneficiary.service';
import { Play, Square, Download, Activity, Users, Droplet, CheckCircle2 } from 'lucide-react';
import { saveAs } from 'file-saver';
import type { Beneficiary } from '../types';
import { UserManagement } from '../components/UserManagement';
import { AdminBeneficiaryTable } from '../components/AdminBeneficiaryTable';

export const Admin: React.FC = () => {
    const { activeEvent, refreshEvent } = useEvent();
    const { user, userData } = useAuth();
    const [eventName, setEventName] = useState('');
    const [location, setLocation] = useState('');
    const [createLoading, setCreateLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'events' | 'users' | 'completed'>('events');
    const [completedCases, setCompletedCases] = useState<Beneficiary[]>([]);
    const [stats, setStats] = useState({
        registered: 0,
        rgtDone: 0,
        completed: 0
    });

    // Permission checks
    const canManageEvents = userData?.capabilities?.includes('manage_events');
    const canExport = userData?.capabilities?.includes('export_data');
    const isAdmin = userData?.capabilities?.includes('admin');

    // Fetch live stats
    useEffect(() => {
        if (!activeEvent) return;

        const unsubRegistered = BeneficiaryService.subscribeToQueue(
            activeEvent.id,
            ['registered'],
            (items: Beneficiary[]) => setStats(prev => ({ ...prev, registered: items.length }))
        );

        const unsubRgt = BeneficiaryService.subscribeToQueue(
            activeEvent.id,
            ['doctor_done'],
            (items: Beneficiary[]) => setStats(prev => ({ ...prev, rgtDone: items.length }))
        );

        const unsubComplete = BeneficiaryService.subscribeToQueue(
            activeEvent.id,
            ['doctor_done'],
            (items: Beneficiary[]) => setStats(prev => ({ ...prev, completed: items.length }))
        );

        const unsubAll = BeneficiaryService.subscribeToAllBeneficiaries(
            activeEvent.id,
            (items: Beneficiary[]) => setCompletedCases(items)
        );

        return () => {
            unsubRegistered();
            unsubRgt();
            unsubComplete();
            unsubAll();
        };
    }, [activeEvent]);

    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!eventName || !user) return;
        setCreateLoading(true);
        try {
            await EventService.createEvent(eventName, user.uid, location);
            setEventName('');
            setLocation('');
            refreshEvent();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'خطأ غير معروف';
            alert(message);
        }
        setCreateLoading(false);
    };

    const handleCloseEvent = async () => {
        if (!activeEvent || !confirm("هل أنت متأكد من إغلاق هذه الفعالية؟")) return;
        try {
            await EventService.closeEvent(activeEvent.id);
            refreshEvent();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'خطأ غير معروف';
            alert(message);
        }
    };

    const handleExport = async () => {
        if (!activeEvent) return;
        try {
            const csvData = await EventService.exportEventData(activeEvent.id);
            const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
            saveAs(blob, `فعالية_${activeEvent.name}_${new Date().toISOString().split('T')[0]}.csv`);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'خطأ غير معروف';
            console.error(err);
            alert("فشل التصدير: " + message);
        }
    };

    if (!canManageEvents && !userData?.capabilities?.includes('monitor_event') && !isAdmin) {
        return (
            <div className="glass-panel p-10 text-center">
                <h2 className="text-xl font-bold text-gray-700">غير مصرح لك</h2>
                <p className="text-gray-500 mt-2">ليس لديك صلاحية لعرض هذه الصفحة.</p>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Page Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <h1 className="page-title">لوحة الإدارة</h1>
                {(canExport || canManageEvents) && activeEvent && activeTab === 'events' && (
                    <button onClick={handleExport} className="btn-secondary">
                        <Download size={18} />
                        تصدير البيانات
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '4px',
                background: 'rgba(255,255,255,0.6)',
                backdropFilter: 'blur(10px)',
                border: '1.5px solid rgba(255,255,255,0.8)',
                borderRadius: '14px',
                padding: '6px',
                width: 'fit-content',
                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
            }}>
                <button
                    onClick={() => setActiveTab('events')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '10px 20px', borderRadius: '10px', border: 'none',
                        cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                        background: activeTab === 'events'
                            ? 'linear-gradient(135deg, #0891B2, #0E7490)'
                            : 'transparent',
                        color: activeTab === 'events' ? 'white' : '#64748B',
                        transition: 'all 0.25s ease',
                        boxShadow: activeTab === 'events' ? '0 4px 12px rgba(8,145,178,0.3)' : 'none',
                    }}
                >
                    <Activity size={16} />
                    التحكم بالفعالية
                </button>

                <button
                    onClick={() => setActiveTab('completed')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px',
                        padding: '10px 20px', borderRadius: '10px', border: 'none',
                        cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                        background: activeTab === 'completed'
                            ? 'linear-gradient(135deg, #22C55E, #16A34A)'
                            : 'transparent',
                        color: activeTab === 'completed' ? 'white' : '#64748B',
                        transition: 'all 0.25s ease',
                        boxShadow: activeTab === 'completed' ? '0 4px 12px rgba(34,197,94,0.3)' : 'none',
                    }}
                >
                    <CheckCircle2 size={16} />
                    الحالات المكتملة
                </button>

                {isAdmin && (
                    <button
                        onClick={() => setActiveTab('users')}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '8px',
                            padding: '10px 20px', borderRadius: '10px', border: 'none',
                            cursor: 'pointer', fontWeight: 700, fontSize: '14px',
                            background: activeTab === 'users'
                                ? 'linear-gradient(135deg, #0891B2, #0E7490)'
                                : 'transparent',
                            color: activeTab === 'users' ? 'white' : '#64748B',
                            transition: 'all 0.25s ease',
                            boxShadow: activeTab === 'users' ? '0 4px 12px rgba(8,145,178,0.3)' : 'none',
                        }}
                    >
                        <Users size={16} />
                        إدارة المستخدمين
                    </button>
                )}
            </div>

            {/* Users Tab */}
            {activeTab === 'users' && isAdmin && (
                <UserManagement />
            )}

            {/* Completed Cases Tab */}
            {activeTab === 'completed' && (
                <AdminBeneficiaryTable
                    items={completedCases}
                />
            )}

            {/* Events Tab */}
            {activeTab === 'events' && (
                <>
            <div className="glass-panel">
                <div className="section-header">
                    <div className="stage-badge-1">
                        <Activity size={18} />
                    </div>
                    <h2 className="section-title">التحكم بالفعالية</h2>
                </div>

                {activeEvent ? (
                    <div className="event-active flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-xs font-bold text-green-600 uppercase tracking-wider">فعالية نشطة</span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800">{activeEvent.name}</h3>
                            <p className="text-gray-500 font-medium mt-1">
                                {activeEvent.location || 'بدون موقع'} • {new Date(activeEvent.date).toLocaleDateString('ar-SA')}
                            </p>
                        </div>
                        {canManageEvents && (
                            <button onClick={handleCloseEvent} className="btn-danger">
                                <Square size={16} fill="currentColor" />
                                إغلاق الفعالية
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="event-inactive">
                        {canManageEvents ? (
                            <form onSubmit={handleCreateEvent} className="flex flex-col lg:flex-row gap-4 items-end">
                                <div className="flex-1 w-full">
                                    <label className="input-label">اسم الفعالية</label>
                                    <input
                                        type="text"
                                        required
                                        className="glass-input text-right px-4"
                                        placeholder="مثال: فحص المركز الصحي"
                                        value={eventName}
                                        onChange={e => setEventName(e.target.value)}
                                    />
                                </div>
                                <div className="flex-1 w-full">
                                    <label className="input-label">الموقع</label>
                                    <input
                                        type="text"
                                        className="glass-input text-right px-4"
                                        placeholder="مثال: الرياض"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={createLoading}
                                    className="btn-primary whitespace-nowrap w-full lg:w-auto"
                                >
                                    <Play size={16} fill="currentColor" />
                                    {createLoading ? 'جاري البدء...' : 'بدء الفعالية'}
                                </button>
                            </form>
                        ) : (
                            <div className="text-center py-6 text-gray-500">
                                <Activity size={32} className="mx-auto mb-3 text-gray-300" />
                                <p>لا توجد فعالية نشطة. ليس لديك صلاحية لبدء فعالية.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="stat-card">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                            <Users size={24} className="text-blue-500" />
                        </div>
                        <div className="stat-value stat-value-blue">{stats.registered}</div>
                        <div className="stat-label">مسجلين</div>
                    </div>
                    <div className="stat-card">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(232, 155, 155, 0.15)' }}>
                            <Droplet size={24} className="text-[#E89B9B]" />
                        </div>
                        <div className="stat-value stat-value-coral">{stats.rgtDone}</div>
                        <div className="stat-label">أنهوا فحص السكر</div>
                    </div>
                    <div className="stat-card">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(74, 222, 128, 0.15)' }}>
                            <Users size={24} className="text-green-500" />
                        </div>
                        <div className="stat-value stat-value-green">{stats.completed}</div>
                        <div className="stat-label">مكتمل</div>
                    </div>
                </div>
            </>
            )}
        </div>
    );
};
