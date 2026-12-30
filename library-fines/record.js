// Writes down what fines.js does today. Run it once, before a refactor.
import { writeFileSync } from 'node:fs';
import { fine } from './fines.js';

const rows = [];
for (const item of ['book', 'magazine', 'dvd'])
  for (const member of [true, false])
    for (const child of [true, false])
      for (const daysLate of [0, 1, 2, 3, 7, 12, 13, 27, 28, 52, 53, 200])
        rows.push({ daysLate, item, member, child, cents: fine(daysLate, item, member, child) });

writeFileSync(new URL('recorded.json', import.meta.url), `[\n${rows.map((r) => '  ' + JSON.stringify(r)).join(',\n')}\n]\n`);
console.log(`Recorded ${rows.length} results`);
