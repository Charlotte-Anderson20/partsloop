
import { supabase, isSupabaseConfigured } from './supabase';

export { isSupabaseConfigured };

// -----------------------------
// AUTHENTICATION
// -----------------------------

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) throw error;
  return data;
}

export async function signUp(email, password, displayName) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        display_name: displayName.trim(),
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// -----------------------------
// LOAD DATABASE DATA
// -----------------------------

export async function loadRemoteData() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('Please sign in first.');

  const [parts, reservations, events, profile] = await Promise.all([
    supabase
      .from('parts')
      .select('*')
      .order('created_at', { ascending: false }),

    supabase
      .from('reservations')
      .select('*')
      .order('created_at', { ascending: false }),

    supabase
      .from('inventory_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100),

    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single(),
  ]);

  for (const result of [parts, reservations, events, profile]) {
    if (result.error) throw result.error;
  }

  return {
    parts: parts.data,
    reservations: reservations.data,
    events: events.data,
    user: profile.data,
  };
}

// -----------------------------
// CREATE PART LISTING
// -----------------------------

export async function createRemotePart(part) {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error('Please sign in first.');

  const { data, error } = await supabase
    .from('parts')
    .insert({
      ...part,
      owner_id: user.id,
    })
    .select()
    .single();

  if (error) throw error;

  const { error: eventError } = await supabase
    .from('inventory_events')
    .insert({
      part_id: data.id,
      actor_id: user.id,
      event_type: 'part_listed',
      quantity_delta: Number(part.quantity),
      details: {
        name: part.name,
      },
    });

  if (eventError) {
    console.error('Inventory event could not be recorded:', eventError);
  }

  return data;
}

// -----------------------------
// CREATE RESERVATION
// -----------------------------

export async function reserveRemote(partId, quantity, note = '') {
  const amount = Number(quantity);

  if (!Number.isInteger(amount) || amount < 1) {
    throw new Error('Reservation quantity must be a positive whole number.');
  }

  const { data, error } = await supabase.rpc(
    'create_part_reservation',
    {
      p_part_id: partId,
      p_quantity: amount,
      p_note: note.trim() || '',
    }
  );

  if (error) throw error;
  return data;
}

// -----------------------------
// UPDATE RESERVATION STATUS
// -----------------------------

export async function updateRemoteReservation(id, status) {
  const allowedStatuses = [
    'pending',
    'approved',
    'rejected',
    'ready_for_collection',
    'collected',
    'completed',
    'cancelled',
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error(`Invalid reservation status: ${status}`);
  }

  const { data, error } = await supabase.rpc(
    'update_part_reservation',
    {
      p_reservation_id: id,
      p_new_status: status,
    }
  );

  if (error) throw error;

  return data;
}