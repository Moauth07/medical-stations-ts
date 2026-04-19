import React, { useEffect, useState } from 'react';
import { useEvent } from '../../contexts/EventContext';
import { useAuth } from '../../contexts/AuthContext';
import { BeneficiaryService } from '../../services/beneficiary.service';
import type { Beneficiary } from '../../types';
import { Check, X, AlertCircle, RefreshCw, Phone, MapPin, Calendar, IdCard } from 'lucide-react';

export const StageTransfer: React.FC = () => {
    const { activeEvent } = useEvent();
    const { user, userData } = useAuth();
    const [queue, setQueue] = useState<Beneficiary[]>([]);
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        if (!activeEvent) return;
        const unsubscribe = BeneficiaryService.subscribeToQueue(
            activeEvent.id, 
            ['pending_transfer'], 
            (data) => {
                // For pending_transfer we sort by creation time (stage1At)
                const sorted = [...data].sort((a, b) => {
                    const timeA = a.stage1At?.toMillis() || 0;
                    const timeB = b.stage1At?.toMillis() || 0;
                    return timeA - timeB;
                });
                setQueue(sorted);
            }
        );
        return unsubscribe;
    }, [activeEvent]);

    const handleApprove = async (beneficiaryId: string) => {
        if (!activeEvent || !user) return;
        setProcessingId(beneficiaryId);
        try {
            await BeneficiaryService.approvePendingTransfer(
                activeEvent.id,
                beneficiaryId,
                user.uid,
                userData?.email
            );
            // Alert or toast could be added here
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'فشل الترحيل';
            alert(message);
        }
        setProcessingId(null);
    };

    const handleReject = async (beneficiaryId: string) => {
        if (!activeEvent || !confirm("هل أنت متأكد من رفض هذا التسجيل؟")) return;
        setProcessingId(beneficiaryId);
        try {
            await BeneficiaryService.rejectPendingTransfer(
                activeEvent.id,
                beneficiaryId
            );
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'فشل الرفض';
            alert(message);
        }
        setProcessingId(null);
    };

    if (!activeEvent) {
        return (
            <div className="glass-panel flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-6">
                    <AlertCircle size={32} className="text-gray-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-700 mb-2">لا توجد فعالية نشطة</h2>
                <p className="text-gray-500">يرجى انتظار المسؤول لبدء فعالية.</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#7C3AED] flex items-center justify-center text-white text-xl shadow-lg">
                        <RefreshCw size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">ترحيل البيانات</h2>
                        <p className="text-gray-500 text-sm">مراجعة طلبات التسجيل عن بُعد وترحيلها</p>
                    </div>
                </div>
                <div className="glass-panel py-2 px-4 flex items-center gap-2">
                    <span className="text-sm text-gray-500 font-bold">بانتظار الترحيل:</span>
                    <span className="text-lg font-bold text-[#8B5CF6]">{queue.length}</span>
                </div>
            </div>

            {queue.length === 0 ? (
                <div className="glass-panel py-16 text-center">
                    <CheckCircle2 size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500">لا توجد طلبات معلقة</h3>
                    <p className="text-gray-400 mt-2">جميع التسجيلات تم ترحيلها بنجاح</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {queue.map((item) => (
                        <div key={item.id} className="glass-panel relative overflow-hidden transition-all hover:shadow-lg">
                            {processingId === item.id && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center">
                                    <div className="spinner"></div>
                                </div>
                            )}
                            
                            <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-100">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">{item.fullName}</h3>
                                    <div className="flex items-center flex-wrap text-sm text-gray-500 gap-2 mt-1">
                                        <span className="flex items-center gap-1"><IdCard size={14} /> {item.nationalId}</span>
                                        <span className="text-gray-300">•</span>
                                        <span className="flex items-center gap-1"><Calendar size={14} /> {item.age} سنة</span>
                                        <span className="text-gray-300">•</span>
                                        <span className="flex items-center gap-1"><Phone size={14} /> {item.phone}</span>
                                        <span className="text-gray-300">•</span>
                                        <span className="flex items-center gap-1"><MapPin size={14} /> {item.city || 'غير محدد'}</span>
                                    </div>
                                    <div className="text-xs text-gray-400 mt-2">
                                        تاريخ التسجيل: {new Date(item.stage1At?.toMillis() || 0).toLocaleString('ar-SA')}
                                    </div>
                                </div>
                                <div className="status-badge status-teal">
                                    جديد
                                </div>
                            </div>
                            
                            <div className="flex gap-3 mt-6">
                                <button 
                                    onClick={() => handleApprove(item.id)}
                                    disabled={processingId !== null}
                                    className="btn-success flex-1"
                                >
                                    <Check size={20} />
                                    ترحيل الى السكر العشوائي
                                </button>
                                <button 
                                    onClick={() => handleReject(item.id)}
                                    disabled={processingId !== null}
                                    className="btn-secondary"
                                    title="رفض وحذف"
                                >
                                    <X size={20} className="text-red-500" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// Simple icon for empty state
const CheckCircle2 = ({ size, className }: { size: number, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);
