// [07-dic · PROGRAMMATRICE · #120 · D-680] smoke della prima testa: admin.html v1.7.1, «★ Cargar en bloque» e il campo «★ Precio La Lista».
// Le funzioni VERE estratte dallo <script> di admin.html (bloqueLeggi, bloqueGuarda, listaGesto, bloqueHa) girano in un vm con la carta e
// la rete finte. Uso: node smoke_admin_precio_socio_bloque_07DIC2026.mjs [admin.html] [--mut=N]
// Mutanti: 1 il prezzo socio ≥ carta accettato · 2 una chiave nuova a ogni ritento · 3 il nome non trova senza accenti · 4 il bottone senza la leva
//          5 la riga ripetuta accettata · 6 la carta dichiarata diversa accettata
import fs from 'fs'; import vm from 'vm';
const F = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'admin.html';
const MUT = Number((process.argv.find((a) => a.startsWith('--mut=')) || '--mut=0').slice(6));
let html = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n');
const muta = (a, b) => { if (!html.includes(a)) throw new Error('mutante non applicato: ' + a); html = html.replace(a, b); };
if (MUT === 1) muta('if (n >= carta) { r.err =', 'if (false) { r.err =');
if (MUT === 2) muta("r.uid = B.uid[chiave] || (B.uid[chiave] = uuid());", 'r.uid = uuid();');
if (MUT === 3) muta("const bNorm = (s) => String(s || '').toLowerCase().normalize('NFD')", "const bNorm = (s) => String(s || '').toLowerCase()");
if (MUT === 4) muta("const bloqueHa = () => puedeCarta() && (C.all || []).some((p) => Object.prototype.hasOwnProperty.call(p, 'precio_member'));", 'const bloqueHa = () => puedeCarta();');
if (MUT === 5) muta("if (visti[p.id_producto]) {", 'if (false) {');
if (MUT === 6) muta("if (dic !== carta) {", 'if (false) {');
// ✏️ v1.7.2 · 🔴 del banco 19:11: X → Y → X nella stessa pagina. Mutante 7 = la chiave di v1.7.1 (solo prodotto + valore)
// ✏️ v1.7.3 · banco 19:17: le due riletture perse. Mutante 8 = la chiave salvata non si butta (v1.7.2)
if (MUT === 8) muta("for (const k of Object.keys(B.uid)) if (k.indexOf(pref) === 0) delete B.uid[k];", '');
// ✏️ v1.7.4 · banco 19:22. Mutante 9 = si butta solo la chiave della riga (v1.7.3) · mutante 10 = «Ya está así» tolto (la riga uguale parte)
if (MUT === 9) muta("for (const k of Object.keys(B.uid)) if (k.indexOf(pref) === 0) delete B.uid[k];", 'delete B.uid[r.chiave];');
if (MUT === 10) muta("(r.pct ? pctOra === r.pct : (pctOra === null && pmOra === r.socio))) {", 'false) {');
// ✏️ v1.7.5 · banco giro 4 (19:34). Mutante 11 = C.all non prende il valore salvato (v1.7.4) · mutante 12 = nessun «in dubbio» dopo un errore
if (MUT === 11) muta("if (q.id_producto === r.p.id_producto) { q.precio_member = r.socio; q.descuento_pct = r.pct || null; q.pm_dubbio = false; }", '{}');
if (MUT === 12) muta("if (q.id_producto === r.p.id_producto) q.pm_dubbio = true;", '{}');
if (MUT === 7) muta("JSON.stringify(r.valor) + '|da:' + (Number(p.precio_member) > 0 ? Number(p.precio_member) : '') + '/' + (Number(p.descuento_pct) > 0 ? Number(p.descuento_pct) : '');", 'JSON.stringify(r.valor);');
const ver = (html.match(/<div id="ver">([^<]+)<\/div>/) || [])[1];
const script = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>', html.indexOf('<script>')));
let v = 0, r = 0;
const ok = (n, c, x) => { if (c) v++; else { r++; console.log('ROSSO', n, String(JSON.stringify(x)).slice(0, 300)); } };
ok('preparazione: id="ver" = admin v1.7.5', ver === 'admin v1.7.5', ver);
try { new vm.Script(script); ok('lo <script> compila', true); } catch (e) { ok('lo <script> compila', false, e.message); }
// le funzioni dal testo vero: da «const B = {» fino a «async function cartaSalva»
const da = script.indexOf('const B = { aperto:false'), a = script.indexOf('async function cartaSalva');
const pezzo = script.slice(da, a).replace(/document\.getElementById\('cartaApp'\)\.addEventListener[^\n]*\n/, '');
const lg0 = script.indexOf('const listaHa = (p)'), lg1 = script.indexOf('const B = { aperto:false');
const pezzoLista = script.slice(lg0, lg1);
const CE = script.match(/const CARTA_ERR = \{[\s\S]*?\};\n/)[0];
let n = 0; const rete = []; let risposte = [];
const ctx = { console, JSON, Math, Number, String, Object, Array, Promise,
  uuid: () => 'uid-' + (++n), clp: (x) => '$' + Math.round(x).toLocaleString('es-CL'), esc: (s) => String(s), toast: () => {}, cartaPinta: () => {}, cartaCarica: async () => {},
  puedeCarta: () => true, SES: { pin: '1234' }, LOCAL: 'BKS',
  post: async (p, body) => { rete.push(JSON.parse(JSON.stringify(body))); return risposte.length ? risposte.shift() : { status: 200, j: { ok: true, ya: false } }; },
  document: { getElementById: (id) => ctx._dom[id] || null }, _dom: {} };
vm.createContext(ctx);
vm.runInContext(CE + pezzoLista + pezzo + '\nthis.B = B; this.bloqueLeggi = bloqueLeggi; this.bloqueGuarda = bloqueGuarda; this.bloqueHa = bloqueHa; this.listaGesto = listaGesto; this.CARTA_ERR = CARTA_ERR;', ctx);
const carta = [
  { id_producto: 'BKS-FON-001', nombre: 'Lomo Saltado', categoria: 'fondos', precio: 18700, precio_member: null, descuento_pct: null },
  { id_producto: 'BKS-SUS-004', nombre: 'Sushi  Avocado Maki', categoria: 'sushi', precio: 12900, precio_member: null, descuento_pct: null },
  { id_producto: 'BKS-COC-011', nombre: 'Mojito Monster Maracuyá (500ml)', categoria: 'cocteles', precio: 9900, precio_member: null, descuento_pct: null },
  { id_producto: 'BKS-CER-001', nombre: 'Schop LOA – Entrenubes', categoria: 'cervezas', precio: 5500, precio_member: null, descuento_pct: null },
  { id_producto: 'BKS-MDD-000', nombre: 'Menú del día', categoria: 'menu_contenitore', precio: 7900, precio_member: null },
  { id_producto: 'BKS-REG-001', nombre: 'Regalo', categoria: 'regalos', precio: 0, sin_precio: true, precio_member: null },
  { id_producto: 'BKS-X-001', nombre: 'Doble', categoria: 'a', precio: 1000, precio_member: null }, { id_producto: 'BKS-X-002', nombre: 'Doble', categoria: 'b', precio: 1000, precio_member: null },
];
ctx.C = { all: carta, list: carta };
ok('🩸 il bottone: con la leva (la lista porta precio_member) sì', ctx.bloqueHa() === true);
ctx.C = { all: carta.map((p) => { const q = Object.assign({}, p); delete q.precio_member; delete q.descuento_pct; return q; }) };
ok('🩸 il bottone: senza la leva (la lista non porta precio_member) no', ctx.bloqueHa() === false);
ctx.C = { all: carta.map((p) => Object.assign({}, p)), list: carta };   // ✏️ v1.7.5: una copia, perché un «Guardar» riuscito ora scrive in C.all
const testo = [
  'Lomo Saltado ; 15890',                                   // 1 ok
  'sushi avocado maki;15%',                                 // 2 ok, spazi e maiuscole, %
  'Mojito Monster Maracuya (500ml) · $9.900 · $8.400',      // 3 ok, senza accento, la riga di COMERCIAL
  'Schop LOA - Entrenubes\t4690',                           // 4 ok, trattino normale e tab
  'Lomo Saltado ; 15000',                                   // 5 ripetuto
  'Lomo Fantasma ; 1000',                                   // 6 non c'è
  'Coca Zero ; 18700',                                      // 7 non c'è
  'BKS-FON-001 ; 18700',                                    // 8 (ripetuto anche) — prima il ripetuto? no: ≥ carta
  'Menú del día ; 5000',                                    // 9 contenitore: non si trova
  'Regalo ; 100',                                           // 10 sin precio
  'Doble ; 900',                                            // 11 ambiguo
  'Mojito Monster Maracuya (500ml) · $9.990 · $8.400',      // 12 carta dichiarata sbagliata
  'Schop LOA – Entrenubes ; 95%',                           // 13 % fuori
  'Sushi Avocado Maki ; 12.900',                            // 14 = carta (ma anche ripetuto)
  'solo un campo',                                          // 15 forma
].join('\n');
const R = ctx.bloqueLeggi(testo);
const riga = (i) => R[i - 1];
ok('1 Lomo Saltado 15890: ok, precio_member', !riga(1).err && riga(1).valor.precio_member === 15890 && riga(1).p.id_producto === 'BKS-FON-001', riga(1));
ok('2 la %: ok, socio = carta×0,85 alla decina (10970)', !riga(2).err && riga(2).valor.descuento_pct === 15 && riga(2).socio === 10970, riga(2));
ok('🩸 3 senza accento e riga di COMERCIAL: ok 8400', !riga(3).err && riga(3).valor.precio_member === 8400, riga(3));
ok('4 trattino e tab: ok 4690', !riga(4).err && riga(4).valor.precio_member === 4690, riga(4));
ok('🩸 5 ripetuto: rifiutato', !!riga(5).err && /Repetido/.test(riga(5).err), riga(5));
ok('6 e 7 sconosciuti: rifiutati', /No encontr/.test(riga(6).err) && /No encontr/.test(riga(7).err), [riga(6).err, riga(7).err]);
ok('🩸 8 = carta: rifiutato', /menor que la carta/.test(riga(8).err), riga(8));
ok('9 il contenitore del menú: non si trova', /No encontr/.test(riga(9).err), riga(9));
ok('10 sin precio: rifiutato', /no tiene precio/.test(riga(10).err), riga(10));
ok('11 due prodotti con lo stesso nome: rifiutato', /usa el código/.test(riga(11).err), riga(11));
ok('🩸 12 la carta dichiarata non è quella di oggi: rifiutato', /La carta de hoy/.test(riga(12).err), riga(12));
ok('13 la % fuori: rifiutata', /1 a 90/.test(riga(13).err), riga(13));
ok('14 = carta col punto delle migliaia: rifiutato', !!riga(14).err, riga(14));
ok('15 la forma: rifiutata', /producto ; precio socio/.test(riga(15).err), riga(15));
ok('4 righe buone su 15', R.filter((x) => !x.err).length === 4, R.filter((x) => !x.err).map((x) => x.n));
// guardar
ctx.B.righe = R; rete.length = 0;
risposte = [{ status: 200, j: { ok: true, ya: false } }, { status: 0, j: null }, { status: 0, j: null }, { status: 200, j: { ok: true, ya: true } }, { status: 400, j: { ok: false, error: 'precio_member_no_menor' } }];
await ctx.bloqueGuarda();
ok('🩸 una chiamata per riga buona (+1 ritento di rete sulla seconda), nessuna per le rifiutate', rete.length === 5 && rete.every((b) => b.gesto === 'precio_member' && b.pin === '1234'), rete.map((b) => b.id_producto));
ok('il ritento di rete porta la STESSA chiave', rete[1].gesto_id === rete[2].gesto_id, [rete[1].gesto_id, rete[2].gesto_id]);
ok('esiti riga per riga: guardado · error rete · ya estaba · error del bordo', riga(1).stato === 'ok' && riga(2).stato === 'err' && /no respondió/.test(riga(2).esito) && riga(3).stato === 'ok' && /Ya estaba/.test(riga(3).esito) && riga(4).stato === 'err' && /menor/.test(riga(4).esito),
  [1, 2, 3, 4].map((i) => [riga(i).stato, riga(i).esito]));
const uid2 = rete[1].gesto_id;
// reintentar: solo le fallite, con la stessa chiave anche dopo «Ver» di nuovo
const R2 = ctx.bloqueLeggi(testo); R2[0].stato = 'ok'; R2[2].stato = 'ok'; ctx.B.righe = R2; rete.length = 0; risposte = [];
await ctx.bloqueGuarda();
ok('🩸 reintentar dopo «Ver»: la riga 2 con la STESSA chiave di prima', rete.length === 2 && rete[0].id_producto === 'BKS-SUS-004' && rete[0].gesto_id === uid2, rete.map((b) => [b.id_producto, b.gesto_id]));
ok('reintentar: le già guardate non partono', !rete.some((b) => b.id_producto === 'BKS-FON-001' || b.id_producto === 'BKS-COC-011'), rete.map((b) => b.id_producto));
// PIN sbagliato: si ferma alla prima
const R3 = ctx.bloqueLeggi('Lomo Saltado ; 15000\nSchop LOA – Entrenubes ; 4500'); ctx.B.righe = R3; rete.length = 0; risposte = [{ status: 401, j: { ok: false, error: 'pin_jl_invalido' } }];
await ctx.bloqueGuarda();
ok('PIN sbagliato: una chiamata sola, poi si ferma', rete.length === 1 && R3[0].stato === 'err' && R3[1].stato === '', [rete.length, R3.map((x) => x.stato)]);
// il campo nella scheda: le regole restano
ctx._dom = { cf_lpr: { value: '18700' }, cf_lpct: { value: '' }, cf_precio: { value: '18700' } };
ok('scheda: prezzo = carta ⇒ errore', !!ctx.listaGesto(carta[0]).err, ctx.listaGesto(carta[0]));
ctx._dom = { cf_lpr: { value: '' }, cf_lpct: { value: '91' }, cf_precio: { value: '18700' } };
ok('scheda: 91 % ⇒ errore', !!ctx.listaGesto(carta[0]).err);
ctx._dom = { cf_lpr: { value: '15890' }, cf_lpct: { value: '' }, cf_precio: { value: '18700' } };
const g = ctx.listaGesto(carta[0]);
ok('scheda: 15890 ⇒ il gesto precio_member', Array.isArray(g) && g[0][0] === 'precio_member' && g[0][1].precio_member === 15890, g);
ok('i due rifiuti nuovi del bordo hanno il testo', !!ctx.CARTA_ERR.precio_member_no_menor && !!ctx.CARTA_ERR.producto_sin_precio);
// ✏️ v1.7.2 · X → Y → X nella stessa pagina: un PG finto che ricorda le chiavi (gia = nessuna scrittura) e un cartaCarica che rilegge lo stato
{
  const pgChiavi = {}; const stato = { 'BKS-FON-001': { precio_member: null, descuento_pct: null } };
  const cartaViva = () => carta.map((p) => p.id_producto === 'BKS-FON-001' ? Object.assign({}, p, stato['BKS-FON-001']) : p);
  ctx.C = { all: cartaViva(), list: cartaViva() };
  ctx.cartaCarica = async () => { ctx.C = { all: cartaViva(), list: cartaViva() }; };
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    if (pgChiavi[b.gesto_id]) return { status: 200, j: { ok: true, ya: true } };
    pgChiavi[b.gesto_id] = b.id_producto; stato[b.id_producto] = { precio_member: b.valor.precio_member || null, descuento_pct: b.valor.descuento_pct || null };
    return { status: 200, j: { ok: true, ya: false } }; };
  rete.length = 0;
  const carica = async (t) => { ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); return ctx.B.righe[0]; };
  const x1 = await carica('Lomo Saltado ; 15890');
  const y = await carica('Lomo Saltado ; 14990');
  const x2 = await carica('Lomo Saltado ; 15890');
  ok('🩸 X → Y → X: il terzo carico si scrive (il prezzo torna X), non «Ya estaba»', stato['BKS-FON-001'].precio_member === 15890 && x2.esito === 'Guardado' && x2.uid !== x1.uid, { stato: stato['BKS-FON-001'], x1: x1.uid, x2: x2.uid, esito: x2.esito });
  ok('X → Y → X: tre chiavi diverse, tre scritture', new Set([x1.uid, y.uid, x2.uid]).size === 3 && Object.keys(pgChiavi).length === 3, [x1.uid, y.uid, x2.uid]);
  // il ritento di una riga fallita: stesso stato di partenza ⇒ la stessa chiave, anche dopo un nuovo «Ver»
  const prima = ctx.bloqueLeggi('Lomo Saltado ; 13990')[0];
  ctx.post = async (pth, body) => { rete.push(JSON.parse(JSON.stringify(body))); return { status: 0, j: null }; };
  ctx.B.righe = [prima]; await ctx.bloqueGuarda();
  const dopo = ctx.bloqueLeggi('Lomo Saltado ; 13990')[0];
  ok('🩸 il ritento della riga fallita (rete giù) porta la STESSA chiave', prima.stato === 'err' && dopo.uid === prima.uid, [prima.uid, dopo.uid]);
}
// ✏️ v1.7.3 · X → Y → X con la rilettura della carta PERSA dopo X e dopo Y (cartaCarica non cambia C.all): la terza X deve scrivere
{
  const pgChiavi = {}; const stato = { 'BKS-FON-001': { precio_member: null, descuento_pct: null } };
  ctx.B.uid = {};
  ctx.C = { all: carta.map((p) => Object.assign({}, p)), list: carta };   // lo stato di partenza resta quello di prima: la rilettura si perde
  ctx.cartaCarica = async () => {};
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    if (pgChiavi[b.gesto_id]) return { status: 200, j: { ok: true, ya: true } };
    pgChiavi[b.gesto_id] = 1; stato[b.id_producto] = { precio_member: b.valor.precio_member || null, descuento_pct: b.valor.descuento_pct || null };
    return { status: 200, j: { ok: true, ya: false } }; };
  const carica = async (t) => { ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); return ctx.B.righe[0]; };
  const x1 = await carica('Lomo Saltado ; 15890');
  await carica('Lomo Saltado ; 14990');
  const x2 = await carica('Lomo Saltado ; 15890');
  ok('🩸 riletture perse: la terza X si scrive (PG torna a X), non «Ya estaba»', stato['BKS-FON-001'].precio_member === 15890 && x2.esito === 'Guardado' && x2.uid !== x1.uid, { stato: stato['BKS-FON-001'], esito: x2.esito, x1: x1.uid, x2: x2.uid });
  // e la riga fallita tiene ancora la sua chiave (non si butta)
  ctx.post = async (pth, body) => { rete.push(JSON.parse(JSON.stringify(body))); return { status: 0, j: null }; };
  const f1 = ctx.bloqueLeggi('Schop LOA – Entrenubes ; 4500')[0]; ctx.B.righe = [f1]; await ctx.bloqueGuarda();
  const f2 = ctx.bloqueLeggi('Schop LOA – Entrenubes ; 4500')[0];
  ok('riletture perse: il ritento di una riga fallita porta la STESSA chiave', f1.stato === 'err' && f2.uid === f1.uid, [f1.uid, f2.uid]);
}
/* ✏️ v1.7.3 · perché lo STATO DI PARTENZA resta nella chiave anche col «delete»: X scritta in PG ma la risposta persa (la riga resta in errore e
   tiene la chiave), poi Y salvata, poi di nuovo X. Senza lo stato nella chiave (mutante 7) la terza X riusa la chiave della prima ⇒ «gia», PG resta Y. */
{
  const pgChiavi = {}; const stato = { 'BKS-FON-001': { precio_member: null, descuento_pct: null } };
  const cartaViva = () => carta.map((p) => p.id_producto === 'BKS-FON-001' ? Object.assign({}, p, stato['BKS-FON-001']) : p);
  ctx.B.uid = {}; ctx.C = { all: cartaViva(), list: cartaViva() };
  ctx.cartaCarica = async () => { ctx.C = { all: cartaViva(), list: cartaViva() }; };
  let perdi = 0;
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    const ya = !!pgChiavi[b.gesto_id];
    if (!ya) { pgChiavi[b.gesto_id] = 1; stato[b.id_producto] = { precio_member: b.valor.precio_member || null, descuento_pct: b.valor.descuento_pct || null }; }
    if (perdi > 0) { perdi--; return { status: 0, j: null }; }   // PG ha scritto, la risposta non arriva
    return { status: 200, j: { ok: true, ya: ya } }; };
  const carica = async (t) => { ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); return ctx.B.righe[0]; };
  perdi = 2; const x1 = await carica('Lomo Saltado ; 15890');
  await carica('Lomo Saltado ; 14990');
  const x2 = await carica('Lomo Saltado ; 15890');
  ok('🩸 X scritta con la risposta persa → Y → X: la terza X si scrive (PG torna a X)', x1.stato === 'err' && stato['BKS-FON-001'].precio_member === 15890 && x2.esito === 'Guardado', { x1: x1.stato, stato: stato['BKS-FON-001'], esito: x2.esito });
}
/* ✏️ v1.7.4 · ① le quattro cadute di rete (banco 19:22 ⑤h2): X scritta con le due risposte perse E la rilettura persa, Y salvata con la
   rilettura persa, poi X. Lo stato in C.all resta quello iniziale: la chiave della prima X (riga in errore) tornerebbe uguale. Salvata Y, si
   buttano TUTTE le chiavi del prodotto ⇒ la terza X ha una chiave nuova e si scrive. Mutante 9 (solo la chiave di Y) ⇒ «gia», PG resta Y. */
{
  const pgChiavi = {}; const stato = { 'BKS-FON-001': { precio_member: null, descuento_pct: null } };
  ctx.B.uid = {}; ctx.C = { all: carta.map((p) => Object.assign({}, p)), list: carta };
  ctx.cartaCarica = async () => {};   // ogni rilettura si perde
  let perdi = 0;
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    const ya = !!pgChiavi[b.gesto_id];
    if (!ya) { pgChiavi[b.gesto_id] = 1; stato[b.id_producto] = { precio_member: b.valor.precio_member || null, descuento_pct: b.valor.descuento_pct || null }; }
    if (perdi > 0) { perdi--; return { status: 0, j: null }; }
    return { status: 200, j: { ok: true, ya: ya } }; };
  const carica = async (t) => { ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); return ctx.B.righe[0]; };
  perdi = 2; const x1 = await carica('Lomo Saltado ; 15890');
  const y = await carica('Lomo Saltado ; 14990');
  const x2 = await carica('Lomo Saltado ; 15890');
  ok('🩸 ① quattro cadute: la terza X si scrive (PG torna a X), non «Ya estaba»', x1.stato === 'err' && y.stato === 'ok' && stato['BKS-FON-001'].precio_member === 15890 && x2.esito === 'Guardado' && x2.uid !== x1.uid,
    { x1: x1.stato, y: y.stato, stato: stato['BKS-FON-001'], esito: x2.esito });
  // una riga fallita di un ALTRO prodotto tiene la sua chiave anche se nel frattempo un prodotto diverso si salva
  ctx.post = async (pth, body) => { rete.push(JSON.parse(JSON.stringify(body))); return body.id_producto === 'BKS-CER-001' ? { status: 0, j: null } : { status: 200, j: { ok: true, ya: false } }; };
  const z = ctx.bloqueLeggi('Schop LOA – Entrenubes ; 4200\nSushi Avocado Maki ; 10990'); ctx.B.righe = z; await ctx.bloqueGuarda();
  const z2 = ctx.bloqueLeggi('Schop LOA – Entrenubes ; 4200')[0];
  ok('① la riga fallita di un altro prodotto tiene la sua chiave', z[0].stato === 'err' && z[1].stato === 'ok' && z2.uid === z[0].uid, [z[0].stato, z[1].stato, z[0].uid, z2.uid]);
}
/* ✏️ v1.7.4 · ③ perché lo stato di partenza resta nella chiave anche col «tutte le chiavi del prodotto»: X scritta con le risposte perse, Y
   scritta con le risposte perse (nessun successo visto ⇒ nessuna chiave buttata), rilettura buona (C.all = Y), poi X. Senza lo stato (mutante 7)
   la terza X riusa la chiave della prima ⇒ «gia», PG resta Y. */
{
  const pgChiavi = {}; const stato = { 'BKS-FON-001': { precio_member: null, descuento_pct: null } };
  const cartaViva = () => carta.map((p) => p.id_producto === 'BKS-FON-001' ? Object.assign({}, p, stato['BKS-FON-001']) : p);
  ctx.B.uid = {}; ctx.C = { all: cartaViva(), list: cartaViva() };
  ctx.cartaCarica = async () => { ctx.C = { all: cartaViva(), list: cartaViva() }; };
  let perdi = 0;
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    const ya = !!pgChiavi[b.gesto_id];
    if (!ya) { pgChiavi[b.gesto_id] = 1; stato[b.id_producto] = { precio_member: b.valor.precio_member || null, descuento_pct: b.valor.descuento_pct || null }; }
    if (perdi > 0) { perdi--; return { status: 0, j: null }; }
    return { status: 200, j: { ok: true, ya: ya } }; };
  const carica = async (t) => { ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); return ctx.B.righe[0]; };
  perdi = 2; const x1 = await carica('Lomo Saltado ; 15890');
  perdi = 2; const y = await carica('Lomo Saltado ; 14990');
  const x2 = await carica('Lomo Saltado ; 15890');
  ok('🩸 ③ X e Y scritte con le risposte perse, poi X: la terza X si scrive (PG torna a X)', x1.stato === 'err' && y.stato === 'err' && stato['BKS-FON-001'].precio_member === 15890 && x2.esito === 'Guardado',
    { x1: x1.stato, y: y.stato, stato: stato['BKS-FON-001'], esito: x2.esito });
}
/* ✏️ v1.7.4 · ② «Ya está así»: la riga che chiede il valore che il prodotto ha già non parte. «Ver» + «Guardar» ripetuto su una lista già
   salvata (rilettura buona) ⇒ 0 righe nuove. Mutante 10 (controllo tolto) ⇒ la lista riparte intera. */
{
  const pgChiavi = {}; const stato = {};
  const cartaViva = () => carta.map((p) => stato[p.id_producto] ? Object.assign({}, p, stato[p.id_producto]) : Object.assign({}, p));
  ctx.B.uid = {}; ctx.C = { all: cartaViva(), list: cartaViva() };
  ctx.cartaCarica = async () => { ctx.C = { all: cartaViva(), list: cartaViva() }; };
  let scritte = 0;
  ctx.post = async (pth, body) => { const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    const ya = !!pgChiavi[b.gesto_id];
    if (!ya) { pgChiavi[b.gesto_id] = 1; scritte++; stato[b.id_producto] = { precio_member: b.valor.precio_member || Math.round(Number(carta.find((p) => p.id_producto === b.id_producto).precio) * (100 - b.valor.descuento_pct) / 100 / 10) * 10, descuento_pct: b.valor.descuento_pct || null }; }
    return { status: 200, j: { ok: true, ya: ya } }; };
  const lista = 'Lomo Saltado ; 15890\nSushi Avocado Maki ; 15%\nSchop LOA – Entrenubes ; 4690';
  ctx.B.righe = ctx.bloqueLeggi(lista); await ctx.bloqueGuarda();
  ok('② il primo «Guardar»: 3 righe scritte', scritte === 3, scritte);
  const di = scritte; rete.length = 0;
  const R2 = ctx.bloqueLeggi(lista);
  ok('🩸 ② «Ver» di nuovo: le tre righe dicono «Ya está así»', R2.every((x) => x.stato === 'igual' && x.esito === 'Ya está así'), R2.map((x) => x.stato));
  ctx.B.righe = R2; await ctx.bloqueGuarda();
  ok('🩸 ② «Guardar» ripetuto sulla lista già salvata: 0 chiamate, 0 righe nuove', rete.length === 0 && scritte === di, { chiamate: rete.length, nuove: scritte - di });
  const R3 = ctx.bloqueLeggi('Sushi Avocado Maki ; 10970');   // stesso numero della %, forma diversa ⇒ parte
  ok('② cambiare forma (da 15 % a $10.970) non è «Ya está así»', R3[0].stato !== 'igual' && !R3[0].err, R3[0]);
}
/* ✏️ v1.7.5 · IL MONDO EMULATO (sul modello del banco della seconda testa, BANCO_PREZZO_SOCIO_ADMIN ⑥): PG append-only con la semantica di
   producto_precio_member_scrivi (uid nuovo ⇒ scritto · stesso uid ⇒ gia) e una lista di guasti, una per richiesta, in ordine, ANCHE la
   rilettura (cartaCarica): 'ok' · 'giu_prima' (niente scritto) · 'giu_dopo' (scritto, la risposta si perde). Rilettura persa ⇒ C.all resta. */
function mondo() {
  const W = { storia: [], uid: {}, guasti: [] };
  const base = carta.map((p) => Object.assign({}, p));
  W.vista = () => base.map((p) => { const u = W.storia.filter((s) => s.id === p.id_producto).pop(); if (!u) return Object.assign({}, p);
    const pct = u.valor.descuento_pct || null; return Object.assign({}, p, { precio_member: pct ? Math.round(p.precio * (100 - pct) / 100 / 10) * 10 : u.valor.precio_member, descuento_pct: pct }); });
  W.pm = (id) => { const u = W.storia.filter((s) => s.id === id).pop(); return u ? JSON.stringify(u.valor) : null; };
  ctx.B.uid = {}; ctx.B.righe = null; ctx.C = { all: W.vista(), list: W.vista(), stato: '' };
  ctx.cartaCarica = async () => { const g = W.guasti.length ? W.guasti.shift() : 'ok'; if (g !== 'ok') { ctx.C.stato = 'red'; return; } ctx.C = { all: W.vista(), list: W.vista(), stato: '' }; };
  ctx.post = async (pth, body) => { const g = W.guasti.length ? W.guasti.shift() : 'ok'; const b = JSON.parse(JSON.stringify(body)); rete.push(b);
    if (g === 'giu_prima') return { status: 0, j: null };
    const ya = !!W.uid[b.gesto_id]; if (!ya) { W.uid[b.gesto_id] = 1; W.storia.push({ id: b.id_producto, valor: b.valor, uid: b.gesto_id }); }
    if (g === 'giu_dopo') return { status: 0, j: null };
    return { status: 200, j: { ok: true, ya: ya } }; };
  W.giro = async (t, guasti) => { W.guasti = guasti.slice(); ctx.B.righe = ctx.bloqueLeggi(t); await ctx.bloqueGuarda(); W.guasti = []; return ctx.B.righe[0]; };
  return W;
}
const LX = 'Lomo Saltado ; 15890', LY = 'Lomo Saltado ; 14990', vX = JSON.stringify({ precio_member: 15890 });
{ // ④ una caduta sola (il 🔴 del giro 4): X salvata, Y salvata con la rilettura PERSA, poi X ⇒ PG a X (prima: «Ya está así», PG a Y)
  const W = mondo();
  await W.giro(LX, ['ok', 'ok']); await W.giro(LY, ['ok', 'giu_prima']); const x2 = await W.giro(LX, ['ok', 'ok']);
  ok('🩸 ④ una caduta (rilettura persa dopo Y): la terza X si scrive, PG a X', W.pm('BKS-FON-001') === vX && x2.esito === 'Guardado', [W.pm('BKS-FON-001'), x2.esito]);
}
{ // ⑤ un errore mette il prodotto in dubbio: X salvata, Y scritta con le due risposte perse e la rilettura persa, poi X ⇒ PG a X
  const W = mondo();
  await W.giro(LX, ['ok', 'ok']); await W.giro(LY, ['giu_dopo', 'giu_dopo', 'giu_prima']); const x2 = await W.giro(LX, ['ok', 'ok']);
  ok('🩸 ⑤ Y con esito ignoto e rilettura persa: X non dice «Ya está así», PG a X', W.pm('BKS-FON-001') === vX && x2.esito === 'Guardado', [W.pm('BKS-FON-001'), x2.esito]);
}
{ // ⑥ un altro telefono cambia il prodotto (la scheda): X salvata, l'altro mette Y, rilettura buona, X ⇒ si scrive (non «Ya está así»)
  const W = mondo();
  await W.giro(LX, ['ok', 'ok']);
  W.storia.push({ id: 'BKS-FON-001', valor: { precio_member: 14990 }, uid: 'altro-telefono' }); await ctx.cartaCarica();
  const x2 = await W.giro(LX, ['ok', 'ok']);
  ok('🩸 ⑥ un altro telefono mette Y, rilettura buona, X: PG a X', W.pm('BKS-FON-001') === vX && x2.esito === 'Guardado', [W.pm('BKS-FON-001'), x2.esito]);
  // e se l'altro telefono rimette X: «Ya está así», nessuna chiamata
  W.storia.push({ id: 'BKS-FON-001', valor: { precio_member: 15890 }, uid: 'altro-telefono-2' }); await ctx.cartaCarica(); rete.length = 0;
  const x3 = await W.giro(LX, ['ok']);
  ok('⑥ l\'altro telefono ha già messo X: «Ya está así», 0 chiamate', x3.stato === 'igual' && rete.length === 0, [x3.stato, rete.length]);
}
{ /* ⑧ perché le chiavi del prodotto si buttano ancora (mutanti 8 e 9): il prodotto PARTE da Y.
     8: Y → X ok → Y ok → X: la terza X parte da Y come la prima ⇒ stessa chiave se non si butta ⇒ «gia», PG resta Y.
     9: Y → X scritta con le risposte perse (la riga tiene la chiave) + rilettura buona → Y ok → X: la chiave della X fallita tornerebbe ⇒ «gia». */
  const W = mondo(); W.storia.push({ id: 'BKS-FON-001', valor: { precio_member: 14990 }, uid: 'seme' }); ctx.C = { all: W.vista(), list: W.vista(), stato: '' };
  await W.giro(LX, ['ok', 'ok']); await W.giro(LY, ['ok', 'ok']); const x2 = await W.giro(LX, ['ok', 'ok']);
  ok('🩸 ⑧ da Y: X → Y → X, la terza X si scrive (PG a X)', W.pm('BKS-FON-001') === vX && x2.esito === 'Guardado', [W.pm('BKS-FON-001'), x2.esito]);
  const W2 = mondo(); W2.storia.push({ id: 'BKS-FON-001', valor: { precio_member: 14990 }, uid: 'seme' }); ctx.C = { all: W2.vista(), list: W2.vista(), stato: '' };
  const x1 = await W2.giro(LX, ['giu_dopo', 'giu_dopo', 'ok']); await W2.giro(LY, ['ok', 'ok']); const x3 = await W2.giro(LX, ['ok', 'ok']);
  ok('🩸 ⑧ da Y: X scritta con risposte perse, Y salvata, X: PG a X', x1.stato === 'err' && W2.pm('BKS-FON-001') === vX && x3.esito === 'Guardado', [x1.stato, W2.pm('BKS-FON-001'), x3.esito]);
}
{ // ⑦ IL GIRO A TAPPETO (criterio del banco): ogni combinazione di cadute nei passi X e Y, la terza X a rete buona. Il caso sbagliato più corto ≥ 6 cadute.
  const opz = []; for (const p1 of ['ok', 'giu_prima', 'giu_dopo']) for (const p2 of (p1 === 'ok' ? [null] : ['ok', 'giu_prima', 'giu_dopo'])) for (const g of ['ok', 'giu_prima']) opz.push([p1, p2, g].filter((x) => x !== null));
  const cad = (s) => s.filter((x) => x !== 'ok').length; let min = null, sb = 0, n = 0;
  for (const s1 of opz) for (const s2 of opz) { n++; const W = mondo(); await W.giro(LX, s1); await W.giro(LY, s2); await W.giro(LX, ['ok', 'ok']);
    if (W.pm('BKS-FON-001') !== vX) { sb++; const c = cad(s1) + cad(s2); if (min === null || c < min) min = c; } }
  console.log('  ⑦ tappeto: ' + n + ' combinazioni · ' + sb + ' sbagliate · il più corto ' + min + ' cadute');
  ok('🩸 ⑦ tappeto: 196 combinazioni, il caso sbagliato più corto vuole almeno 6 cadute', n === 196 && (min === null || min >= 6), { n, sb, min });
}
console.log((MUT ? 'MUTANTE ' + MUT + ' · ' : '') + v + ' verdi · ' + r + ' rossi');
process.exit(r ? 1 : 0);
