import React, { useEffect, useState } from 'react';
import { useEvent } from '../../contexts/EventContext';
import { useAuth } from '../../contexts/AuthContext';
import { BeneficiaryService } from '../../services/beneficiary.service';
import type { Beneficiary } from '../../types';
import { QueueTable } from '../QueueTable';
import { ArrowRight, Save, Droplet, AlertCircle } from 'lucide-react';

export const Stage2RGT: React.FC = () => {
    const { activeEvent } = useEvent();
    const { user, userData } = useAuth();
    const [queue, setQueue] = useState<Beneficiary[]>([]);
    const [selected, setSelected] = useState<Beneficiary | null>(null);
    const [rgt, setRgt] = useState<string>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!activeEvent) return;
        const unsubscribe = BeneficiaryService.subscribeToQueue(activeEvent.id, ['registered'], (data) => {
            setQueue(data);
        });
        return unsubscribe;
    }, [activeEvent]);

    const handleSelect = async (item: Beneficiary) => {
        if (!activeEvent || !user) return;
        try {
            setSelected(item);
            await BeneficiaryService.claimBeneficiary(
                activeEvent.id,
                item.id,
                2,
                user.uid,
                userData?.email
            );
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'فشل الحجز';
            alert(message);
            setSelected(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeEvent || !selected || !user) return;

        const val = parseFloat(rgt);
        if (isNaN(val) || val < 10 || val > 800) {
            alert("يرجى إدخال قيمة صحيحة (10-800)");
            return;
        }

        setLoading(true);
        try {
            await BeneficiaryService.submitRGT(
                activeEvent.id,
                selected.id,
                val,
                user.uid,
                userData?.email
            );
            setSelected(null);
            setRgt('');
        } catch (err) {
            console.error(err);
            alert("فشل الحفظ");
        }
        setLoading(false);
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

    if (selected) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="glass-panel">
                    {/* Back Button */}
                    <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '24px' }}>
                        <button
                            onClick={() => setSelected(null)}
                            className="btn-secondary"
                            style={{ gap: '8px', fontSize: '14px', padding: '10px 20px' }}
                        >
                            <ArrowRight size={16} />
                            العودة للقائمة
                        </button>
                    </div>

                    {/* Beneficiary Header */}
                    <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-100">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#83A2DB] to-[#A0C4FF] flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                {selected.fullName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{selected.fullName}</h2>
                                <div className="text-gray-500 font-medium">#{selected.waitingNumber} • {selected.age} سنة • {selected.nationalId}</div>
                            </div>
                        </div>
                        <div className="stage-badge-2 w-14 h-14 text-lg">٢</div>
                    </div>

                    {/* RGT Input Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="input-label flex items-center gap-2">
                                <Droplet size={14} />
                                فحص السكر العشوائي (ملغ/ديسيلتر)
                            </label>
                            <input
                                type="number"
                                autoFocus
                                className="glass-input text-4xl font-bold text-center py-6 tracking-tight"
                                value={rgt}
                                onChange={(e) => setRgt(e.target.value)}
                                placeholder="000"
                                min="10"
                                max="800"
                            />
                            <p className="text-xs text-gray-400 text-center mt-2">أدخل قيمة بين 10-800 ملغ/ديسيلتر</p>
                        </div>

                        <div className="flex justify-center pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full max-w-[280px] py-3.5 text-base"
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        جاري الحفظ...
                                    </span>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        حفظ النتيجة والمتابعة
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Stage Header */}
            <div className="flex items-center gap-4 mb-6">
                <div className="stage-badge-2">٢</div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">فحص السكر العشوائي</h2>
                    <p className="text-gray-500 text-sm">اختر مستفيداً لتسجيل نتيجة فحص السكر</p>
                </div>
            </div>

            <QueueTable
                title="بانتظار فحص السكر"
                items={queue}
                onSelect={handleSelect}
            />
        </div>
    );
};
