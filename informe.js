/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#0b3d91', az2: '#1565c0', na: '#f28c28', na2: '#d57b23', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#ebeff6';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'PROSIP';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#ebeff6', 'ANTES', p.a], [C.na, '#fef4ea', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#fef4ea'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#ebeff6'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#ebeff6']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
