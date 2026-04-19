import React, { createContext, useContext, useEffect, useState } from 'react';
import type { MedicalEvent } from '../types';
import { EventService } from '../services/event.service';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

interface EventContextType {
    activeEvent: MedicalEvent | null;
    loading: boolean;
    refreshEvent: () => Promise<void>;
}

const EventContext = createContext<EventContextType>({
    activeEvent: null,
    loading: true,
    refreshEvent: async () => { },
});

// eslint-disable-next-line react-refresh/only-export-components
export const useEvent = () => useContext(EventContext);

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [activeEvent, setActiveEvent] = useState<MedicalEvent | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Realtime listener for active event
        const q = query(
            collection(db, 'events'),
            where('status', '==', 'active')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const docData = snapshot.docs[0];
                setActiveEvent({ id: docData.id, ...docData.data() } as MedicalEvent);
            } else {
                setActiveEvent(null);
            }
            setLoading(false);
        }, (err) => {
            console.error("Error listening to active event:", err);
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const refreshEvent = async () => {
        // Manually fetch if needed, though listener handles it
        const event = await EventService.getActiveEvent();
        setActiveEvent(event);
    };

    return (
        <EventContext.Provider value={{ activeEvent, loading, refreshEvent }}>
            {children}
        </EventContext.Provider>
    );
};
