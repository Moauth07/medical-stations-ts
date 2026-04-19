import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { HeartPulse, Lock, Mail, ChevronLeft, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await login(email, password);
            navigate('/');
        } catch (err: unknown) {
            setError('فشل تسجيل الدخول. يرجى التحقق من بيانات الاعتماد الخاصة بك.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-inner animate-fade-in">
                {/* Logo & Header */}
                <div className="login-header">
                    <div className="login-logo">
                        <HeartPulse size={48} color="white" />
                    </div>
                    <h1 className="login-brand-title">المحطات الطبية</h1>
                    <p className="login-brand-subtitle">نظام إدارة الرعاية الصحية المتكامل</p>
                </div>

                <div className="login-card">
                    <h2 className="login-title">تسجيل الدخول للنظام</h2>
                    <p className="login-subtitle">أدخل بيانات الاعتماد الخاصة بك</p>

                    {error && (
                        <div className="alert-error mb-6">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="input-label" htmlFor="email">البريد الإلكتروني</label>
                            <div className="relative">
                                <Mail
                                    size={20}
                                    style={{
                                        position: 'absolute',
                                        right: '16px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#0891B2',
                                        opacity: 0.6,
                                        pointerEvents: 'none'
                                    }}
                                />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="glass-input"
                                    style={{ paddingRight: '48px' }}
                                    placeholder="name@medical.com"
                                    required
                                    autoComplete="email"
                                    aria-label="البريد الإلكتروني"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="input-label" htmlFor="password">كلمة المرور</label>
                            <div className="relative">
                                <Lock
                                    size={20}
                                    style={{
                                        position: 'absolute',
                                        right: '16px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#0891B2',
                                        opacity: 0.6,
                                        pointerEvents: 'none'
                                    }}
                                />
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="glass-input"
                                    style={{ paddingRight: '48px' }}
                                    placeholder="••••••••"
                                    required
                                    autoComplete="current-password"
                                    aria-label="كلمة المرور"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full"
                            style={{ padding: '16px 32px', fontSize: '17px' }}
                            aria-busy={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner spinner-sm" />
                                    جاري التحقق...
                                </>
                            ) : (
                                <>
                                    دخول النظام
                                    <ChevronLeft size={20} />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="login-footer">
                    <p>
                        نظام مخصص للطاقم الطبي المصرح له فقط.
                        <br />
                        جميع العمليات مراقبة لضمان أمن البيانات.
                    </p>
                </div>
            </div>
        </div>
    );
};
