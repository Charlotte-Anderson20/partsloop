
import { useState } from 'react';

const statusLabels = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  ready_for_collection: 'Ready for collection',
  collected: 'Awaiting requester confirmation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function Reservations({
  reservations = [],
  parts = [],
  currentUser,
  onUpdate,
}) {
  const [tab, setTab] = useState('received');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const received = reservations.filter(
    r => r.owner_id === currentUser?.id
  );

  const requested = reservations.filter(
    r => r.requester_id === currentUser?.id
  );

  const visible = tab === 'received' ? received : requested;

  const changeStatus = async (reservation, status) => {
    setError('');
    setBusyId(reservation.id);

    try {
      await onUpdate(reservation.id, status);
    } catch (err) {
      setError(err.message || 'Could not update reservation.');
    } finally {
      setBusyId(null);
    }
  };

  const getActions = reservation => {
    const isOwner = reservation.owner_id === currentUser?.id;
    const isRequester = reservation.requester_id === currentUser?.id;

    if (isOwner && reservation.status === 'pending') {
      return (
        <>
          <button
            className="button button-primary"
            disabled={busyId === reservation.id}
            onClick={() => changeStatus(reservation, 'approved')}
          >
            Approve
          </button>
          <button
            className="button"
            disabled={busyId === reservation.id}
            onClick={() => changeStatus(reservation, 'rejected')}
          >
            Reject
          </button>
        </>
      );
    }

    if (isOwner && reservation.status === 'approved') {
      return (
        <button
          className="button button-primary"
          disabled={busyId === reservation.id}
          onClick={() =>
            changeStatus(reservation, 'ready_for_collection')
          }
        >
          Mark ready for collection
        </button>
      );
    }

    if (isOwner && reservation.status === 'ready_for_collection') {
      return (
        <button
          className="button button-primary"
          disabled={busyId === reservation.id}
          onClick={() => changeStatus(reservation, 'collected')}
        >
          Confirm handover
        </button>
      );
    }

    if (isRequester && reservation.status === 'collected') {
      return (
        <button
          className="button button-primary"
          disabled={busyId === reservation.id}
          onClick={() => changeStatus(reservation, 'completed')}
        >
          Confirm receipt
        </button>
      );
    }

    if (
      isRequester &&
      ['pending', 'approved', 'ready_for_collection'].includes(
        reservation.status
      )
    ) {
      return (
        <button
          className="button"
          disabled={busyId === reservation.id}
          onClick={() => changeStatus(reservation, 'cancelled')}
        >
          Cancel request
        </button>
      );
    }

    return null;
  };

  return (
    <section className="reservations-page">
      <div className="reservation-tabs">
        <button
          className={tab === 'received' ? 'active' : ''}
          onClick={() => setTab('received')}
        >
          Received ({received.length})
        </button>

        <button
          className={tab === 'requested' ? 'active' : ''}
          onClick={() => setTab('requested')}
        >
          My requests ({requested.length})
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      {visible.length === 0 ? (
        <div className="empty-state">
          <h3>No reservations yet</h3>
          <p>
            {tab === 'received'
              ? 'Requests for your listed parts will appear here.'
              : 'Reservations you make will appear here.'}
          </p>
        </div>
      ) : (
        <div className="reservation-list">
          {visible.map(reservation => {
            const part = parts.find(
              p => p.id === reservation.part_id
            );

            return (
              <article
                className="reservation-card"
                key={reservation.id}
              >
                <div className="reservation-card-header">
                  <div>
                    <span className="eyebrow">
                      RESERVATION
                    </span>
                    <h3>{part?.name || 'Part listing unavailable'}</h3>
                  </div>

                  <span
                    className={`reservation-status ${reservation.status}`}
                  >
                    {statusLabels[reservation.status] ||
                      reservation.status}
                  </span>
                </div>

                <div className="reservation-info">
                  <p>
                    <strong>Quantity:</strong> {reservation.quantity}
                  </p>
                  <p>
                    <strong>Requested:</strong>{' '}
                    {new Date(reservation.created_at).toLocaleString()}
                  </p>
                  {reservation.note && (
                    <p>
                      <strong>Note:</strong> {reservation.note}
                    </p>
                  )}
                  {part?.location && (
                    <p>
                      <strong>Collection location:</strong>{' '}
                      {part.location}
                    </p>
                  )}
                </div>

                <div className="reservation-actions">
                  {busyId === reservation.id && (
                    <span>Updating…</span>
                  )}
                  {getActions(reservation)}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
