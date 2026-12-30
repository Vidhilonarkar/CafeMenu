import { useEffect, useRef, useState } from 'react';
import { M, drinks, food } from './menu';
import header from './header';
import Sheet from './Sheet';
import { addOrder, advance, subscribe } from './orders';

const STATUS = ['Received', 'Being prepared', 'Ready'];
const table = Number(location.pathname.match(/^\/table\/(\d+)/)?.[1] || 1);

function Kitchen({ orders }) {
  return <main style={{ animation: 'none' }}><h2>Kitchen orders</h2>
    {!orders.length && <p>No orders yet.</p>}
    {orders.map(o => <div key={o.id} className="box">
      <b>Table {o.table}: {STATUS[o.status]}</b><p>{o.items.join('; ')}</p>
      <div className="track"><i style={{ width: `${(o.status + 1) * 33.4}%` }} /></div>
      <button onClick={() => advance(o.id)}>{['Start preparing', 'Mark ready', 'Clear order'][o.status]}</button>
    </div>)}
  </main>;
}

function Customer({ orders }) {
  const [group, setGroup] = useState(null);
  const [cat, setCat] = useState('');
  const [sheet, setSheet] = useState(null);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const cartRef = useRef(null);
  useEffect(() => { if (showCart) cartRef.current.scrollIntoView(); }, [showCart]);
  const cats = Object.keys(M).filter(c => food.includes(c) === (group === 'Food'));
  const choose = g => { setGroup(g); setCat(g === 'Food' ? 'Sandwiches' : 'Hot espresso'); };
  const add = (name, price) => { setCart([...cart, { name, price }]); setSheet(null); };
  const total = cart.reduce((s, c) => s + c.price, 0);
  const items = group ? M[cat].split(',').map(s => { const k = s.lastIndexOf(' '); return { name: s.slice(0, k), price: Number(s.slice(k + 1)) }; }) : [];

  return <>
    <header dangerouslySetInnerHTML={{ __html: header }} />
    <main>
      {orders.filter(o => o.table === table).map(o => <p key={o.id} role="status">Your order: {STATUS[o.status]}</p>)}
      {!group ? <><h2>Which menu would you like?</h2>
        <button className="go card" onClick={() => choose('Food')}>Food</button>
        <button className="card" onClick={() => choose('Coffee')}>Coffee</button></>
      : <><button onClick={() => setGroup(null)}>Change menu</button>
        <nav>{cats.map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}</nav>
        <h2>{cat}</h2>
        {items.map((it, i) => <div key={cat + it.name} className="item" style={{ animationDelay: `${i * 55}ms` }}>
          <span>{it.name}, ₹{it.price}</span>
          <button onClick={() => drinks.includes(cat) || cat === 'Bruschetta' ? setSheet(it) : add(it.name, it.price)}>Add</button>
        </div>)}</>}
      {showCart && <div className="box" ref={cartRef}><h2>Your order</h2>
        {cart.map((c, i) => <div key={i} className="item"><span>{c.name}, ₹{c.price}</span>
          <button onClick={() => setCart(cart.filter((_, j) => j !== i))}>Remove</button></div>)}
        {cart.length ? <button className="go" onClick={() => { addOrder(table, cart.map(c => c.name)); setCart([]); setShowCart(false); scrollTo(0, 0); }}>Place order</button> : <p>Your order is empty.</p>}
      </div>}
    </main>
    <button id="bar" key={cart.length} className="go bump" onClick={() => setShowCart(!showCart)}>
      {showCart ? 'Back to menu' : `Table ${table}: ${cart.length} items, ₹${total}. View order`}
    </button>
    {sheet && <Sheet item={sheet} cat={cat} isDrink={drinks.includes(cat)} onAdd={add} onClose={() => setSheet(null)} />}
  </>;
}

export default function App() {
  const [orders, setOrders] = useState([]);
  useEffect(() => subscribe(setOrders), []);
  return location.pathname === '/kitchen' ? <Kitchen orders={orders} /> : <Customer orders={orders} />;
}
