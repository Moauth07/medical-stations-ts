import { db } from '../firebase';
import {
    collection,
    addDoc,
    updateDoc,
    doc,
    query,
    where,
    getDocs,
    serverTimestamp,
    limit,
    Timestamp,
    onSnapshot
} from 'firebase/firestore';
import type { MedicalEvent } from '../types';

const EVENTS_COLLECTION = 'events';

export const EventService = {
    async createEvent(name: string, createdByUid: string, location?: string): Promise<string> {


        // 1. Check if there is already an active event?? 
        // The requirement says "Exactly one active event at any moment."
        // We should probably enforce this or return an error if one exists.
        const activeEvent = await this.getActiveEvent();
        if (activeEvent) {
            throw new Error("An active event already exists. Close it first.");
        }

        const eventData: Omit<MedicalEvent, 'id'> = {
            name,
            location,
            date: new Date().toISOString().split('T')[0], // Today's date YYYY-MM-DD
            status: 'active',
            createdAt: serverTimestamp() as Timestamp,
            createdByUid
        };

        const docRef = await addDoc(collection(db, EVENTS_COLLECTION), eventData);

        // Initialize counter
        // /events/{eventId}/counters/waitingNumber = { lastNumber: 0 }
        // We don't strictly need to create it if we use increment, but setting it to 0 is good.
        // Actually, increment works on non-existent docs too, assuming 0. 
        // But let's be explicit if we can.

        return docRef.id;
    },

    async getActiveEvent(): Promise<MedicalEvent | null> {
        const q = query(
            collection(db, EVENTS_COLLECTION),
            where('status', '==', 'active'),
            limit(1)
        );
        const snapshot = await getDocs(q);
        if (snapshot.empty) return null;

        const docData = snapshot.docs[0];
        return { id: docData.id, ...docData.data() } as MedicalEvent;
    },

    subscribeToActiveEvents(callback: (events: MedicalEvent[]) => void) {
        const q = query(
            collection(db, EVENTS_COLLECTION),
            where('status', '==', 'active')
        );
        return onSnapshot(q, (snapshot) => {
            const events = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            })) as MedicalEvent[];
            callback(events);
        });
    },

    async closeEvent(eventId: string): Promise<void> {

        const eventRef = doc(db, EVENTS_COLLECTION, eventId);
        await updateDoc(eventRef, {
            status: 'closed'
        });
    },

    async exportEventData(eventId: string): Promise<string> {


        // Fetch all beneficiaries for the event
        const q = query(collection(db, EVENTS_COLLECTION, eventId, 'beneficiaries'));
        const snapshot = await getDocs(q);

        // Convert to CSV
        const headers = ['Waiting Number', 'Name', 'National ID', 'Age', 'Phone', 'Status', 'RGT (mg/dL)', 'HbA1c Needed', 'HbA1c (%)', 'Consultation Notes'];
        const rows = snapshot.docs.map(doc => {
            const b = doc.data();
            return [
                b.waitingNumber,
                `"${b.fullName}"`, // Escape quotes
                `"${b.nationalId}"`,
                b.age,
                `"${b.phone}"`,
                b.status,
                b.rgt_mgdl || '',
                b.hba1cNeeded ? 'Yes' : 'No',
                b.hba1c_percent || '',
                `"${(b.consultationNotes || '').replace(/"/g, '""')}"` // Escape quotes in notes
            ].join(',');
        });

        return [headers.join(','), ...rows].join('\n');
    }
};
