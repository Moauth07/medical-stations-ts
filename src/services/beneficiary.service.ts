import {
    collection,
    runTransaction,
    doc,
    serverTimestamp,
    query,
    where,
    orderBy,
    onSnapshot,
    updateDoc,
    limit,
    getDocs,
    deleteField
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Beneficiary, BeneficiaryStatus } from '../types';

const EVENTS_COLLECTION = 'events';
const BENEFICIARIES_SUBCOLLECTION = 'beneficiaries';
const COUNTERS_SUBCOLLECTION = 'counters';

export const BeneficiaryService = {
    // Stage 1: Register New Beneficiary (Atomic Waiting Number)
    async registerBeneficiary(
        eventId: string,
        data: { fullName: string; nationalId: string; phone: string; age: number; uid: string; displayName?: string }
    ): Promise<{ id: string; waitingNumber: number }> {


        const eventRef = doc(db, EVENTS_COLLECTION, eventId);
        const counterRef = doc(eventRef, COUNTERS_SUBCOLLECTION, 'waitingNumber');
        const beneficiaryCollectionRef = collection(eventRef, BENEFICIARIES_SUBCOLLECTION);

        try {
            const result = await runTransaction(db, async (transaction) => {
                const counterDoc = await transaction.get(counterRef);
                let nextNumber = 1;

                if (counterDoc.exists()) {
                    nextNumber = counterDoc.data().lastNumber + 1;
                }

                if (nextNumber >= 1000) {
                    throw new Error("Event capacity reached (999). Registration blocked.");
                }

                const newBeneficiaryRef = doc(beneficiaryCollectionRef);

                const beneficiaryData = {
                    waitingNumber: nextNumber,
                    status: 'registered',
                    fullName: data.fullName,
                    nationalId: data.nationalId,
                    phone: data.phone,
                    age: data.age,
                    stage1At: serverTimestamp(),
                    stage1ByUid: data.uid,
                    stage1ByName: data.displayName || 'Unknown',
                };

                transaction.set(newBeneficiaryRef, beneficiaryData);
                transaction.set(counterRef, { lastNumber: nextNumber }, { merge: true });

                return { id: newBeneficiaryRef.id, waitingNumber: nextNumber };
            });

            return result;
        } catch (e) {
            console.error("Transaction failed: ", e);
            throw e;
        }
    },

    // Update Beneficiary (Generic)
    async updateBeneficiary(eventId: string, beneficiaryId: string, updates: Partial<Beneficiary>): Promise<void> {
        const ref = doc(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION, beneficiaryId);
        await updateDoc(ref, updates);
    },

    // Self-Registration: save without a waiting number, pending review
    async selfRegister(
        eventId: string,
        data: { fullName: string; nationalId: string; phone: string; age: number; city: string }
    ): Promise<{ id: string }> {
        const eventRef = doc(db, EVENTS_COLLECTION, eventId);
        const beneficiaryCollectionRef = collection(eventRef, BENEFICIARIES_SUBCOLLECTION);
        const newRef = doc(beneficiaryCollectionRef);

        const { setDoc: sd } = await import('firebase/firestore');
        await sd(newRef, {
            waitingNumber: 0,
            status: 'pending_transfer',
            fullName: data.fullName,
            nationalId: data.nationalId,
            phone: data.phone,
            age: data.age,
            city: data.city,
            stage1At: serverTimestamp(),
            stage1ByUid: 'self',
            stage1ByName: 'تسجيل ذاتي',
        });

        return { id: newRef.id };
    },

    // Approve & Transfer: assign waiting number and change status to registered
    async approvePendingTransfer(
        eventId: string,
        beneficiaryId: string,
        approvedByUid: string,
        approvedByName?: string
    ): Promise<{ waitingNumber: number }> {
        const eventRef = doc(db, EVENTS_COLLECTION, eventId);
        const counterRef = doc(eventRef, COUNTERS_SUBCOLLECTION, 'waitingNumber');
        const beneficiaryRef = doc(eventRef, BENEFICIARIES_SUBCOLLECTION, beneficiaryId);

        const result = await runTransaction(db, async (transaction) => {
            const benefSnap = await transaction.get(beneficiaryRef);
            if (!benefSnap.exists()) throw new Error('المستفيد غير موجود');
            const data = benefSnap.data() as Beneficiary;
            if (data.status !== 'pending_transfer') throw new Error('الحالة غير صحيحة');

            const counterDoc = await transaction.get(counterRef);
            let nextNumber = 1;
            if (counterDoc.exists()) nextNumber = counterDoc.data().lastNumber + 1;
            if (nextNumber >= 1000) throw new Error('تجاوز الحد الأقصى للفعالية');

            transaction.update(beneficiaryRef, {
                waitingNumber: nextNumber,
                status: 'registered',
                transferApprovedAt: serverTimestamp(),
                transferApprovedByUid: approvedByUid,
                transferApprovedByName: approvedByName || 'Unknown',
            });
            transaction.set(counterRef, { lastNumber: nextNumber }, { merge: true });

            return { waitingNumber: nextNumber };
        });

        return result;
    },

    // Reject pending transfer
    async rejectPendingTransfer(eventId: string, beneficiaryId: string): Promise<void> {
        const ref = doc(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION, beneficiaryId);
        await updateDoc(ref, { status: 'rejected' });
    },

    // Stage 2: Submit RGT
    async submitRGT(eventId: string, beneficiaryId: string, rgt_mgdl: number, uid: string, displayName?: string): Promise<void> {
        const ref = doc(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION, beneficiaryId);
        
        await runTransaction(db, async (transaction) => {
            const docSnap = await transaction.get(ref);
            if (!docSnap.exists()) throw new Error("Beneficiary not found");
            
            const data = docSnap.data() as Beneficiary;
            if (data.status !== 'registered') {
                throw new Error(`Invalid status: expected 'registered', got '${data.status}'`);
            }
            
            transaction.update(ref, {
                rgt_mgdl,
                status: 'doctor_done',
                stage2At: serverTimestamp(),
                stage2ByUid: uid,
                stage2ByName: displayName || 'Unknown',
                claim: deleteField()
            });
        });
    },

    // Claim System
    async claimBeneficiary(eventId: string, beneficiaryId: string, stage: 2, uid: string, displayName?: string): Promise<void> {

        // Transaction to ensure not already claimed
        const ref = doc(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION, beneficiaryId);

        await runTransaction(db, async (transaction) => {
            const docSnap = await transaction.get(ref);
            if (!docSnap.exists()) throw new Error("Beneficiary does not exist!");

            const data = docSnap.data() as Beneficiary;

            // Check if claimed by someone else and claim is fresh (< 5 mins)
            if (data.claim) {
                const now = new Date().getTime();
                const claimTime = data.claim.claimedAt.toMillis();
                // 5 minutes TTL
                if (data.claim.claimedByUid !== uid && (now - claimTime < 5 * 60 * 1000)) {
                    throw new Error(`Already claimed by ${data.claim.claimedByName}`);
                }
            }

            transaction.update(ref, {
                claim: {
                    stage,
                    claimedByUid: uid,
                    claimedByName: displayName || 'Unknown',
                    claimedAt: serverTimestamp()
                }
            });
        });
    },

    // Listen to Queue
    subscribeToQueue(eventId: string, statuses: BeneficiaryStatus[], callback: (data: Beneficiary[]) => void) {


        const q = query(
            collection(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION),
            where('status', 'in', statuses),
            orderBy('waitingNumber', 'asc'),
            limit(100)
        );

        return onSnapshot(q, (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beneficiary));
            callback(items);
        });
    },

// Search
    async searchByWaitingNumber(eventId: string, waitingNumber: number): Promise<Beneficiary | null> {

        const q = query(
            collection(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION),
            where('waitingNumber', '==', waitingNumber),
            limit(1)
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) return null;
        const docData = snapshot.docs[0];
        return { id: docData.id, ...docData.data() } as Beneficiary;
    },

    // Get ALL beneficiaries (all statuses - for admin)
    subscribeToAllBeneficiaries(eventId: string, callback: (data: Beneficiary[]) => void) {

        const q = query(
            collection(db, EVENTS_COLLECTION, eventId, BENEFICIARIES_SUBCOLLECTION),
            orderBy('waitingNumber', 'asc'),
            limit(500)
        );

        return onSnapshot(q, (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Beneficiary));
            callback(items);
        });
    }
};
