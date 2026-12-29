export function getReservedQuantity(reservations, partId) {
  return reservations
    .filter(item => item.part_id === partId && ['reserved', 'collected'].includes(item.status))
    .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}
export function getAvailableQuantity(part, reservations) {
  return Math.max(0, Number(part.quantity || 0) - getReservedQuantity(reservations, part.id));
}
export function canReserve(part, reservations, quantity) {
  return Number.isInteger(Number(quantity)) && Number(quantity) > 0 &&
    getAvailableQuantity(part, reservations) >= Number(quantity);
}
