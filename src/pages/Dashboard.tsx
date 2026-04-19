import React, { useEffect, useState } from 'react';
import { useEvent } from '../contexts/EventContext';
import { BeneficiaryService } from '../services/beneficiary.service';
import { Droplet, TrendingUp, ChevronRight, CheckCircle2, ClipboardList, HeartPulse } from 'lucide-react';
import type { Beneficiary } from '../types';

export const Dashboard: React.FC = () => {
    const { activeEvent } = useEvent();
    const [stats, setStats] = useState({
        registered: 0,
        rgtQueue: 0,
        completed: 0
    });

    useEffect(() => {
        if (!activeEvent) return;

        const unsubscribe = BeneficiaryService.subscribeToQueue(
            activeEvent.id,
            ['registered', 'doctor_done'],
            (items: Beneficiary[]) => {
                const newStats = {
                    registered: items.filter(b => b.status === 'registered').length,
                    rgtQueue: 0,
                    completed: items.filter(b => b.status === 'doctor_done').length,
                };
                setStats(newStats);
            }
        );

        return () => {
            unsubscribe();
        };
    }, [activeEvent]);

    if (!activeEvent) {
        return (
            <div className="glass-panel flex flex-col items-center justify-center py-20 text-center animate-fade-in">
                <div className="w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ background: 'linear-gradient(135deg, #E0F7FA 0%, #B2EBF2 100%)' }}>
                    <HeartPulse size={48} style={{ color: '#0891B2' }} />
                </div>
                <h2 className="text-2xl font-bold mb-3" style={{ color: '#134E4A' }}>لا توجد فعالية نشطة</h2>
                <p className="max-w-md mx-auto leading-relaxed" style={{ color: '#164E63', opacity: 0.7 }}>
                    يرجى البدء بتفعيل فعالية جديدة من لوحة الإدارة للتمكن من إدارة فحص المستفيدين.
                </p>
            </div>
        );
    }

    const totalProcessed = stats.registered + stats.completed;

    return (
        <div className="space-y-8 animate-fade-in" dir="rtl">
            {/* Stage Progress Visualization */}
            <div className="glass-panel-compact">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold" style={{ color: '#134E4A' }}>مسار الفحص الطبي</h3>
                    <span className="text-sm font-semibold" style={{ color: '#0891B2' }}>{totalProcessed} مستفيد</span>
                </div>
                <div className="relative flex items-center justify-between px-4">
                    {/* Progress Line */}
                    <div className="absolute top-5 right-12 left-12 h-1 rounded-full" style={{ background: 'rgba(8, 145, 178, 0.15)' }}>
                        <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                                width: `${totalProcessed > 0 ? (stats.completed / totalProcessed) * 100 : 0}%`,
                                background: 'linear-gradient(90deg, #0891B2, #22C55E)'
                            }}
                        />
                    </div>
                    {/* Stage 1 */}
                    <div className="flex flex-col items-center z-10">
                        <div className="stage-badge-1 mb-2">
                            <ClipboardList size={18} />
                        </div>
                        <span className="text-xs font-bold" style={{ color: '#134E4A' }}>التسجيل</span>
                        <span className="text-lg font-bold" style={{ color: '#0891B2' }}>{stats.registered}</span>
                    </div>
                    {/* Stage 2: Done */}
                    <div className="flex flex-col items-center z-10">
                        <div className="stage-badge-2 mb-2">
                            <Droplet size={18} />
                        </div>
                        <span className="text-xs font-bold" style={{ color: '#134E4A' }}>مكتمل</span>
                        <span className="text-lg font-bold" style={{ color: '#22C55E' }}>{stats.completed}</span>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="stat-card" style={{ borderRight: '4px solid #0891B2' }}>
                    <div className="flex justify-between items-start w-full">
                        <div>
                            <span className="stat-label">بانتظار فحص السكر</span>
                            <span className="stat-value" style={{ color: '#0891B2' }}>{stats.registered}</span>
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: 'rgba(8, 145, 178, 0.1)' }}>
                            <ClipboardList size={24} style={{ color: '#0891B2' }} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs font-bold" style={{ color: '#164E63', opacity: 0.6 }}>
                        <span>المرحلة الأولى</span>
                        <ChevronRight size={12} className="mx-1" />
                        <span>التسجيل</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderRight: '4px solid #22C55E' }}>
                    <div className="flex justify-between items-start w-full">
                        <div>
                            <span className="stat-label">إجمالي المكتمل</span>
                            <span className="stat-value" style={{ color: '#22C55E' }}>{stats.completed}</span>
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: 'rgba(34, 197, 94, 0.1)' }}>
                            <CheckCircle2 size={24} style={{ color: '#22C55E' }} />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs font-bold" style={{ color: '#164E63', opacity: 0.6 }}>
                        <span>المرحلة النهائية</span>
                        <ChevronRight size={12} className="mx-1" />
                        <span>مكتمل</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Event Details Card */}
                <div className="lg:col-span-2 glass-panel">
                    <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: '1px solid rgba(8, 145, 178, 0.1)' }}>
                        <div className="flex items-center gap-4">
                            <div
                                className="p-4 text-white rounded-2xl"
                                style={{
                                    background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)',
                                    boxShadow: '0 8px 24px rgba(8, 145, 178, 0.3)'
                                }}
                            >
                                <HeartPulse size={28} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-1" style={{ color: '#134E4A' }}>{activeEvent.name}</h3>
                                <p className="text-sm" style={{ color: '#164E63', opacity: 0.7 }}>{activeEvent.location || 'موقع غير محدد'}</p>
                            </div>
                        </div>
                        <div className="status-badge status-green flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#22C55E' }}></span>
                            نشط الآن
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #F0FDFA 0%, #ECFEFF 100%)', border: '1px solid rgba(8, 145, 178, 0.1)' }}>
                            <p className="text-xs font-bold uppercase mb-2" style={{ color: '#164E63', opacity: 0.6 }}>إجمالي المستفيدين</p>
                            <p className="text-3xl font-bold" style={{ color: '#134E4A' }}>{totalProcessed}</p>
                        </div>
                        <div className="p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #F0FDFA 0%, #ECFEFF 100%)', border: '1px solid rgba(8, 145, 178, 0.1)' }}>
                            <p className="text-xs font-bold uppercase mb-2" style={{ color: '#164E63', opacity: 0.6 }}>تاريخ الفعالية</p>
                            <p className="text-xl font-bold" style={{ color: '#134E4A' }}>
                                {new Date(activeEvent.date).toLocaleDateString('ar-SA')}
                            </p>
                        </div>
                        <div className="p-5 rounded-xl" style={{ background: 'linear-gradient(135deg, #DCFCE7 0%, #D1FAE5 100%)', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                            <p className="text-xs font-bold uppercase mb-2" style={{ color: '#164E63', opacity: 0.6 }}>نسبة الإنجاز</p>
                            <div className="flex items-center gap-2">
                                <p className="text-3xl font-bold" style={{ color: '#22C55E' }}>
                                    {totalProcessed > 0 ? Math.round((stats.completed / totalProcessed) * 100) : 0}%
                                </p>
                                <TrendingUp size={20} style={{ color: '#22C55E' }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Progress Card */}
                <div className="glass-panel">
                    <h4 className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: '#164E63', opacity: 0.7 }}>توزيع الحالات</h4>
                    <div className="space-y-5">
                        {[
                            { label: 'بانتظار الفحص', count: stats.registered, color: '#0891B2' },
                            { label: 'حالات مكتملة', count: stats.completed, color: '#22C55E' },
                        ].map((item, idx) => (
                            <div key={idx}>
                                <div className="flex justify-between text-sm font-bold mb-2">
                                    <span style={{ color: '#134E4A' }}>{item.label}</span>
                                    <span style={{ color: item.color }}>{item.count}</span>
                                </div>
                                <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(8, 145, 178, 0.1)' }}>
                                    <div
                                        className="h-full rounded-full transition-all duration-1000 ease-out"
                                        style={{
                                            width: `${totalProcessed > 0 ? (item.count / totalProcessed) * 100 : 0}%`,
                                            backgroundColor: item.color
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
