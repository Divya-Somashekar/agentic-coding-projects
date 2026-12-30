const FREE_DAYS = 2;
const CENTS_PER_DAY = { book: 20, magazine: 20, dvd: 100 };
const MAX_FINE = { member: 500, guest: 1000 };

// Returns the late fine in cents. Children pay half.
export function fine(daysLate, item, isMember, isChild) {
  const perDay = CENTS_PER_DAY[item];
  if (!perDay) throw new Error(`Unknown item: ${item}`);

  const paidDays = Math.max(0, daysLate - FREE_DAYS);
  const amount = paidDays * (isChild ? perDay / 2 : perDay);
  return Math.min(amount, isMember ? MAX_FINE.member : MAX_FINE.guest);
}
