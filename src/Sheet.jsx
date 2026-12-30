import { useEffect, useRef, useState } from 'react';
import { PH, IN, coffee, bread } from './menu';

function Cup({ name, cat }) {
  const s = name.toLowerCase(), iced = /iced|dirty/.test(s) || cat === 'Cold brew';
  const tint = Object.entries({ kokum: '#8e1f45', cran: '#b3243b', blueberry: '#46337a', citrus: '#2677c9', orange: '#e0841f', mojito: '#7a8f3a', basil: '#7a8f3a' }).find(([k]) => s.includes(k));
  const layers = [/bomb|spanish/.test(s) && '#ead3a0', tint?.[1], '#4a2410',
    /latte|cappuccino|flat|cortado|macchiato|dirty/.test(s) && '#c08f62',
    /latte|cappuccino|flat|vienna|macchiato|dirty|tiramisu/.test(s) && '#fff0d2'].filter(Boolean);
  return <div className="cupw" aria-hidden="true">
    <div className="glass">{layers.map((c, i) => <b key={i} style={{ background: c, height: `${84 / layers.length}%`, animationDelay: `${i * .3}s` }} />)}</div>
    {[0, 1, 2].map(i => <i key={i} className={iced ? 'ice' : 'puff'} style={{ left: `${22 + i * 24}%`, animationDelay: `${i * .25}s` }} />)}
  </div>;
}

export default function Sheet({ item, cat, isDrink, onAdd, onClose }) {
  const ref = useRef(null);
  const [pick, setPick] = useState([]);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const list = isDrink ? coffee : bread;
  const chosen = list.filter(([n]) => pick.includes(n));
  const price = item.price + chosen.reduce((s, [, p]) => s + p, 0);
  const toggle = n => setPick(pick.includes(n) ? pick.filter(x => x !== n) : [...pick, n]);
  return <dialog ref={ref} onClose={onClose}>
    <h2>{item.name}</h2>
    {isDrink && (PH[item.name]
      ? <figure className="shot"><img src={PH[item.name]} alt={item.name} /><figcaption>Sample photo</figcaption></figure>
      : <Cup name={item.name} cat={cat} />)}
    <p>{IN[item.name] ? `Ingredients: ${IN[item.name]}` : 'Ask our staff about ingredients.'}</p>
    <details className="more">
      <summary>Add-ons{pick.length > 0 && ` (${pick.length} selected)`}</summary>
      <div className="chips">{list.map(([n, p]) => <button key={n} aria-pressed={pick.includes(n)} onClick={() => toggle(n)}>{n} +₹{p}</button>)}</div>
    </details>
    <button className="go" onClick={() => onAdd(chosen.length ? `${item.name} + ${chosen.map(c => c[0]).join(', ')}` : item.name, price)}>Add for ₹{price}</button>{' '}
    <button onClick={onClose}>Cancel</button>
  </dialog>;
}
