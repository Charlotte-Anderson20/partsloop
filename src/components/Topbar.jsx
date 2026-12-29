import { Menu, Search, Plus, Bell } from './Icons';
export default function Topbar({ title, subtitle, onAdd, onMenu, query, setQuery, showSearch = false }) {
  return <header className="topbar">
    <div className="topbar-heading"><button className="mobile-menu icon-button" onClick={onMenu} aria-label="Open menu"><Menu size={20}/></button><div><h1>{title}</h1><p>{subtitle}</p></div></div>
    <div className="topbar-actions">
      {showSearch && <label className="top-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search parts..." /></label>}
      <button className="icon-button notification" aria-label="Notifications"><Bell size={18}/><i/></button>
      <button className="button button-primary button-small" onClick={onAdd}><Plus size={17}/> <span>List a part</span></button>
    </div>
  </header>;
}
