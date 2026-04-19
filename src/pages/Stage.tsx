import React from 'react';
import { useParams } from 'react-router-dom';
import { Stage1Registration } from '../components/stages/Stage1Registration';
import { Stage2RGT } from '../components/stages/Stage2RGT';
import { StageTransfer } from '../components/stages/StageTransfer';
import { useAuth } from '../contexts/AuthContext';

export const Stage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { userData } = useAuth();

    if (!id) return <div>Invalid Stage</div>;

    if (id === 'transfer') {
        const canTransfer = userData?.capabilities?.includes('transfer_data') || userData?.capabilities?.includes('admin');
        if (!canTransfer) {
            return (
                <div className="glass-panel p-10 text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">غير مصرح</h2>
                    <p className="text-gray-600">ليس لديك صلاحية لترحيل البيانات</p>
                </div>
            );
        }
        return <StageTransfer />;
    }

    const stageId = parseInt(id, 10);
    // Unused var isAllowed logic commented out to satisfy lint for now, or use it
    const isAllowed = userData?.allowedStages?.includes(stageId) || userData?.capabilities?.includes('admin');

    if (!isAllowed && userData && !userData?.capabilities?.includes('monitor_event')) {
        return (
            <div className="glass-panel p-10 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">غير مصرح</h2>
                <p className="text-gray-600">ليس لديك صلاحية للوصول إلى هذه المرحلة</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {stageId === 1 && <Stage1Registration />}
            {stageId === 2 && <Stage2RGT />}
        </div>
    );
};
