// Orders live in this browser for now. Step 2 swaps this file for Firestore.
const KEY = 'sl-orders';
export const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const write = list => { localStorage.setItem(KEY, JSON.stringify(list)); dispatchEvent(new Event('orders')); };
export const addOrder = (table, items) => write([...read(), { id: Date.now(), table, status: 0, items }]);
export const advance = id => write(read().flatMap(o => o.id !== id ? [o] : o.status < 2 ? [{ ...o, status: o.status + 1 }] : []));
export function subscribe(cb) {
  const run = () => cb(read());
  addEventListener('orders', run); addEventListener('storage', run); run();
  return () => { removeEventListener('orders', run); removeEventListener('storage', run); };
}
