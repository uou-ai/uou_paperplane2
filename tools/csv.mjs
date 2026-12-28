import fs from 'node:fs';
export function readCsv(file) {
  const s = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, ''), rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const x = s[i];
    if (q) { if (x === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; }
    else if (x === '\n') { r.push(c.replace(/\r$/, '')); rows.push(r); r = []; c = ''; } else c += x;
  }
  if (c || r.length) { r.push(c.replace(/\r$/, '')); rows.push(r); }
  const [h, ...b] = rows.filter(v => v.some(x => x !== '')); return { head: h || [], rows: b };
}
export function writeCsv(file, head, rows) {
  const e = v => /[",\r\n]/.test(v = String(v ?? '')) ? '"' + v.replace(/"/g, '""') + '"' : v;
  fs.writeFileSync(file, '\ufeff' + [head, ...rows].map(r => r.map(e).join(',')).join('\r\n') + '\r\n');
}
