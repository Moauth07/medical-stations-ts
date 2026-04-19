import React, { useState, useEffect } from 'react';
import { useEvent } from '../../contexts/EventContext';
import { useAuth } from '../../contexts/AuthContext';
import { BeneficiaryService } from '../../services/beneficiary.service';
import { User, Phone, MapPin, Calendar, Save, CheckCircle2, AlertCircle, IdCard } from 'lucide-react';

export const Stage1Registration: React.FC = () => {
    const { activeEvent } = useEvent();
    const { user, userData } = useAuth();

    const [fullName, setFullName] = useState('');
    const [nationalId, setNationalId] = useState('');
    const [age, setAge] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState<{ name: string; number: number } | null>(null);

    // Reset success after showing
    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeEvent || !user) return;

        setLoading(true);
        try {
            const result = await BeneficiaryService.registerBeneficiary(
                activeEvent.id,
                {
                    fullName: fullName.trim(),
                    nationalId: nationalId.trim(),
                    age: parseInt(age, 10),
                    phone: phone.trim(),
                    uid: user.uid,
                    displayName: userData?.email
                }
            );
            // Service returns ID and Waiting Number
            setSuccess({ name: fullName, number: result.waitingNumber });
            setFullName('');
            setNationalId('');
            setAge('');
            setPhone('');
            setAddress('');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'خطأ غير معروف';
            alert(message);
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

    if (success) {
        return (
            <div className="glass-panel flex flex-col items-center justify-center py-16 text-center animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                    <CheckCircle2 size={48} className="text-green-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">تم التسجيل بنجاح!</h2>
                <p className="text-gray-500 mb-4">{success.name}</p>
                <div className="text-6xl font-extrabold text-gray-800 mb-2">{success.number}</div>
                <p className="text-sm text-gray-400">رقم الانتظار</p>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="glass-panel">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100">
                    <div className="stage-badge-1">١</div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">تسجيل مستفيد جديد</h2>
                        <p className="text-gray-500 text-sm">أدخل بيانات المستفيد للتسجيل في الفعالية</p>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Full Name */}
                    <div>
                        <label className="input-label">الاسم الكامل</label>
                        <div className="relative">
                            <User size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input
                                type="text"
                                required
                                className="glass-input pr-14 text-right"
                                placeholder="أدخل الاسم الكامل"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* National ID */}
                    <div>
                        <label className="input-label">رقم الهوية</label>
                        <div className="relative">
                            <IdCard size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input
                                type="text"
                                required
                                className="glass-input pr-14 text-right"
                                placeholder="أدخل رقم الهوية"
                                value={nationalId}
                                onChange={(e) => setNationalId(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Age & Phone Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">العمر</label>
                            <div className="relative">
                                <Calendar size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max="120"
                                    className="glass-input pr-14 text-right"
                                    placeholder="العمر"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="input-label">رقم الجوال</label>
                            <div className="relative">
                                <Phone size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <input
                                    type="tel"
                                    className="glass-input pr-14 text-right"
                                    placeholder="05xxxxxxxx"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div>
                        <label className="input-label">العنوان</label>
                        <div className="relative">
                            <MapPin size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            <input
                                type="text"
                                className="glass-input pr-14 text-right"
                                placeholder="العنوان (اختياري)"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Submit */}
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
                                    جاري التسجيل...
                                </span>
                            ) : (
                                <>
                                    <Save size={18} />
                                    تسجيل المستفيد
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
