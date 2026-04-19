import {
    collection,
    doc,
    setDoc,
    updateDoc,
    getDocs,
    deleteDoc,
    onSnapshot,
    query,
    orderBy,
} from 'firebase/firestore';
import {
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    getAuth,
} from 'firebase/auth';
import { initializeApp, deleteApp, getApps } from 'firebase/app';
import { db, firebaseConfig } from '../firebase';

export interface ManagedUser {
    uid: string;
    email: string;
    allowedStages: number[];
    capabilities: string[];
    disabled?: boolean;
    createdAt?: string;
}

export const ALL_CAPABILITIES = [
    { key: 'admin', label: 'مدير النظام', description: 'صلاحية كاملة' },
    { key: 'manage_events', label: 'إدارة الفعاليات', description: 'بدء وإغلاق الفعاليات' },
    { key: 'export_data', label: 'تصدير البيانات', description: 'تصدير CSV' },
    { key: 'monitor_event', label: 'مراقب الفعالية', description: 'عرض لوحة الإدارة فقط' },
    { key: 'transfer_data', label: 'مسؤول الترحيل', description: 'مراجعة وترحيل التسجيلات الخارجية' },
];

export const ALL_STAGES = [
    { id: 1, label: 'التسجيل', color: '#0891B2' },
    { id: 2, label: 'السكر العشوائي', color: '#F97316' },
];

export const UserService = {
    // Subscribe to all users in real-time
    subscribeToUsers(callback: (users: ManagedUser[]) => void) {
        const q = query(collection(db, 'users'), orderBy('email', 'asc'));
        return onSnapshot(q, (snap) => {
            const users = snap.docs.map(d => ({ ...d.data() } as ManagedUser));
            callback(users);
        });
    },

    // Create a new user via secondary Firebase app (doesn't affect main auth session)
    async createUser(
        email: string,
        password: string,
        allowedStages: number[],
        capabilities: string[]
    ): Promise<string> {
        // Use a uniquely named secondary app to isolate auth session
        const appName = `secondary-${Date.now()}`;
        const secondaryApp = initializeApp(firebaseConfig, appName);
        const secondaryAuth = getAuth(secondaryApp);

        try {
            const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password);
            const uid = cred.user.uid;

            // Send a password reset email so the user can set their own password
            await sendPasswordResetEmail(secondaryAuth, email);

            // Create Firestore user document
            await setDoc(doc(db, 'users', uid), {
                uid,
                email,
                allowedStages,
                capabilities,
                disabled: false,
                createdAt: new Date().toISOString(),
            });

            return uid;
        } finally {
            // Clean up: delete the secondary app
            const apps = getApps();
            const app = apps.find(a => a.name === appName);
            if (app) await deleteApp(app);
        }
    },

    // Update user permissions in Firestore
    async updateUserPermissions(
        uid: string,
        allowedStages: number[],
        capabilities: string[]
    ): Promise<void> {
        await updateDoc(doc(db, 'users', uid), { allowedStages, capabilities });
    },

    // Toggle disable/enable (soft disable via Firestore flag)
    async setUserDisabled(uid: string, disabled: boolean): Promise<void> {
        await updateDoc(doc(db, 'users', uid), { disabled });
    },

    // Delete user from Firestore (does not delete Firebase Auth account)
    async deleteUserData(uid: string): Promise<void> {
        await deleteDoc(doc(db, 'users', uid));
    },

    // Get all users (one-time read)
    async getAllUsers(): Promise<ManagedUser[]> {
        const snap = await getDocs(collection(db, 'users'));
        return snap.docs.map(d => d.data() as ManagedUser);
    },
};
