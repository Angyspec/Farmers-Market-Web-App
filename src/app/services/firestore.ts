import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  setDoc,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Product, User, Order } from '../types';

// ─── Collections ──────────────────────────────────────────────

const usersCol = collection(db, 'users');
const productsCol = collection(db, 'products');
const ordersCol = collection(db, 'orders');

// ─── Users ────────────────────────────────────────────────────

export async function getUsers(): Promise<User[]> {
  const snap = await getDocs(query(usersCol, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as User));
}

export async function getUserById(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as User;
}

export async function createUser(uid: string, data: Omit<User, 'id'>): Promise<void> {
  await setDoc(doc(db, 'users', uid), data);
}

export async function updateUser(uid: string, data: Partial<User>): Promise<void> {
  await updateDoc(doc(db, 'users', uid), data);
}

export function onUsersSnapshot(
  callback: (users: User[]) => void,
): Unsubscribe {
  return onSnapshot(query(usersCol, orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as User)));
  });
}

// ─── Products ─────────────────────────────────────────────────

export async function getProducts(): Promise<Product[]> {
  const snap = await getDocs(query(productsCol, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
}

export async function getProductById(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, 'products', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Product;
}

export async function getProductsByFarmer(farmerId: string): Promise<Product[]> {
  const snap = await getDocs(
    query(productsCol, where('farmerId', '==', farmerId), orderBy('createdAt', 'desc')),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product));
}

export async function addProduct(data: Omit<Product, 'id'>): Promise<string> {
  const ref = await addDoc(productsCol, data);
  return ref.id;
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<void> {
  await updateDoc(doc(db, 'products', id), data);
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, 'products', id));
}

export function onProductsSnapshot(
  callback: (products: Product[]) => void,
): Unsubscribe {
  return onSnapshot(query(productsCol, orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Product)));
  });
}

// ─── Orders ───────────────────────────────────────────────────

export async function getAllOrders(): Promise<Order[]> {
  const snap = await getDocs(query(ordersCol, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
}

export async function getOrderById(id: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, 'orders', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Order;
}

export async function getOrdersByBuyer(buyerId: string): Promise<Order[]> {
  const snap = await getDocs(
    query(ordersCol, where('buyerId', '==', buyerId), orderBy('createdAt', 'desc')),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order));
}

export async function getOrdersByFarmer(farmerId: string): Promise<Order[]> {
  const snap = await getDocs(query(ordersCol, orderBy('createdAt', 'desc')));
  // Filter client-side since orders contain multiple farmer items
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Order))
    .filter((order) => order.items.some((item) => item.farmerId === farmerId));
}

export async function addOrder(data: Omit<Order, 'id'>): Promise<string> {
  const ref = await addDoc(ordersCol, data);
  return ref.id;
}

export async function updateOrderStatus(
  id: string,
  status: Order['status'],
): Promise<void> {
  await updateDoc(doc(db, 'orders', id), { status });
}

export function onOrdersSnapshot(
  callback: (orders: Order[]) => void,
): Unsubscribe {
  return onSnapshot(query(ordersCol, orderBy('createdAt', 'desc')), (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order)));
  });
}

// ─── Categories ───────────────────────────────────────────────

export async function getCategories(): Promise<{ name: string; count: number }[]> {
  const products = await getProducts();
  const countMap = new Map<string, number>();
  for (const p of products) {
    countMap.set(p.category, (countMap.get(p.category) || 0) + 1);
  }
  return Array.from(countMap.entries()).map(([name, count]) => ({ name, count }));
}
