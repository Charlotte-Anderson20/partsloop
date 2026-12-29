import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Package } from '../components/Icons';
import PartCard from '../components/PartCard';
export default function Catalogue({parts,reservations,onOpenPart}) {
  const [query,setQuery]=useState(''); const [category,setCategory]=useState('All categories'); const [condition,setCondition]=useState('All conditions');
  const filtered=useMemo(()=>parts.filter(p=>{
    const hay=[p.name,p.category,p.compatibility,p.description,p.location].join(' ').toLowerCase();
    return hay.includes(query.toLowerCase())&&(category==='All categories'||p.category===category)&&(condition==='All conditions'||p.condition===condition);
  }),[parts,query,category,condition]);
  const categories=['All categories',...new Set(parts.map(p=>p.category))];
  return <div className="page-content"><div className="catalogue-intro"><div><span className="eyebrow">COMMUNITY INVENTORY</span><h2>Find your next fix.</h2><p>Browse reusable parts shared by repair shops and maker spaces.</p></div><span className="catalogue-count"><strong>{filtered.length}</strong> listings</span></div>
    <div className="filter-bar"><label className="catalogue-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by part, model, connector or location..."/></label><label className="filter-select"><SlidersHorizontal size={16}/><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label><label className="filter-select"><select value={condition} onChange={e=>setCondition(e.target.value)}>{['All conditions','New surplus','Tested working','Used - working','For repair','Untested'].map(x=><option key={x}>{x}</option>)}</select></label></div>
    {filtered.length?<div className="parts-grid">{filtered.map(part=><PartCard key={part.id} part={part} reservations={reservations} onOpen={()=>onOpenPart(part)}/>)}</div>:<div className="empty-state"><span><Package size={26}/></span><h3>No matching parts yet</h3><p>Try another search term or clear a filter.</p><button className="button button-secondary" onClick={()=>{setQuery('');setCategory('All categories');setCondition('All conditions')}}>Clear filters</button></div>}
  </div>;
}
