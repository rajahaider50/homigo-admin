import {addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, setDoc, updateDoc, where, type DocumentData, type CollectionReference} from 'firebase/firestore';
import {firestore} from './firebase';

export async function readDocument<T extends DocumentData>(path: string): Promise<(T & {id: string}) | null> {
  const snapshot = await getDoc(doc(firestore, path));
  return snapshot.exists() ? ({id: snapshot.id, ...snapshot.data()} as T & {id: string}) : null;
}
const isContractDoc = (id: string) => id === '_schema';
export async function listCollection<T extends DocumentData>(path: string, max = 100): Promise<(T & {id: string})[]> {
  const snapshot = await getDocs(query(collection(firestore, path), limit(max)));
  return snapshot.docs.filter(item => !isContractDoc(item.id)).map(item => ({id: item.id, ...item.data()} as T & {id: string}));
}
export async function listBy<T extends DocumentData>(path: string, field: string, value: string, max = 100): Promise<(T & {id: string})[]> {
  const snapshot = await getDocs(query(collection(firestore, path), where(field, '==', value), limit(max)));
  return snapshot.docs.filter(item => !isContractDoc(item.id)).map(item => ({id: item.id, ...item.data()} as T & {id: string}));
}
export async function createDocument<T extends DocumentData>(path: string, data: T) {
  return addDoc(collection(firestore, path) as CollectionReference<T>, {...data, createdAt: Date.now()});
}
export async function replaceDocument<T extends DocumentData>(path: string, data: T) {
  await setDoc(doc(firestore, path), {...data, updatedAt: Date.now()});
}
export async function updateDocument(path: string, data: DocumentData) {
  await updateDoc(doc(firestore, path), {...data, updatedAt: Date.now()});
}
export async function removeDocument(path: string) { await deleteDoc(doc(firestore, path)); }
export {orderBy};
