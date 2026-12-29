import { Package, HeartHandshake, Recycle, ArrowUpRight, Clock3 } from '../components/Icons';
import PartCard from '../components/PartCard';
import Badge from '../components/Badge';
import { getAvailableQuantity } from '../lib/inventory';
export default function Overview({ parts,reservations,events,onOpenPart,setPage }) {
  const available = parts.reduce((sum,p)=>sum+getAvailableQuantity(p,reservations),0);
  const active = reservations.filter(r=>['reserved','collected'].includes(r.status)).length;
  const confirmed = reservations.filter(r=>r.status==='confirmed').reduce((s,r)=>s+r.quantity,0);
  return <div className="page-content">
    <section className="welcome-banner"><div><span className="eyebrow light">COMMUNITY REUSE NETWORK</span><h2>Good parts deserve<br/>a second life.</h2><p>Share surplus stock, find what your repair needs, and keep useful materials moving.</p><button className="button button-light" onClick={()=>setPage('catalogue')}>Explore parts <ArrowUpRight size={16}/></button></div><div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-box"><Recycle size={76}/><span>reuse<br/>more</span></div><div className="floating-tag tag-a"><Package size={16}/> Parts shared</div><div className="floating-tag tag-b"><HeartHandshake size={16}/> Community first</div></div></section>
    <div className="stats-grid">
      <Stat icon={Package} label="Parts available" value={available.toLocaleString()} detail={`${parts.length} active listings`} tone="mint"/>
      <Stat icon={HeartHandshake} label="Active reservations" value={active} detail="Being coordinated" tone="lavender"/>
      <Stat icon={Recycle} label="Parts recirculated" value={confirmed} detail="Confirmed handoffs" tone="peach"/>
    </div>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">FRESH FROM THE WORKBENCH</span><h2>Recently listed</h2></div><button className="text-button" onClick={()=>setPage('catalogue')}>View catalogue <ArrowUpRight size={16}/></button></div>
      <div className="parts-grid">{parts.slice(0,3).map(part=><PartCard key={part.id} part={part} reservations={reservations} onOpen={()=>onOpenPart(part)}/>)}</div>
    </section>
    <section className="section-block lower-grid"><div className="activity-panel"><div className="section-heading"><div><span className="eyebrow">LATEST UPDATES</span><h2>Community activity</h2></div><button className="text-button" onClick={()=>setPage('activity')}>See all <ArrowUpRight size={15}/></button></div>
      {events.slice(0,3).map(ev=><div className="mini-event" key={ev.id}><span className="event-icon"><Clock3 size={16}/></span><div><strong>{eventLabel(ev)}</strong><small>{new Date(ev.created_at).toLocaleDateString()}</small></div></div>)}
    </div><div className="impact-card"><span className="impact-icon"><Recycle size={22}/></span><h3>Small parts.<br/>Big impact.</h3><p>Every component reused is a resource that stays in the community.</p><Badge tone="green">Reuse over replacement</Badge></div></section>
  </div>;
}
function Stat({icon:Icon,label,value,detail,tone}){return <article className="stat-card"><span className={`stat-icon ${tone}`}><Icon size={19}/></span><div><small>{label}</small><strong>{value}</strong><p>{detail}</p></div></article>}
function eventLabel(e){return e.event_type.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}
