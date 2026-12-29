
import {
  LayoutDashboard,
  Package,
  HeartHandshake,
  Activity,
  Plus,
  Wrench,
  LogOut
} from './Icons';

const links = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "catalogue", label: "Parts catalogue", icon: Package },
  { id: "reservations", label: "Reservations", icon: HeartHandshake },
  { id: "activity", label: "Activity log", icon: Activity },
];

export default function Sidebar({
  page,
  setPage,
  onAdd,
  mobileOpen,
  closeMobile,
  profile,
  user,
  onLogout,
}) {
  const fullName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email ||
    'User';

  const organization =
    profile?.organization ||
    'PartsLoop Member';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          onClick={closeMobile}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <Wrench size={19} />
          </span>
          <span>
            parts<span>loop</span>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {links.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-link ${page === id ? "active" : ""}`}
              onClick={() => {
                setPage(id);
                closeMobile();
              }}
            >
              <Icon size={18} />
              {label}
              {id === "reservations" && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-tip">
          <div className="tip-icon">
            <SparklesIcon />
          </div>
          <strong>Give parts a second life</strong>
          <p>
            Every shared component is one less part sent to waste.
          </p>
          <button onClick={onAdd}>
            List surplus <Plus size={14} />
          </button>
        </div>

        <div className="sidebar-footer">
          <span className="avatar">
            {initials || 'U'}
          </span>

          <span className="sidebar-user-info">
            <strong>{fullName}</strong>
            <small>{organization}</small>
          </span>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
    </>
  );
}

function SparklesIcon() {
  return <span className="sparkles">✳</span>;
}
