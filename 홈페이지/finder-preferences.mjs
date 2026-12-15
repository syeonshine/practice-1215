export const SEAT_LABELS = {table: '입식', floor: '좌식'};

export function normalizeSeat(seat) {
  return Object.hasOwn(SEAT_LABELS, seat) ? seat : '';
}
