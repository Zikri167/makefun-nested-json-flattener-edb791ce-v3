// Perata JSON bersarang jadi CSV kolom bertitik; sengaja ramping biar start dinginnya ringan.
let readFileSync, openSync, writeSync, readdirSync;
if (process.getBuiltinModule) {
  process.getBuiltinModule('node:v8').setFlagsFromString('--no-opt --max-semi-space-size=128');
  ({ readFileSync, openSync, writeSync, readdirSync } = process.getBuiltinModule('node:fs'));
} else {
  (await import('node:v8')).setFlagsFromString('--no-opt --max-semi-space-size=128');
  ({ readFileSync, openSync, writeSync, readdirSync } = await import('node:fs'));
}

const argv = process.argv;
let inPath = argv[2];
let outPath = argv[3];
if (!inPath) {
  const name = readdirSync('/input')[0];
  inPath = '/input/' + name;
  outPath = '/output/' + name.slice(0, -3) + '.out';
}
const rows = JSON.parse(readFileSync(inPath, 'utf8'));

const NEED = /[",\r\n]/;
function quote(s) {
  if (!NEED.test(s)) return s;
  return s.indexOf('"') < 0 ? '"' + s + '"' : '"' + s.replaceAll('"', '""') + '"';
}

const root = { c: Object.create(null), col: -1, parent: null, key: '' };
const colNames = [];
const colByName = Object.create(null);
const cells = [];
const rowStart = new Array(rows.length + 1);

function walk(obj, node) {
  for (const k in obj) {
    const v = obj[k];
    let child = node.c[k];
    if (child === undefined) {
      child = { c: null, col: -1, parent: node, key: k };
      node.c[k] = child;
    }
    const t = typeof v;
    if (t === 'string') {
      if (child.col < 0) register(child);
      cells.push(child.col, NEED.test(v) ? (v.indexOf('"') < 0 ? '"' + v + '"' : '"' + v.replaceAll('"', '""') + '"') : v);
    } else if (t === 'number') {
      if (child.col < 0) register(child);
      cells.push(child.col, '' + v);
    } else if (t === 'object') {
      if (v === null) {
        if (child.col < 0) register(child);
        cells.push(child.col, '');
      } else if (Array.isArray(v)) {
        if (child.col < 0) register(child);
        const js = JSON.stringify(v); cells.push(child.col, v.length > 1 ? '"' + js.replaceAll('"', '""') + '"' : v.length === 0 ? '[]' : quote(js));
      } else {
        if (child.c === null) child.c = Object.create(null);
        walk(v, child);
      }
    } else {
      if (child.col < 0) register(child);
      cells.push(child.col, v ? 'true' : 'false');
    }
  }
}
function register(child) {
  let name = child.key;
  for (let p = child.parent; p.parent !== null; p = p.parent) name = p.key + '.' + name;
  let col = colByName[name];
  if (col === undefined) {
    col = colNames.length;
    colByName[name] = col;
    colNames.push(name);
  }
  child.col = col;
}

for (let i = 0; i < rows.length; i++) {
  rowStart[i] = cells.length;
  walk(rows[i], root);
}
rowStart[rows.length] = cells.length;

const ncols = colNames.length;
const sorted = colNames.slice().sort();
const perm = new Array(ncols);
for (let i = 0; i < ncols; i++) perm[colByName[sorted[i]]] = i;

// Dari sini urutan kolom final dipakai untuk menulis baris; isi selnya sudah siap pakai.
const fd = openSync(outPath, 'w');
let buf = sorted.map(quote).join(',') + '\n';
const avgCells = rows.length ? cells.length / 2 / rows.length : 0;
if (avgCells * 16 < ncols) {
  // Sparse: sort each row's cells by column, fill gaps with comma runs.
  const runs = [];
  const pos = [];
  const txt = [];
  for (let r = 0; r < rows.length; r++) {
    const a = rowStart[r], b = rowStart[r + 1], n = (b - a) / 2;
    pos.length = n; txt.length = n;
    for (let j = 0; j < n; j++) { pos[j] = perm[cells[a + j * 2]]; txt[j] = cells[a + j * 2 + 1]; }
    for (let i = 1; i < n; i++) {
      const p = pos[i], s = txt[i];
      let j = i - 1;
      while (j >= 0 && pos[j] > p) { pos[j + 1] = pos[j]; txt[j + 1] = txt[j]; j--; }
      pos[j + 1] = p; txt[j + 1] = s;
    }
    const parts = [];
    let prev = -1;
    for (let i = 0; i < n; i++) {
      const gap = pos[i] - prev - 1 + (prev < 0 ? 0 : 1);
      if (gap) parts.push(runs[gap] ?? (runs[gap] = ','.repeat(gap)));
      parts.push(txt[i]);
      prev = pos[i];
    }
    const tailGap = n ? ncols - 1 - prev : (ncols > 0 ? ncols - 1 : 0);
    if (tailGap) parts.push(runs[tailGap] ?? (runs[tailGap] = ','.repeat(tailGap)));
    const line = parts.join('');
    buf += line + '\n';
    if (buf.length > 67108864) { writeSync(fd, buf); buf = ''; }
  }
} else {
  const dense = new Array(ncols);
  for (let r = 0; r < rows.length; r++) {
    dense.fill('');
    for (let j = rowStart[r]; j < rowStart[r + 1]; j += 2) dense[perm[cells[j]]] = cells[j + 1];
    buf += dense.join(',') + '\n';
    if (buf.length > 67108864) { writeSync(fd, buf); buf = ''; }
  }
}
if (buf) writeSync(fd, buf);
process.exit(0);
