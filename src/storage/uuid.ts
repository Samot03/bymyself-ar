// UUIDs for Audit, Answer and EvaluatedClause (data dictionary: id is a UUID).
// Version 7 UUIDs start with a timestamp, so records sort in creation order: the clauses of a report
// come back from IndexedDB in the order the report was generated, with no extra "order" field.

function aleatorios(n: number): Uint8Array {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}

/** RFC 9562 UUIDv7. `ms` lets a batch get increasing timestamps (ms, ms + 1, ...). */
export function uuidv7(ms: number = Date.now()): string {
  const b = aleatorios(16);
  let t = ms;
  for (let i = 5; i >= 0; i--) {
    b[i] = t % 256;
    t = Math.floor(t / 256);
  }
  b[6] = (b[6] & 0x0f) | 0x70; // version 7
  b[8] = (b[8] & 0x3f) | 0x80; // variant
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
