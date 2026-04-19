import React, { useState, useMemo } from 'react';
import type { Beneficiary } from '../types';
import { Search, ChevronLeft, User } from 'lucide-react';

interface QueueTableProps {
    items: Beneficiary[];
    onSelect: (item: Beneficiary) => void;
    title?: string;
}

export const QueueTable: React.FC<QueueTableProps> = ({ items, onSelect, title = "قائمة الانتظار" }) => {
    const [search, setSearch] = useState('');

    const filteredItems = useMemo(() => 
        items.filter(item =>
            item.waitingNumber.toString().includes(search) ||
            item.fullName.toLowerCase().includes(search.toLowerCase()) ||
            item.nationalId.includes(search)
        ),
        [items, search]
    );

    return (
        <div className="glass-panel">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                    <span className="status-badge status-blue">{items.length}</span>
                </div>
                <div className="relative w-full max-w-[240px]">
                    <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="بحث برقم الانتظار أو الاسم..."
                        className="glass-input pr-12 py-2 text-sm text-right"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto -mx-6 px-6">
                <table className="glass-table">
                    <thead>
                        <tr>
                            <th className="w-24 text-right">رقم الانتظار</th>
                            <th className="text-right">المستفيد</th>
                            <th className="w-20 text-right">العمر</th>
                            <th className="w-20 text-left">إجراء</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-center py-12">
                                    <div className="flex flex-col items-center text-gray-400">
                                        <User size={32} className="mb-2 opacity-50" />
                                        <span className="font-medium">لا يوجد مستفيدين في الانتظار</span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredItems.map((item) => (
                                <tr
                                    key={item.id}
                                    className="cursor-pointer group"
                                    onClick={() => onSelect(item)}
                                >
                                    <td>
                                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-50 font-bold text-gray-800 shadow-sm">
                                            {item.waitingNumber}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#83A2DB] to-[#A0C4FF] flex items-center justify-center text-white text-sm font-bold shadow-sm">
                                                {item.fullName.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-800">{item.fullName}</div>
                                                <div className="text-xs text-gray-400">{item.nationalId}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="text-gray-600 font-medium">{item.age} سنة</td>
                                    <td className="text-left">
                                        <button
                                            className="btn-primary"
                                            style={{ padding: '8px 16px', fontSize: '13px', gap: '6px', minWidth: 'auto' }}
                                        >
                                            <ChevronLeft size={16} />
                                            ابدأ
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
