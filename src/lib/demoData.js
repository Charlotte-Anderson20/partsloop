export const demoUser = { id: 'demo-member', display_name: 'Alex Morgan', organization: 'Northside Repair Lab' };
export const initialParts = [
  { id:'p1', owner_id:'member-2', name:'12V DC power adapter', category:'Power', condition:'Tested working', quantity:8, compatibility:'5.5 x 2.1mm barrel connector, 12V, 2A output', description:'Surplus adapters from a monitor repair batch. Output tested.', location:'Northside Repair Lab', created_at:'2026-12-20T10:00:00Z' },
  { id:'p2', owner_id:'member-3', name:'Arduino Uno compatible board', category:'Electronics', condition:'Used - working', quantity:4, compatibility:'ATmega328P, Uno R3 layout, USB-B', description:'Removed from workshop prototypes. Boards power on.', location:'Riverside Maker Space', created_at:'2026-12-19T10:00:00Z' },
  { id:'p3', owner_id:'member-2', name:'608ZZ skateboard bearings', category:'Mechanical', condition:'New surplus', quantity:24, compatibility:'8mm inner diameter, 22mm outer diameter, 7mm width', description:'Sealed spare bearings from a bulk kit.', location:'Northside Repair Lab', created_at:'2026-12-18T10:00:00Z' },
  { id:'p4', owner_id:'member-4', name:'Laptop cooling fan', category:'Computer', condition:'Untested', quantity:2, compatibility:'Delta BFB series, 5V, 4-pin; check exact model', description:'Recovered from donor laptops. Not tested.', location:'Open Bench Collective', created_at:'2026-12-17T10:00:00Z' },
  { id:'p5', owner_id:'member-3', name:'M3 stainless screw assortment', category:'Hardware', condition:'New surplus', quantity:120, compatibility:'M3 thread, mixed 6–16mm lengths', description:'Sorted small organizer box.', location:'Riverside Maker Space', created_at:'2026-12-16T10:00:00Z' },
  { id:'p6', owner_id:'member-4', name:'Tactile push buttons', category:'Electronics', condition:'Tested working', quantity:30, compatibility:'6 x 6mm PCB momentary switch, through-hole', description:'Desoldered carefully and continuity checked.', location:'Open Bench Collective', created_at:'2026-12-15T10:00:00Z' }
];
export const initialReservations = [
  { id:'r1', part_id:'p1', requester_id:'demo-member', owner_id:'member-2', quantity:2, status:'reserved', note:'For a bench power supply repair.', created_at:'2026-12-21T09:00:00Z' },
  { id:'r2', part_id:'p3', requester_id:'member-3', owner_id:'member-2', quantity:4, status:'collected', note:'For a community bike repair day.', created_at:'2026-12-20T09:00:00Z' }
];
export const initialEvents = [
  { id:'e1', part_id:'p1', actor_id:'member-2', event_type:'part_listed', quantity_delta:8, details:{ name:'12V DC power adapter' }, created_at:'2026-12-20T10:00:00Z' },
  { id:'e2', part_id:'p3', actor_id:'member-2', event_type:'reservation_collected', quantity_delta:0, details:{ quantity:4 }, created_at:'2026-12-20T09:00:00Z' },
  { id:'e3', part_id:'p5', actor_id:'member-3', event_type:'part_listed', quantity_delta:120, details:{ name:'M3 stainless screw assortment' }, created_at:'2026-12-16T10:00:00Z' }
];
