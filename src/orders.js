async function send(url, method, body) {
  try {
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    if (!r.ok) throw new Error();
    dispatchEvent(new Event('orders'));
  } catch { alert('That did not go through. Please tell our staff.'); }
}
export const addOrder = (table, items) => send('/api/orders', 'POST', { table, items });
export const advance = id => send(`/api/orders/${id}`, 'PATCH');
export function subscribe(cb) {
  const run = () => fetch('/api/orders').then(r => r.ok ? r.json() : Promise.reject()).then(cb).catch(() => {});
  const timer = setInterval(run, 3000);
  addEventListener('orders', run);
  run();
  return () => { clearInterval(timer); removeEventListener('orders', run); };
}