import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot,
  Timestamp,
  where
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  console.error(`Firestore Error during ${operationType} on ${path}:`, error);
  throw error;
}

export const memberService = {
  getMembers: (callback: (members: any[]) => void) => {
    const q = query(collection(db, 'members'), orderBy('name'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'members'));
  },
  addMember: async (member: any) => {
    try {
      return await addDoc(collection(db, 'members'), {
        ...member,
        joinedAt: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'members');
    }
  },
  updateMember: async (id: string, data: any) => {
    try {
      await updateDoc(doc(db, 'members', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `members/${id}`);
    }
  }
};

export const financeService = {
  getFinances: (callback: (finances: any[]) => void) => {
    const q = query(collection(db, 'finances'), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'finances'));
  },
  addFinance: async (finance: any) => {
    try {
      return await addDoc(collection(db, 'finances'), {
        ...finance,
        date: Timestamp.fromDate(new Date(finance.date))
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'finances');
    }
  },
  deleteFinance: async (id: string) => {
    try {
      await deleteDoc(doc(db, 'finances', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `finances/${id}`);
    }
  }
};

export const activityService = {
  getActivities: (callback: (activities: any[]) => void) => {
    const q = query(collection(db, 'activities'), orderBy('date', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'activities'));
  },
  addActivity: async (activity: any) => {
    try {
      return await addDoc(collection(db, 'activities'), {
        ...activity,
        date: Timestamp.fromDate(new Date(activity.date))
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'activities');
    }
  }
};

export const taskService = {
  getTasks: (callback: (tasks: any[]) => void) => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'tasks'));
  },
  addTask: async (task: any) => {
    try {
      return await addDoc(collection(db, 'tasks'), {
        ...task,
        createdAt: Timestamp.now(),
        deadline: Timestamp.fromDate(new Date(task.deadline))
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'tasks');
    }
  },
  updateTask: async (id: string, data: any) => {
    try {
      await updateDoc(doc(db, 'tasks', id), data);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${id}`);
    }
  },
  deleteTask: async (id: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${id}`);
    }
  }
};

export const searchService = {
  globalSearch: async (keyword: string) => {
    const term = keyword.toLowerCase();
    
    // Fetch all or use onSnapshot if real-time needed, but for search simple fetch is often better
    const memberSnap = await getDocs(collection(db, 'members'));
    const financeSnap = await getDocs(collection(db, 'finances'));
    const activitySnap = await getDocs(collection(db, 'activities'));

    const members = memberSnap.docs.map(doc => ({ id: doc.id, type: 'member', ...doc.data() }));
    const finances = financeSnap.docs.map(doc => ({ id: doc.id, type: 'finance', ...doc.data() }));
    const activities = activitySnap.docs.map(doc => ({ id: doc.id, type: 'activity', ...doc.data() }));

    const results = [
      ...members.filter((m: any) => m.name?.toLowerCase().includes(term) || m.nim?.toLowerCase().includes(term)),
      ...finances.filter((f: any) => f.description?.toLowerCase().includes(term) || f.category?.toLowerCase().includes(term)),
      ...activities.filter((a: any) => a.title?.toLowerCase().includes(term) || a.description?.toLowerCase().includes(term))
    ];

    return results;
  }
};
