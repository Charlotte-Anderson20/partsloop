import { MapPin, Package, ArrowUpRight } from './Icons';
import Badge from './Badge';
import { getAvailableQuantity } from '../lib/inventory';
const conditionTone = value => value === 'Tested working' || value === 'New surplus' ? 'green' : value === 'Untested' ? 'amber' : 'blue';
export default function PartCard({ part, reservations, onOpen }) {
  const available = getAvailableQuantity(part, reservations);
  return <button className="part-card" onClick={onOpen} type="button">
    <div className="part-card-top"><span className="part-icon"><Package size={21}/></span><span className="card-arrow"><ArrowUpRight size={17}/></span></div>
    <div className="part-card-title"><h3>{part.name}</h3><Badge tone={conditionTone(part.condition)}>{part.condition}</Badge></div>
    <p className="part-description">{part.description || part.compatibility}</p>
    <div className="part-card-bottom"><span><MapPin size={14}/>{part.location}</span><strong>{available} <small>available</small></strong></div>
  </button>;
}
