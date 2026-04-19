import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
    uid: string;
    email: string;
    displayName?: string;
    active: boolean;
    allowedStages: number[];
    capabilities: string[];
    createdAt: Timestamp;
    createdByUid?: string;
    lastSeenAt?: Timestamp;
}

export type EventStatus = 'active' | 'closed';

export interface MedicalEvent {
    id: string; // Document ID
    name: string;
    location?: string;
    date: string; // YYYY-MM-DD
    status: EventStatus;
    createdAt: Timestamp;
    createdByUid: string;
}

export type BeneficiaryStatus = 'pending_transfer' | 'registered' | 'doctor_done' | 'rejected';

export interface Beneficiary {
    id: string; // Document ID
    waitingNumber: number;
    status: BeneficiaryStatus;

    // Stage 1: Registration
    fullName: string;
    nationalId: string;
    phone: string;
    age: number;
    city?: string;
    stage1At: Timestamp;
    stage1ByUid: string;
    stage1ByName?: string;

    // Stage 2: RGT
    rgt_mgdl?: number;
    stage2At?: Timestamp;
    stage2ByUid?: string;
    stage2ByName?: string;

    // Claiming
    claim?: {
        stage: 2;
        claimedByUid: string;
        claimedByName?: string;
        claimedAt: Timestamp;
    };

    // Audit
    lastEditedAt?: Timestamp;
    lastEditedByUid?: string;
    lastEditReason?: string;
}
