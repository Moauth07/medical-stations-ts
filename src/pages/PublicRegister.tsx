import React, { useState, useEffect } from 'react';
import { EventService } from '../services/event.service';
import { BeneficiaryService } from '../services/beneficiary.service';
import type { MedicalEvent } from '../types';
import { User, Phone, MapPin, Calendar, Save, CheckCircle2, AlertCircle, IdCard, Building } from 'lucide-react';

export const PublicRegister: React.FC = () => {
    const [events, setEvents] = useState<MedicalEvent[]>([]);
    const [selectedEventId, setSelectedEventId] = useState<string>('');
    const [loading, setLoading] = useState(true);
    
    // Form fields
    const [fullName, setFullName] = useState('');
    const [nationalId, setNationalId] = useState('');
    const [age, setAge] = useState('');
    const [phone, setPhone] = useState('');
    const [city, setCity] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                // To fetch all active events for public registration
                const unsubscribe = EventService.subscribeToActiveEvents((data) => {
                    setEvents(data);
                    if (data.length > 0 && !selectedEventId) {
                        setSelectedEventId(data[0].id);
                    }
                    setLoading(false);
                });
                return unsubscribe;
            } catch (err) {
                console.error("Error fetching events:", err);
                setLoading(false);
            }
        };
        fetchEvents();
    }, [selectedEventId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!selectedEventId) {
            setError('يرجى اختيار الفعالية');
            return;
        }

        setSubmitting(true);
        try {
            await BeneficiaryService.selfRegister(
                selectedEventId,
                {
                    fullName: fullName.trim(),
                    nationalId: nationalId.trim(),
                    age: parseInt(age, 10),
                    phone: phone.trim(),
                    city: city.trim()
                }
            );
            
            setSuccess(true);
            setFullName('');
            setNationalId('');
            setAge('');
            setPhone('');
            setCity('');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'خطأ غير معروف';
            setError(message);
        }
        setSubmitting(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
                <div className="animate-pulse text-xl text-teal-600 font-bold">جاري التحميل...</div>
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
                <div className="glass-panel max-w-md w-full flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-6">
                        <AlertCircle size={32} className="text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">لا توجد فعاليات نشطة</h2>
                    <p className="text-gray-500">نعتذر، لا توجد فعاليات طبية متاحة للتسجيل حالياً.</p>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir="rtl">
                <div className="glass-panel max-w-md w-full flex flex-col items-center justify-center py-16 text-center animate-fade-in">
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                        <CheckCircle2 size={48} className="text-green-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">تم التسجيل المبدئي بنجاح!</h2>
                    <p className="text-gray-500 mb-6 px-4 leading-relaxed">
                        تم إرسال بياناتك للمراجعة. يرجى التوجه لمقر الفعالية وإبراز هويتك لتأكيد التسجيل واستلام رقم الانتظار.
                    </p>
                    <button 
                        onClick={() => setSuccess(false)}
                        className="btn-secondary px-8 py-2"
                    >
                        تسجيل مستفيد آخر
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
            <div className="max-w-2xl mx-auto">
                <div className="glass-panel shadow-xl">
                    {/* Header */}
                    <div className="text-center mb-8 pb-6 border-b border-gray-100">
                        <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4"
                             style={{ background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)', boxShadow: '0 8px 20px rgba(8, 145, 178, 0.3)' }}>
                            <Building size={32} className="text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">التسجيل في الفعالية الطبية</h2>
                        <p className="text-gray-500 mt-2 text-sm">أدخل بياناتك للتسجيل المبدئي في الفعالية</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-600 font-medium">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Event Selection */}
                        <div>
                            <label className="input-label">اختر الفعالية</label>
                            <select 
                                className="glass-input w-full text-right"
                                value={selectedEventId}
                                onChange={(e) => setSelectedEventId(e.target.value)}
                                required
                            >
                                {events.map(event => (
                                    <option key={event.id} value={event.id}>
                                        {event.name} {event.location ? `- ${event.location}` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Full Name */}
                        <div>
                            <label className="input-label">الاسم الكامل</label>
                            <div className="relative">
                                <User size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                <input
                                    type="text"
                                    required
                                    className="glass-input pr-14 text-right"
                                    placeholder="أدخل الاسم الكامل ثلاثي"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* National ID & City Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">رقم الهوية / الإقامة</label>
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
                            <div>
                                <label className="input-label">المدينة</label>
                                <div className="relative">
                                    <MapPin size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        required
                                        className="glass-input pr-14 text-right"
                                        placeholder="مدينة الإقامة"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                    />
                                </div>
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
                                        required
                                        className="glass-input pr-14 text-right"
                                        placeholder="05xxxxxxxx"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="flex justify-center pt-8">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn-primary w-full py-4 text-lg font-bold shadow-lg"
                                style={{ background: 'linear-gradient(135deg, #0891B2 0%, #0E7490 100%)' }}
                            >
                                {submitting ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        جاري الإرسال...
                                    </span>
                                ) : (
                                    <>
                                        <Save size={20} className="ml-2 inline" />
                                        إرسال طلب التسجيل
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
