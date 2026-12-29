import { Activity, ArrowDownRight, ArrowUpRight, Package, ShieldCheck } from '../components/Icons';
export default function ActivityPage({events,parts}) {
  const sorted=[...events].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  return <div className="page-content"><div className="catalogue-intro"><div><span className="eyebrow">TRANSPARENCY & TRUST</span><h2>Inventory activity</h2><p>A timeline of listings, reservations and confirmed inventory changes.</p></div><span className="catalogue-count"><strong>{events.length}</strong> events</span></div>
    <div className="audit-note"><ShieldCheck size={18}/><span><strong>Audit trail</strong> Events are recorded as actions happen. Stock is deducted only after the requester confirms collection.</span></div>
    <div className="audit-list">{sorted.map(ev=>{const part=parts.find(p=>p.id===ev.part_id);const delta=Number(ev.quantity_delta||0);return <article className="audit-row" key={ev.id}><span className="audit-icon"><Activity size={17}/></span><div className="audit-main"><strong>{ev.event_type.replaceAll('_',' ')}</strong><p>{part?.name||ev.details?.name||'Inventory item'} {ev.details?.quantity?`· ${ev.details.quantity} units`:''}</p><small>{new Date(ev.created_at).toLocaleString()}</small></div><span className={`delta ${delta<0?'negative':delta>0?'positive':''}`}>{delta>0?'+':''}{delta!==0?delta:'—'}</span></article>})}</div>
  </div>;
}
