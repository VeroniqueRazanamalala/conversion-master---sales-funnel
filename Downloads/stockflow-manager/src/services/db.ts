import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp,
  type DocumentData,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Collections
const PRODUCTS_COL = 'products';
const SALES_COL = 'sales';
const EXPENSES_COL = 'expenses';
const PURCHASES_COL = 'purchases';

export const dbService = {
  // Products
  async getProducts() {
    try {
      const q = query(collection(db, PRODUCTS_COL), orderBy('name'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, PRODUCTS_COL);
    }
  },

  async addProduct(data: any) {
    try {
      return await addDoc(collection(db, PRODUCTS_COL), {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, PRODUCTS_COL);
    }
  },

  async updateProduct(id: string, data: any) {
    try {
      const ref = doc(db, PRODUCTS_COL, id);
      await updateDoc(ref, {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${PRODUCTS_COL}/${id}`);
    }
  },

  async deleteProduct(id: string) {
    try {
      await deleteDoc(doc(db, PRODUCTS_COL, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${PRODUCTS_COL}/${id}`);
    }
  },

  // Sales
  async addSale(sale: any) {
    try {
      // Create sale record
      const saleRef = await addDoc(collection(db, SALES_COL), {
        ...sale,
        date: serverTimestamp()
      });

      // Stock updates should be done atomically, but for simplicity in this turn we'll do it sequentially
      // or using a transaction if requested. Here we just add the record.
      return saleRef;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, SALES_COL);
    }
  },

  async getSales() {
    try {
      const q = query(collection(db, SALES_COL), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, SALES_COL);
    }
  },

  // Expenses
  async addExpense(expense: any) {
    try {
      return await addDoc(collection(db, EXPENSES_COL), {
        ...expense,
        date: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, EXPENSES_COL);
    }
  },

  async getExpenses() {
    try {
      const q = query(collection(db, EXPENSES_COL), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, EXPENSES_COL);
    }
  },

  // Purchases
  async addPurchase(purchase: any) {
    try {
      return await addDoc(collection(db, PURCHASES_COL), {
        ...purchase,
        date: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, PURCHASES_COL);
    }
  },

  async getPurchases() {
    try {
      const q = query(collection(db, PURCHASES_COL), orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, PURCHASES_COL);
    }
  }
};
