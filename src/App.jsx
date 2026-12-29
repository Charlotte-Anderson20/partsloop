import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import { AddPartModal, PartDetailModal } from "./components/PartModal";
import Overview from "./pages/Overview";
import Catalogue from "./pages/Catalogue";
import Reservations from "./pages/Reservations";
import ActivityPage from "./pages/Activity";
import Auth from "./pages/Auth";
import { loadDemoState, saveDemoState, resetDemoState } from "./lib/storage";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import {
  loadRemoteData,
  createRemotePart,
  reserveRemote,
  updateRemoteReservation,
  signIn,
  signUp,
  signOut,
} from "./lib/api";
import {
  Menu,
  RotateCcw,
  LogOut,
  ChevronDown,
  Wrench,
} from "./components/Icons";

const pageMeta = {
  overview: ["Overview", "Your community parts exchange at a glance."],
  catalogue: [
    "Parts catalogue",
    "Find compatible surplus parts shared by the community.",
  ],
  reservations: ["Reservations", "Keep every handoff clear and accountable."],
  activity: ["Activity log", "A transparent history of inventory changes."],
};
export default function App() {
  const [state, setState] = useState(() => loadDemoState());
  const [page, setPage] = useState("overview");
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState("");
  const demo = !isSupabaseConfigured;
  const currentUser = demo
    ? state.user
    : session?.user
    ? {
        id: session.user.id,
        display_name: session.user.user_metadata?.display_name || "Member",
      }
    : null;

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const data = await loadRemoteData();
      setState(data);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      if (data.session) await refresh();
      setLoading(false);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, next) => {
      setSession(next);
      if (next) await refresh();
    });
    return () => subscription.unsubscribe();
  }, [refresh]);
  useEffect(() => {
    if (demo) saveDemoState(state);
  }, [state, demo]);

  const handleLogout = async () => {
    try {
      await signOut();
      setSession(null);
      setState({ parts: [], reservations: [], events: [], user: null });
      setPage("overview");
    } catch (error) {
      setError(error.message || "Could not sign out.");
    }
  };

  const addPart = async (part) => {
    if (demo) {
      const item = {
        ...part,
        id: `p-${Date.now()}`,
        owner_id: state.user.id,
        created_at: new Date().toISOString(),
      };
      setState((s) => ({
        ...s,
        parts: [item, ...s.parts],
        events: [
          {
            id: `e-${Date.now()}`,
            part_id: item.id,
            actor_id: s.user.id,
            event_type: "part_listed",
            quantity_delta: item.quantity,
            details: { name: item.name },
            created_at: new Date().toISOString(),
          },
          ...s.events,
        ],
      }));
    } else {
      await createRemotePart({ ...part, owner_id: currentUser.id });
      await refresh();
    }
  };
  const reserve = async (part, quantity, note) => {
    if (demo) {
      if (part.owner_id === state.user.id)
        throw new Error("You cannot reserve your own listing.");
      const held = state.reservations
        .filter(
          (r) =>
            r.part_id === part.id &&
            ["reserved", "collected"].includes(r.status)
        )
        .reduce((s, r) => s + r.quantity, 0);
      if (
        !Number.isInteger(Number(quantity)) ||
        quantity < 1 ||
        part.quantity - held < Number(quantity)
      )
        throw new Error("Not enough available stock for that quantity.");
      const id = `r-${Date.now()}`;
      setState((s) => ({
        ...s,
        reservations: [
          {
            id,
            part_id: part.id,
            requester_id: s.user.id,
            owner_id: part.owner_id,
            quantity: Number(quantity),
            status: "reserved",
            note,
            created_at: new Date().toISOString(),
          },
          ...s.reservations,
        ],
        events: [
          {
            id: `e-${Date.now()}`,
            part_id: part.id,
            actor_id: s.user.id,
            event_type: "reservation_created",
            quantity_delta: 0,
            details: { quantity: Number(quantity) },
            created_at: new Date().toISOString(),
          },
          ...s.events,
        ],
      }));
    } else {
      await reserveRemote(part.id, quantity, note);
      await refresh();
    }
  };
  const updateReservation = async (id, status) => {
    if (demo) {
      const target = state.reservations.find((r) => r.id === id);
      if (!target) throw new Error("Reservation not found.");
      if (status === "collected" && target.owner_id !== state.user.id)
        throw new Error("Only the owner can mark collection.");
      if (
        status === "confirmed" &&
        (target.requester_id !== state.user.id || target.status !== "collected")
      )
        throw new Error("Only the requester can confirm after collection.");
      if (status === "confirmed") {
        setState((s) => ({
          ...s,
          parts: s.parts.map((p) =>
            p.id === target.part_id
              ? { ...p, quantity: p.quantity - target.quantity }
              : p
          ),
          reservations: s.reservations.map((r) =>
            r.id === id ? { ...r, status } : r
          ),
          events: [
            {
              id: `e-${Date.now()}`,
              part_id: target.part_id,
              actor_id: s.user.id,
              reservation_id: id,
              event_type: "reservation_confirmed",
              quantity_delta: -target.quantity,
              details: { quantity: target.quantity },
              created_at: new Date().toISOString(),
            },
            ...s.events,
          ],
        }));
        return;
      }
      setState((s) => ({
        ...s,
        reservations: s.reservations.map((r) =>
          r.id === id ? { ...r, status } : r
        ),
        events: [
          {
            id: `e-${Date.now()}`,
            part_id: target.part_id,
            actor_id: s.user.id,
            reservation_id: id,
            event_type: `reservation_${status}`,
            quantity_delta: 0,
            details: { quantity: target.quantity },
            created_at: new Date().toISOString(),
          },
          ...s.events,
        ],
      }));
    } else {
      await updateRemoteReservation(id, status);
      await refresh();
    }
  };
  const content = useMemo(
    () => ({
      overview: (
        <Overview
          parts={state.parts}
          reservations={state.reservations}
          events={state.events}
          onOpenPart={setSelected}
          setPage={setPage}
        />
      ),
      catalogue: (
        <Catalogue
          parts={state.parts}
          reservations={state.reservations}
          onOpenPart={setSelected}
        />
      ),
      reservations: (
        <Reservations
          reservations={state.reservations}
          parts={state.parts}
          currentUser={currentUser}
          onUpdate={updateReservation}
        />
      ),
      activity: <ActivityPage events={state.events} parts={state.parts} />,
    }),
    [state, currentUser]
  );
  if (loading)
    return (
      <div className="loading-screen">
        <span className="brand-mark">
          <Wrench />
        </span>
        <p>Preparing your workspace…</p>
      </div>
    );
  if (!demo && !session) return <Auth onSignIn={signIn} onSignUp={signUp} />;
  const [title, subtitle] = pageMeta[page];
  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        onAdd={() => setAddOpen(true)}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
        profile={state.user}
        user={session?.user}
        onLogout={handleLogout}
      />
      <main className="main-area">
        <Topbar
          title={title}
          subtitle={subtitle}
          onAdd={() => setAddOpen(true)}
          onMenu={() => setMobileOpen(true)}
          query={query}
          setQuery={setQuery}
          showSearch={false}
        />
        {error && <div className="global-error">{error}</div>}
        {demo && (
          <div className="demo-strip">
            <span className="demo-pulse" /> Demo mode · Changes stay in this
            browser{" "}
            <button onClick={() => setState(resetDemoState())}>
              <RotateCcw size={13} /> Reset demo data
            </button>
          </div>
        )}
        {content[page]}
        <footer className="app-footer">
          <span>© 2026 PartsLoop</span>
          <span>
            Built for circular repair communities{" "}
            <span className="footer-heart">♥</span>
          </span>
        </footer>
      </main>
      {addOpen && (
        <AddPartModal onClose={() => setAddOpen(false)} onSave={addPart} />
      )}
      {selected && (
        <PartDetailModal
          part={selected}
          reservations={state.reservations}
          currentUser={currentUser}
          onClose={() => setSelected(null)}
          onReserve={reserve}
        />
      )}
    </div>
  );
}
