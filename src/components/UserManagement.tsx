import React, { useState, useEffect } from 'react';
import {
    UserService,
    ALL_CAPABILITIES,
    ALL_STAGES,
    type ManagedUser,
} from '../services/user.service';
import {
    UserPlus, Shield, Trash2, ChevronDown,
    ChevronUp, Eye, EyeOff, Loader, Check, X, RefreshCw, Mail
} from 'lucide-react';

/* ─── helpers ─────────────────────────────────────── */
const capLabel = (key: string) =>
    ALL_CAPABILITIES.find(c => c.key === key)?.label ?? key;

/* ─── Sub-component: User Row ─────────────────────── */
interface UserRowProps {
    user: ManagedUser;
    onSave: (uid: string, stages: number[], caps: string[]) => Promise<void>;
    onToggleDisable: (uid: string, disabled: boolean) => Promise<void>;
    onDelete: (uid: string) => void;
}

const UserRow: React.FC<UserRowProps> = ({ user, onSave, onToggleDisable, onDelete }) => {
    const [open, setOpen] = useState(false);
    const [stages, setStages] = useState<number[]>(user.allowedStages ?? []);
    const [caps, setCaps] = useState<string[]>(user.capabilities ?? []);
    const [saving, setSaving] = useState(false);
    const [toggling, setToggling] = useState(false);
    const [dirty, setDirty] = useState(false);

    // No useEffect needed — initial state is derived from props.
    // Parent passes updated user object and React re-renders with fresh derived state.
    // The key={user.uid} on this component in the parent forces remount on user identity change.

    const toggleStage = (id: number) => {
        setStages(prev =>
            prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
        );
        setDirty(true);
    };
    const toggleCap = (key: string) => {
        setCaps(prev =>
            prev.includes(key) ? prev.filter(c => c !== key) : [...prev, key]
        );
        setDirty(true);
    };

    const handleSave = async () => {
        setSaving(true);
        await onSave(user.uid, stages, caps);
        setDirty(false);
        setSaving(false);
        setOpen(false);
    };

    const handleToggle = async () => {
        setToggling(true);
        await onToggleDisable(user.uid, !user.disabled);
        setToggling(false);
    };

    const isAdmin = caps.includes('admin');

    return (
        <div
            style={{
                background: user.disabled
                    ? 'rgba(239,68,68,0.04)'
                    : 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.75) 100%)',
                border: `1.5px solid ${user.disabled ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.9)'}`,
                borderRadius: '16px',
                overflow: 'hidden',
                transition: 'all 0.25s ease',
                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
            }}
        >
            {/* Row Header */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                }}
                onClick={() => setOpen(v => !v)}
            >
                {/* Avatar */}
                <div style={{
                    width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
                    background: user.disabled
                        ? 'linear-gradient(135deg, #94A3B8, #64748B)'
                        : isAdmin
                            ? 'linear-gradient(135deg, #0891B2, #0E7490)'
                            : 'linear-gradient(135deg, #83A2DB, #A0C4FF)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '15px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                }}>
                    {user.email.charAt(0).toUpperCase()}
                </div>

                {/* Email + caps */}
                <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                    <div style={{
                        fontWeight: 700, fontSize: '13px', color: '#134E4A',
                        marginBottom: '4px',
                        textDecoration: user.disabled ? 'line-through' : 'none',
                        opacity: user.disabled ? 0.6 : 1,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                        {user.email}
                    </div>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        {caps.slice(0, 2).map(c => (
                            <span key={c} style={{
                                padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 600,
                                background: c === 'admin' ? 'rgba(8,145,178,0.12)' : 'rgba(100,116,139,0.08)',
                                color: c === 'admin' ? '#0E7490' : '#475569',
                                whiteSpace: 'nowrap',
                            }}>
                                {capLabel(c)}
                            </span>
                        ))}
                        {caps.length > 2 && (
                            <span style={{
                                padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 600,
                                background: 'rgba(100,116,139,0.08)', color: '#64748B',
                            }}>
                                +{caps.length - 2}
                            </span>
                        )}
                        {caps.length === 0 && (
                            <span style={{ color: '#94A3B8', fontSize: '11px' }}>لا توجد صلاحيات</span>
                        )}
                    </div>
                </div>

                {/* Stage chips */}
                <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
                    {ALL_STAGES.map(s => (
                        <div key={s.id} style={{
                            width: '20px', height: '20px', borderRadius: '5px', fontSize: '10px',
                            fontWeight: 700,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: stages.includes(s.id) || stages.length === 0
                                ? s.color : 'rgba(0,0,0,0.05)',
                            color: stages.includes(s.id) || stages.length === 0 ? 'white' : '#94A3B8',
                        }}>
                            {s.id}
                        </div>
                    ))}
                </div>

                {/* Status badge */}
                <div style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: 700,
                    background: user.disabled ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                    color: user.disabled ? '#DC2626' : '#16A34A', flexShrink: 0,
                }}>
                    {user.disabled ? 'معطل' : 'نشط'}
                </div>

                {/* Expand chevron */}
                <div style={{ color: '#94A3B8', flexShrink: 0 }}>
                    {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </div>
            </div>

            {/* Expanded Editor */}
            {open && (
                <div style={{
                    borderTop: '1px solid rgba(8,145,178,0.08)',
                    padding: '20px',
                    background: 'rgba(240,253,250,0.5)',
                }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                        {/* Capabilities */}
                        <div>
                            <div style={{
                                fontSize: '11px', fontWeight: 700, color: '#0891B2',
                                textTransform: 'uppercase', letterSpacing: '0.06em',
                                marginBottom: '12px',
                            }}>
                                الصلاحيات
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {ALL_CAPABILITIES.map(cap => {
                                    const active = caps.includes(cap.key);
                                    return (
                                        <button
                                            key={cap.key}
                                            onClick={() => toggleCap(cap.key)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                padding: '10px 14px', borderRadius: '10px',
                                                cursor: 'pointer', textAlign: 'right', direction: 'rtl',
                                                background: active
                                                    ? 'linear-gradient(135deg, rgba(8,145,178,0.12), rgba(8,145,178,0.06))'
                                                    : 'rgba(255,255,255,0.6)',
                                                border: `1.5px solid ${active ? 'rgba(8,145,178,0.25)' : 'rgba(0,0,0,0.06)'}`,
                                                transition: 'all 0.2s', width: '100%',
                                            }}
                                        >
                                            <div style={{
                                                width: '20px', height: '20px', borderRadius: '6px', flexShrink: 0,
                                                background: active ? '#0891B2' : 'rgba(0,0,0,0.08)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            }}>
                                                {active && <Check size={12} color="white" strokeWidth={3} />}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '13px', color: active ? '#0E7490' : '#374151' }}>
                                                    {cap.label}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#64748B' }}>
                                                    {cap.description}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Stages */}
                        <div>
                            <div style={{
                                fontSize: '11px', fontWeight: 700, color: '#0891B2',
                                textTransform: 'uppercase', letterSpacing: '0.06em',
                                marginBottom: '12px',
                            }}>
                                المراحل المسموحة
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                                {ALL_STAGES.map(s => {
                                    const active = stages.includes(s.id);
                                    return (
                                        <button
                                            key={s.id}
                                            onClick={() => toggleStage(s.id)}
                                            style={{
                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                padding: '10px 14px', borderRadius: '10px',
                                                cursor: 'pointer', textAlign: 'right', direction: 'rtl',
                                                background: active
                                                    ? `linear-gradient(135deg, ${s.color}18, ${s.color}0A)`
                                                    : 'rgba(255,255,255,0.6)',
                                                border: `1.5px solid ${active ? s.color + '40' : 'rgba(0,0,0,0.06)'}`,
                                                transition: 'all 0.2s', width: '100%',
                                            }}
                                        >
                                            <div style={{
                                                width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                                                background: active ? s.color : 'rgba(0,0,0,0.08)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: 700, fontSize: '13px', color: 'white',
                                            }}>
                                                {active ? s.id : <X size={12} />}
                                            </div>
                                            <div style={{ fontWeight: 600, fontSize: '13px', color: active ? '#134E4A' : '#64748B' }}>
                                                المرحلة {s.id}: {s.label}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            <p style={{ fontSize: '11px', color: '#94A3B8', margin: 0 }}>
                                💡 عدم اختيار أي مرحلة = صلاحية لجميع المراحل
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(8,145,178,0.08)',
                        flexWrap: 'wrap', gap: '10px',
                    }}>
                        {/* Danger actions */}
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={handleToggle}
                                disabled={toggling}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 16px', borderRadius: '10px', border: 'none',
                                    cursor: 'pointer', fontWeight: 600, fontSize: '13px',
                                    background: user.disabled ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.08)',
                                    color: user.disabled ? '#16A34A' : '#DC2626',
                                    transition: 'all 0.2s', opacity: toggling ? 0.7 : 1,
                                }}
                            >
                                {toggling ? (
                                    <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
                                ) : user.disabled ? (
                                    <Eye size={14} />
                                ) : (
                                    <EyeOff size={14} />
                                )}
                                {user.disabled ? 'تفعيل الحساب' : 'تعطيل الحساب'}
                            </button>

                            <button
                                onClick={() => onDelete(user.uid)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '6px',
                                    padding: '8px 16px', borderRadius: '10px', border: 'none',
                                    cursor: 'pointer', fontWeight: 600, fontSize: '13px',
                                    background: 'rgba(239,68,68,0.08)',
                                    color: '#DC2626', transition: 'all 0.2s',
                                }}
                            >
                                <Trash2 size={14} />
                                حذف
                            </button>
                        </div>

                        {/* Save */}
                        <button
                            onClick={handleSave}
                            disabled={!dirty || saving}
                            className="btn-primary"
                            style={{
                                opacity: !dirty ? 0.4 : 1,
                                padding: '10px 24px',
                                transition: 'all 0.2s',
                            }}
                        >
                            {saving ? (
                                <Loader size={15} style={{ animation: 'spin 1s linear infinite' }} />
                            ) : (
                                <Check size={15} />
                            )}
                            حفظ الصلاحيات
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

/* ─── Main Component ──────────────────────────────── */
export const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [search, setSearch] = useState('');

    // Add user form state
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newStages, setNewStages] = useState<number[]>([]);
    const [newCaps, setNewCaps] = useState<string[]>([]);
    const [adding, setAdding] = useState(false);
    const [addError, setAddError] = useState('');
    const [addSuccess, setAddSuccess] = useState('');

    useEffect(() => {
        const unsub = UserService.subscribeToUsers((u) => {
            setUsers(u);
            setLoading(false);
        });
        return unsub;
    }, []);

    const filtered = users.filter(u =>
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    const handleSavePermissions = async (uid: string, stages: number[], caps: string[]) => {
        await UserService.updateUserPermissions(uid, stages, caps);
    };

    const handleToggleDisabled = async (uid: string, disabled: boolean) => {
        await UserService.setUserDisabled(uid, disabled);
    };

    const handleDelete = async (uid: string) => {
        if (!confirm('هل أنت متأكد من حذف هذا المستخدم من النظام؟\nلن يتمكن من الدخول بعد الحذف.')) return;
        await UserService.deleteUserData(uid);
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setAddError('');
        setAddSuccess('');
        if (!newEmail || !newPassword) return;
        if (newPassword.length < 6) {
            setAddError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
            return;
        }
        setAdding(true);
        try {
            await UserService.createUser(newEmail, newPassword, newStages, newCaps);
            setAddSuccess(`تم إنشاء حساب ${newEmail} بنجاح. تم إرسال بريد تعيين كلمة المرور.`);
            setNewEmail('');
            setNewPassword('');
            setNewStages([]);
            setNewCaps([]);
            setTimeout(() => {
                setShowAdd(false);
                setAddSuccess('');
            }, 3000);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'فشل إنشاء المستخدم';
            if (msg.includes('email-already-in-use')) {
                setAddError('البريد الإلكتروني مسجل مسبقاً');
            } else if (msg.includes('invalid-email')) {
                setAddError('البريد الإلكتروني غير صحيح');
            } else {
                setAddError(msg);
            }
        }
        setAdding(false);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px'
            }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#134E4A' }}>إدارة المستخدمين</h2>
                    <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#64748B' }}>
                        {users.length} مستخدم • {users.filter(u => !u.disabled).length} نشط
                    </p>
                </div>
                <button
                    onClick={() => { setShowAdd(v => !v); setAddError(''); setAddSuccess(''); }}
                    className="btn-primary"
                    style={{ padding: '10px 20px' }}
                >
                    {showAdd ? <X size={16} /> : <UserPlus size={16} />}
                    {showAdd ? 'إلغاء' : 'إضافة مستخدم'}
                </button>
            </div>

            {/* Add User Form */}
            {showAdd && (
                <div style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.92), rgba(255,255,255,0.78))',
                    backdropFilter: 'blur(20px)',
                    border: '1.5px solid rgba(8,145,178,0.2)',
                    borderRadius: '20px',
                    padding: '24px',
                    boxShadow: '0 8px 32px rgba(8,145,178,0.08)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '10px',
                            background: 'linear-gradient(135deg, #0891B2, #0E7490)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <UserPlus size={18} color="white" />
                        </div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#134E4A' }}>
                            إضافة مستخدم جديد
                        </h3>
                    </div>

                    <form onSubmit={handleAddUser} dir="rtl">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label className="input-label">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    required
                                    className="glass-input"
                                    placeholder="name@example.com"
                                    value={newEmail}
                                    onChange={e => setNewEmail(e.target.value)}
                                    style={{ textAlign: 'left', direction: 'ltr' }}
                                />
                            </div>
                            <div>
                                <label className="input-label">كلمة المرور المبدئية</label>
                                <input
                                    type="password"
                                    required
                                    className="glass-input"
                                    placeholder="6 أحرف على الأقل"
                                    value={newPassword}
                                    onChange={e => setNewPassword(e.target.value)}
                                    style={{ textAlign: 'left', direction: 'ltr' }}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            {/* Capabilities selection */}
                            <div>
                                <label className="input-label">الصلاحيات</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    {ALL_CAPABILITIES.map(cap => {
                                        const active = newCaps.includes(cap.key);
                                        return (
                                            <button
                                                key={cap.key}
                                                type="button"
                                                onClick={() => setNewCaps(prev =>
                                                    prev.includes(cap.key) ? prev.filter(c => c !== cap.key) : [...prev, cap.key]
                                                )}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '8px',
                                                    padding: '8px 12px', borderRadius: '10px',
                                                    cursor: 'pointer', textAlign: 'right', direction: 'rtl',
                                                    background: active ? 'rgba(8,145,178,0.1)' : 'rgba(255,255,255,0.6)',
                                                    border: `1.5px solid ${active ? 'rgba(8,145,178,0.3)' : 'rgba(0,0,0,0.06)'}`,
                                                    transition: 'all 0.2s', width: '100%',
                                                }}
                                            >
                                                <div style={{
                                                    width: '18px', height: '18px', borderRadius: '5px',
                                                    background: active ? '#0891B2' : 'rgba(0,0,0,0.08)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                                                }}>
                                                    {active && <Check size={11} color="white" strokeWidth={3} />}
                                                </div>
                                                <span style={{ fontWeight: 600, fontSize: '12px', color: active ? '#0E7490' : '#374151' }}>
                                                    {cap.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Stages selection */}
                            <div>
                                <label className="input-label">المراحل</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    {ALL_STAGES.map(s => {
                                        const active = newStages.includes(s.id);
                                        return (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => setNewStages(prev =>
                                                    prev.includes(s.id) ? prev.filter(x => x !== s.id) : [...prev, s.id]
                                                )}
                                                style={{
                                                    display: 'flex', alignItems: 'center', gap: '8px',
                                                    padding: '8px 12px', borderRadius: '10px',
                                                    cursor: 'pointer', textAlign: 'right', direction: 'rtl',
                                                    background: active ? `${s.color}15` : 'rgba(255,255,255,0.6)',
                                                    border: `1.5px solid ${active ? s.color + '40' : 'rgba(0,0,0,0.06)'}`,
                                                    transition: 'all 0.2s', width: '100%',
                                                }}
                                            >
                                                <div style={{
                                                    width: '22px', height: '22px', borderRadius: '6px',
                                                    background: active ? s.color : 'rgba(0,0,0,0.08)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 700, fontSize: '11px', color: 'white', flexShrink: 0,
                                                }}>
                                                    {s.id}
                                                </div>
                                                <span style={{ fontWeight: 600, fontSize: '12px', color: active ? '#134E4A' : '#64748B' }}>
                                                    {s.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <p style={{ fontSize: '11px', color: '#94A3B8', marginTop: '8px' }}>
                                    لا شيء = كل المراحل
                                </p>
                            </div>
                        </div>

                        {/* Feedback */}
                        {addError && (
                            <div style={{
                                padding: '10px 14px', borderRadius: '10px', marginBottom: '12px',
                                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                                color: '#DC2626', fontSize: '13px', fontWeight: 600,
                                display: 'flex', alignItems: 'center', gap: '8px',
                            }}>
                                <X size={14} /> {addError}
                            </div>
                        )}
                        {addSuccess && (
                            <div style={{
                                padding: '10px 14px', borderRadius: '10px', marginBottom: '12px',
                                background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
                                color: '#16A34A', fontSize: '13px', fontWeight: 600,
                                display: 'flex', alignItems: 'center', gap: '8px',
                            }}>
                                <Check size={14} /> {addSuccess}
                            </div>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setShowAdd(false)}
                            >
                                إلغاء
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={adding}
                                style={{ padding: '10px 28px' }}
                            >
                                {adding ? (
                                    <Loader size={15} style={{ animation: 'spin 1s linear infinite' }} />
                                ) : (
                                    <Mail size={15} />
                                )}
                                {adding ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Search */}
            <div style={{ position: 'relative' }}>
                <input
                    type="text"
                    className="glass-input"
                    placeholder="بحث بالبريد الإلكتروني..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ paddingRight: '16px', textAlign: 'right', direction: 'rtl' }}
                />
            </div>

            {/* Users List */}
            {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                    <RefreshCw size={28} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                    <p style={{ margin: 0 }}>جاري تحميل المستخدمين...</p>
                </div>
            ) : filtered.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                    <Shield size={32} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>
                        {search ? 'لا نتائج مطابقة' : 'لا يوجد مستخدمون بعد'}
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {filtered.map(u => (
                        <UserRow
                            key={u.uid}
                            user={u}
                            onSave={handleSavePermissions}
                            onToggleDisable={handleToggleDisabled}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
