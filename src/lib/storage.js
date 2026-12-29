import { initialParts, initialReservations, initialEvents, demoUser } from './demoData';
const KEY = 'partsloop-demo-v1';
export function loadDemoState() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* use fixtures when storage is unavailable */ }
  return { parts: initialParts, reservations: initialReservations, events: initialEvents, user: demoUser };
}
export function saveDemoState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private browsing may block storage */ }
}
export function resetDemoState() {
  const fresh = { parts: initialParts, reservations: initialReservations, events: initialEvents, user: demoUser };
  saveDemoState(fresh);
  return fresh;
}
