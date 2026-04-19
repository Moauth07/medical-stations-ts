import React, { useState, useMemo } from 'react';
import type { Beneficiary, BeneficiaryStatus } from '../types';
import { Search, User, Edit2, Save, X } from 'lucide-react';
import { BeneficiaryService } from '../services/beneficiary.service';
import { useEvent } from '../contexts/EventContext';

interface AdminBeneficiaryTableProps {
    items: Beneficiary[];
}

const statusLabels: Record<BeneficiaryStatus, string> = {
    'pending_transfer': 'في الانتظار',
    'registered': 'مسجل',
    'doctor_done': 'مكتمل',
    'rejected': 'مرفوض'
};

const statusColors: Record<BeneficiaryStatus, string> = {
    'pending_transfer': 'bg-yellow-100 text-yellow-800',
    'registered': 'bg-blue-100 text-blue-800',
    'doctor_done': 'bg-green-100 text-green-800',
    'rejected': 'bg-red-100 text-red-800'
};

export const AdminBeneficiaryTable: React.FC<AdminBeneficiaryTableProps> = ({ items }) => {
    const { activeEvent } = useEvent();
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Beneficiary>>({});
    const [saving, setSaving] = useState(false);

    const filteredItems = useMemo(() =>
        items.filter(item =>
            item.waitingNumber.toString().includes(search) ||
            item.fullName.toLowerCase().includes(search.toLowerCase()) ||
            item.nationalId.includes(search) ||
            item.phone.includes(search)
        ),
        [items, search]
    );

    const startEdit = (item: Beneficiary) => {
        setEditingId(item.id);
        setEditForm({
            fullName: item.fullName,
            nationalId: item.nationalId,
            phone: item.phone,
            age: item.age,
            city: item.city || '',
            status: item.status
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const saveEdit = async () => {
        if (!activeEvent || !editingId || !editForm.fullName) return;
        setSaving(true);
        try {
            await BeneficiaryService.updateBeneficiary(activeEvent.id, editingId, {
                fullName: editForm.fullName,
                nationalId: editForm.nationalId,
                phone: editForm.phone,
                age: editForm.age,
                city: editForm.city,
                status: editForm.status as BeneficiaryStatus
            });
            setEditingId(null);
            setEditForm({});
        } catch (err) {
            alert('فشل التحديث: ' + (err instanceof Error ? err.message : 'خطأ غير معروف'));
        }
        setSaving(false);
    };

    return (
        <div className="glass-panel">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-gray-800">جميع المستفيدين</h3>
                    <span className="status-badge status-blue">{items.length}</span>
                </div>
                <div className="relative w-full max-w-[300px]">
                    <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="بحث بالرقم أو الاسم أو الرقم الوطني..."
                        className="glass-input pr-12 py-2 text-sm text-right"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-x-auto -mx-6 px-6">
                <table className="glass-table">
                    <thead>
                        <tr>
                            <th className="text-right">#</th>
                            <th className="text-right">الاسم</th>
                            <th className="text-right">الرقم الوطني</th>
                            <th className="text-right">الهاتف</th>
                            <th className="text-right">العمر</th>
                            <th className="text-right">المدينة</th>
                            <th className="text-right">الحالة</th>
                            <th className="text-center">إجراء</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center py-12">
                                    <div className="flex flex-col items-center text-gray-400">
                                        <User size={32} className="mb-2 opacity-50" />
                                        <span className="font-medium">لا يوجد مستفيدين</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredItems.map((item) => (
                                <tr key={item.id}>
                                    {editingId === item.id ? (
                                        <>
                                            <td className="font-bold">{item.waitingNumber}</td>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={editForm.fullName || ''}
                                                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                                                    className="glass-input py-1 px-2 text-sm w-full"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={editForm.nationalId || ''}
                                                    onChange={(e) => setEditForm({ ...editForm, nationalId: e.target.value })}
                                                    className="glass-input py-1 px-2 text-sm w-32"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={editForm.phone || ''}
                                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                                    className="glass-input py-1 px-2 text-sm w-28"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="number"
                                                    value={editForm.age || ''}
                                                    onChange={(e) => setEditForm({ ...editForm, age: parseInt(e.target.value) })}
                                                    className="glass-input py-1 px-2 text-sm w-16"
                                                />
                                            </td>
                                            <td>
                                                <input
                                                    type="text"
                                                    value={editForm.city || ''}
                                                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                                                    className="glass-input py-1 px-2 text-sm w-24"
                                                />
                                            </td>
                                            <td>
                                                <select
                                                    value={editForm.status}
                                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as BeneficiaryStatus })}
                                                    className="glass-input py-1 px-2 text-sm"
                                                >
                                                    <option value="pending_transfer">في الانتظار</option>
                                                    <option value="registered">مسجل</option>
                                                    <option value="doctor_done">مكتمل</option>
                                                    <option value="rejected">مرفوض</option>
                                                </select>
                                            </td>
                                            <td className="text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        onClick={saveEdit}
                                                        disabled={saving}
                                                        className="p-2 rounded-lg bg-green-500 text-white hover:bg-green-600"
                                                    >
                                                        <Save size={16} />
                                                    </button>
                                                    <button
                                                        onClick={cancelEdit}
                                                        className="p-2 rounded-lg bg-gray-500 text-white hover:bg-gray-600"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td className="font-bold">{item.waitingNumber}</td>
                                            <td className="font-semibold text-gray-800">{item.fullName}</td>
                                            <td className="text-gray-600 font-mono text-sm">{item.nationalId}</td>
                                            <td className="text-gray-600">{item.phone}</td>
                                            <td className="text-gray-600">{item.age}</td>
                                            <td className="text-gray-600">{item.city || '-'}</td>
                                            <td>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[item.status]} ${statusColors[item.status]}`}>
                                                    {statusLabels[item.status]}
                                                </span>
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    onClick={() => startEdit(item)}
                                                    className="p-2 rounded-lg bg-[#0891B2] text-white hover:bg-[#0E7490]"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                            </td>
                                        </>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};