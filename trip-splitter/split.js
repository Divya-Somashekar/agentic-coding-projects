// Splits a bill in cents. Left-over cents go to the first people in the list.
export function splitBill(totalCents, names) {
  if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('Enter an amount above zero');
  if (names.length === 0) throw new Error('Add at least one person');

  const share = Math.floor(totalCents / names.length);
  const leftOver = totalCents % names.length;
  return names.map((name, i) => ({ name, cents: share + (i < leftOver ? 1 : 0) }));
}
