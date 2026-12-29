import { useState } from 'react';
import Modal from './Modal';
import Badge from './Badge';
import { MapPin, Package, ShieldCheck } from './Icons';
import { getAvailableQuantity } from '../lib/inventory';
import { scoreCompatibility } from '../lib/compatibility';

export function AddPartModal({ onClose, onSave }) {
  const [form,setForm] = useState({ name:'', category:'Electronics', condition:'Tested working', quantity:1, compatibility:'', description:'', location:'Northside Repair Lab' });
  const [error,setError] = useState('');
  const change = e => setForm({...form,[e.target.name]:e.target.value});
  const submit = async e => { e.preventDefault(); if (!form.name.trim() || !form.location.trim() || Number(form.quantity)<1) return setError('Add a part name, collection location and a quantity of at least 1.'); try { await onSave({...form,quantity:Number(form.quantity)}); onClose(); } catch(err) { setError(err.message || 'Could not save this listing.'); } };
  return <Modal title="List surplus parts" onClose={onClose}>
    <form className="form-stack" onSubmit={submit}>
      <p className="form-intro">Share useful stock with nearby repairers and makers. Avoid including private home addresses.</p>
      <label>Part name<input name="name" value={form.name} onChange={change} placeholder="e.g. 12V DC adapter" required maxLength="100"/></label>
      <div className="form-row"><label>Category<select name="category" value={form.category} onChange={change}>{['Electronics','Power','Mechanical','Computer','Hardware','Appliance','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Condition<select name="condition" value={form.condition} onChange={change}>{['New surplus','Tested working','Used - working','For repair','Untested'].map(x=><option key={x}>{x}</option>)}</select></label></div>
      <label>Available quantity<input name="quantity" type="number" min="1" value={form.quantity} onChange={change} required/></label>
      <label>Compatibility details<textarea name="compatibility" value={form.compatibility} onChange={change} placeholder="Model numbers, dimensions, connectors, ratings..."/></label>
      <label>Description<textarea name="description" value={form.description} onChange={change} placeholder="What should a requester know?"/></label>
      <label>Public collection location<input name="location" value={form.location} onChange={change} required placeholder="Workshop or maker space name"/></label>
      {error && <p className="form-error">{error}</p>}
      <button className="button button-primary button-full" type="submit"><Package size={17}/> Publish listing</button>
    </form>
  </Modal>;
}

export function PartDetailModal({ part, reservations, onClose, onReserve, currentUser }) {
  const [quantity,setQuantity] = useState(1);
  const [note,setNote] = useState('');
  const [request,setRequest] = useState('');
  const [message,setMessage] = useState('');
  const available = getAvailableQuantity(part,reservations);
  const match = scoreCompatibility(part,{category:part.category,terms:request,compatibility:request});
  const own = part.owner_id === currentUser?.id;
  const submit = async e => { e.preventDefault(); try { await onReserve(part,quantity,note); setMessage('Reservation request created. The owner can now coordinate collection.'); } catch(err) { setMessage(err.message || 'Could not reserve this quantity.'); } };
  return <Modal title="Part details" onClose={onClose}>
    <div className="detail-content">
      <div className="detail-hero"><span className="detail-icon"><Package size={30}/></span><Badge tone={available>0?'green':'neutral'}>{available>0?`${available} available`:'Currently reserved'}</Badge></div>
      <h3 className="detail-name">{part.name}</h3><p className="detail-description">{part.description || 'No additional description provided.'}</p>
      <div className="detail-grid"><div><small>CONDITION</small><strong>{part.condition}</strong></div><div><small>CATEGORY</small><strong>{part.category}</strong></div><div><small>COLLECTION</small><strong><MapPin size={14}/>{part.location}</strong></div><div><small>QUANTITY</small><strong>{part.quantity} listed</strong></div></div>
      <div className="compat-box"><div className="compat-title"><ShieldCheck size={17}/> Compatibility notes</div><p>{part.compatibility || 'No compatibility details provided. Ask the owner before collection.'}</p></div>
      {!own && <form className="request-box" onSubmit={submit}>
        <h4>Check potential compatibility</h4><label>What model or requirement are you matching?<input value={request} onChange={e=>setRequest(e.target.value)} placeholder="e.g. 12V 5.5mm connector"/></label>
        {request && <div className="match-result"><strong>{match.confidence} · {match.score}% text signal</strong><p>{match.reasons.length?match.reasons.join(' · '):'Not enough matching details yet.'}</p><small>{match.uncertainty}</small></div>}
        <label>Quantity to reserve<input type="number" min="1" max={available} value={quantity} onChange={e=>setQuantity(e.target.value)} disabled={!available}/></label>
        <label>Message to owner <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional collection note"/></label>
        {message && <p className="form-success">{message}</p>}
        <button className="button button-primary button-full" disabled={!available || Number(quantity)>available || Number(quantity)<1}><Package size={16}/> Request reservation</button>
      </form>}
      {own && <div className="owner-note">This is your listing. You can manage incoming requests from Reservations.</div>}
    </div>
  </Modal>;
}
