/* Los camiones de verdad, medidos sobre sus fotos. Metros; x hacia adelante, z a la derecha del camión, el origen en el eje delantero. */
import * as T from './three.module.min.js';
const PI = Math.PI, V = T.Vector3, H2 = Math.SQRT1_2;
const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05 }, o));
const LK = (c, o) => new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .34, clearcoat: .7, clearcoatRoughness: .16 }, o));
/* interpola una tabla [y, valor] con curva suave */
const tab = t => y => { if (y <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (y <= t[i][0]) { const u = (y - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * u; } return t[t.length - 1][1]; };
const suave = t => { const f = tab(t), h = .03; return y => (f(y - h) + f(y) * 2 + f(y + h)) / 4; };

/* taller: todo lo que hace falta para armar un camión */
function taller() {
  const G = new T.Group(), P = {}, cuerpo = [], R = [];
  const g = k => P[k] || (P[k] = new T.Group(), P[k].userData.parte = k, G.add(P[k]), P[k]);
  const mal = (k, geo, m, sinS) => { const o = new T.Mesh(geo, m); o.castShadow = !sinS; o.receiveShadow = true; g(k).add(o); cuerpo.push(o); return o; };
  const pon = (k, geo, m, x, y, z, r) => { const o = mal(k, geo, m); o.position.set(x, y, z); if (r) o.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); return o; };
  const caj = (w, h, d, r = .012, s = 3) => { r = Math.min(r, w / 2.01, h / 2.01, d / 2.01); const q = new T.Shape(), a = w / 2 - r, b = h / 2 - r; q.absarc(a, b, r, 0, PI / 2); q.absarc(-a, b, r, PI / 2, PI); q.absarc(-a, -b, r, PI, PI * 1.5); q.absarc(a, -b, r, PI * 1.5, PI * 2); const e = new T.ExtrudeGeometry(q, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelSize: .0001, bevelThickness: r, bevelSegments: s, curveSegments: 5 }); e.translate(0, 0, -(d - 2 * r) / 2); return e; };
  const cil = (r, h, n = 28, r2 = r) => new T.CylinderGeometry(r, r2, h, n);
  const tubo = (pts, r, n = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new V(...p)), false, 'catmullrom', .2), n, r, 10);
  const orienta = (geo, c) => { geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal; let s = 0; for (let i = 0; i < p.count; i += 3) s += (p.getX(i) - c[0]) * n.getX(i) + (p.getY(i) - c[1]) * n.getY(i) + (p.getZ(i) - c[2]) * n.getZ(i); if (s < 0) { const x = geo.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } geo.computeVertexNormals(); } return geo; };
  /* superficie en rejilla */
  const rej = (nu, nv, f, c) => { const p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...f(i / nu, j / nv, i, j)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; ix.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(ix); return orienta(q, c); };
  /* esquinas redondeadas de un polígono; r puede ser uno por vértice */
  const red = (pts, r = .03) => { const o = [], n = pts.length; pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], ra = p[2] ?? r, la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), q = Math.min(ra, la * .49, lb * .49); if (q < .002) return o.push([p[0], p[1]]); const A = [p[0] + (a[0] - p[0]) / la * q, p[1] + (a[1] - p[1]) / la * q], B = [p[0] + (b[0] - p[0]) / lb * q, p[1] + (b[1] - p[1]) / lb * q]; for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; o.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); } }); return o; };
  /* una pieza pegada a la superficie: polígono en (u, v) y la función que lo lleva al camión */
  const piel = (pts, fn, c, niv = 3) => {
    const ct = pts.map(p => new T.Vector2(p[0], p[1])); if (T.ShapeUtils.isClockWise(ct)) ct.reverse(); let v = ct.map(p => [p.x, p.y]), f = T.ShapeUtils.triangulateShape(ct, []);
    for (let k = 0; k < niv; k++) { const e = new Map(), n = [], me = (a, b) => { const q = a < b ? a * 1e5 + b : b * 1e5 + a; if (!e.has(q)) { e.set(q, v.length); v.push([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2]); } return e.get(q); }; f.forEach(([a, b, d]) => { const x = me(a, b), y = me(b, d), z = me(d, a); n.push([a, x, z], [x, b, y], [z, y, d], [x, y, z]); }); f = n; }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(v.flatMap(p => fn(p[0], p[1])), 3)); q.setIndex(f.flat()); return orienta(q, c);
  };
  /* una línea (junta de puerta, borde) sobre la superficie */
  const raya = (pts, fn, w, c) => { const L = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .04)); for (let k = i ? 1 : 0; k <= n; k++) L.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return rej(L.length - 1, 1, (u, t, i, j) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (j - .5) * w; return fn(L[i][0] - (b[1] - a[1]) / l * s, L[i][1] + (b[0] - a[0]) / l * s); }, c); };
  /* cinta reflectiva roja y blanca */
  const rojo = M(0xc4161c, { roughness: .4 }), blan = M(0xf1f3f5, { roughness: .4 });
  const cinta = (k, eje, a, b, y, fijo, h, n, ini = 0, largo = 0) => { const L = (b - a) / n; for (let i = 0; i < n; i++) { const w = largo || L, p = a + L * (i + .5), m = (i + ini) % 2 ? blan : rojo; const o = eje === 'x' ? caj(Math.abs(w), h, .004, .001, 1) : caj(.004, h, Math.abs(w), .001, 1); mal(k, o, m, 1).position.set(eje === 'x' ? p : fijo, y, eje === 'x' ? fijo : p); } };
  return { G, P, R, cuerpo, g, mal, pon, caj, cil, tubo, rej, red, piel, raya, cinta, rojo, blan };
}

/* ---- rótulos ---- */
let LOGO = null; const espera = [];
{ const im = new Image(); im.onload = () => { LOGO = im; espera.splice(0).forEach(f => f()); }; im.src = 'logo-ecovsa.png'; }
const conLogo = f => LOGO ? f() : espera.push(f);
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return [c, c.getContext('2d'), t]; }
/* el logo recortado en un solo color (el símbolo queda calado), como el vinil del furgón */
function vinil(color, aviso, tono, corto) { const [c, x, t] = lienzo(800, corto ? 572 : 789); if (corto) { const g = vinil(color); conLogo(() => { x.drawImage(g.image, 40, 0, 720, 585, 202, 0, 396, 352); x.drawImage(g.image, 0, 590, 800, 199, 0, 392, 800, 180); t.needsUpdate = true; aviso && aviso(); }); return t; } conLogo(() => { x.drawImage(LOGO, 0, 0, 800, 789); const d = x.getImageData(0, 0, 800, 789), a = d.data, k = new T.Color(color), R = k.r, r = [k.getHex(T.SRGBColorSpace) >> 16 & 255, k.getHex(T.SRGBColorSpace) >> 8 & 255, k.getHex(T.SRGBColorSpace) & 255]; void R; for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const q = i / 4, px = q % 800, py = q / 800 | 0, gl = Math.hypot(px - 400, py - 292) < 168, bl = a[i] > 190 && a[i + 1] > 190 && a[i + 2] > 190; if (tono && gl) { const s = bl ? 1 : 0; a[i] = s ? 245 : 38; a[i + 1] = s ? 248 : 70; a[i + 2] = s ? 250 : 122; continue; } if (gl && bl) { a[i + 3] = 0; continue; } a[i] = r[0]; a[i + 1] = r[1]; a[i + 2] = r[2]; } x.putImageData(d, 0, 0); t.needsUpdate = true; aviso && aviso(); }); return t; }
/* solo el símbolo del centro */
function simbolo(color, aviso) { const [c, x, t] = lienzo(256, 230); conLogo(() => { x.drawImage(LOGO, 270, 180, 260, 234, 0, 0, 256, 230); const d = x.getImageData(0, 0, 256, 230), a = d.data, n = parseInt(color.slice(1), 16); for (let i = 0; i < a.length; i += 4) { const q = Math.min(a[i], a[i + 1], a[i + 2]); a[i + 3] = a[i + 3] * Math.max(0, Math.min(1, (q - 120) / 90)); a[i] = n >> 16; a[i + 1] = n >> 8 & 255; a[i + 2] = n & 255; } x.putImageData(d, 0, 0); t.needsUpdate = true; aviso && aviso(); }); return t; }
function letras(s, color, w, h, est = .8, peso = 800) { const [c, x, t] = lienzo(w, h); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${peso} ${h * 1.24}px "Arial Narrow", Arial, "Liberation Sans", sans-serif`; const an = x.measureText(s).width; x.translate(w / 2, h * .54); x.scale(Math.min(est * 1.6, w * .985 / an), 1); x.fillText(s, 0, 0); return t; }
/* el faro lleva la imagen del faro real: cada punto de la pieza busca el suyo en el recorte (M es la cámara de la foto) */
function deFoto(geo, M, s, dy = 0) { const p = geo.attributes.position, u = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + dy, z = p.getZ(i) * s, w = M[8] * x + M[9] * y + M[10] * z + M[11]; u.push((M[0] * x + M[1] * y + M[2] * z + M[3]) / w, (M[4] * x + M[5] * y + M[6] * z + M[7]) / w); } geo.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return geo; }
function foto(src, aviso) { const t = new T.TextureLoader().load(src, () => aviso && aviso()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const calco = (t, o) => new T.MeshStandardMaterial(Object.assign({ map: t, transparent: true, roughness: .45, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }, o));

/* cabina o carrocería cerrada en planta: costados, esquinas y frente, según la altura */
function planta(o) { /* o: F(y) frente, B(y) atrás, W(y) medio ancho, rx(y), rz(y), arco (combadura) */
  const e = (y) => { const W = o.W(y), rz = o.rz(y), F = o.F(y) - o.arco; return { W, rz, F, rx: o.rx(y), a: W - rz, X: F - o.rx(y) }; };
  return {
    lado: s => (x, y, d = 0) => { const k = e(y); if (x <= k.X) return [x, y, s * (k.W + (o.plus ? o.plus(x, y) : 0) + d)]; const t = Math.min(1, (x - k.X) / k.rx), n = Math.sqrt(1 - t * t); return [x + d * t, y, s * (k.a + k.rz * n + d * n + (o.plus ? o.plus(x, y) * n : 0))]; },
    /* frente: z a lo ancho; pasada la esquina sigue por el costado */
    frente: (q, y, d = 0) => { const k = e(y), s = Math.sign(q) || 1, z = Math.abs(q), L = PI / 2 * (k.rx + k.rz) / 2; if (z <= k.a) return [k.F + o.arco * (1 - (z / k.a) ** 2) + d, y, q]; const th = (z - k.a) / L * PI / 2; if (th < PI / 2) { const x = k.X + k.rx * Math.cos(th), pu = o.plus ? o.plus(x, y) : 0; return [x + d * Math.cos(th), y, s * (k.a + (k.rz + d + pu) * Math.sin(th))]; } const x = k.X - (z - k.a - L); return [x, y, s * (k.W + d + (o.plus ? o.plus(x, y) : 0))]; },
    /* de un x en la esquina a su lugar en «frente» */
    q: (x, y) => { const k = e(y), L = PI / 2 * (k.rx + k.rz) / 2; return x < k.X ? k.a + L + k.X - x : k.a + L * Math.acos(Math.min(1, (x - k.X) / k.rx)) / (PI / 2); }, e
  };
}
/* el anillo: media vuelta de atrás hacia el frente (u de 0 a 1), y se refleja */
const anillo = (pl, o, nl, ne, nf) => { const N = nl + ne + nf; return { N, p: (i, y) => { const k = pl.e(y), B = o.B(y); if (i <= nl) { const x = B + (k.X - B) * i / nl; return [x, y, k.W + (o.plus ? o.plus(x, y) : 0)]; } if (i <= nl + ne) { const th = (i - nl) / ne * PI / 2; const x = k.X + k.rx * Math.sin(th); return [x, y, k.a + (k.rz + (o.plus ? o.plus(x, y) : 0)) * Math.cos(th)]; } const z = k.a * (1 - (i - nl - ne) / nf); return [k.F + o.arco * (1 - (z / k.a) ** 2), y, z]; } }; };

function llanta(t, r, an, aro, op) { /* goma con dibujo, aro de acero */
  const w = new T.Group(), gom = op.gom, h = an / 2, pf = [[aro * .98, -h * .82], [aro + (r - aro) * .3, -h * .98], [r * .92, -h * .97], [r * .98, -h * .82], [r, -h * .55], [r, h * .55], [r * .98, h * .82], [r * .92, h * .97], [aro + (r - aro) * .3, h * .98], [aro * .98, h * .82]].map(p => new T.Vector2(p[0], p[1]));
  const tg = new T.Mesh(new T.LatheGeometry(pf, 56), gom); tg.rotation.x = PI / 2; w.add(tg);
  for (const a of [-.5, -.17, .17, .5]) { const s = new T.Mesh(new T.TorusGeometry(r + .0005, .0045, 5, 56), op.sur); s.position.z = a * h; w.add(s); }
  return w;
}
function rin(s, aro, m, osc, n, rh, dh, hondo, cubo, an) { /* disco con sus agujeros; hondo = cuánto entra el plato */
  const w = new T.Group(), ba = new T.Mesh(new T.CylinderGeometry(aro, aro, an * .8, 44, 1, true), m); ba.material = m.clone(); ba.material.side = T.DoubleSide; ba.rotation.x = PI / 2; w.add(ba);
  const la = new T.Mesh(new T.TorusGeometry(aro * .985, .009, 8, 48), m); la.position.z = s * an * .41; w.add(la);
  const pf = [[.001, .0], [cubo, .0], [cubo * 1.15, -.012], [aro * .62, -.004], [aro * .8, .012], [aro * .93, -.03], [aro, -.05]].map(p => new T.Vector2(p[0], p[1])); const pl = new T.Mesh(new T.LatheGeometry(pf, 48), m); pl.material = m.clone(); pl.material.side = T.DoubleSide; pl.rotation.x = PI / 2; if (s < 0) pl.rotation.x = -PI / 2; pl.position.z = s * hondo; w.add(pl);
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, h = new T.Mesh(new T.CylinderGeometry(rh, rh, .008, 16), osc); h.rotation.x = PI / 2; h.position.set(Math.cos(a) * dh, Math.sin(a) * dh, s * (hondo + .009)); w.add(h); }
  return w;
}

/* ================= HINO 300, furgón rojo ================= */
const OSC = new T.MeshStandardMaterial({ color: 0x101214, roughness: 1, side: T.BackSide });
export function hino(v) {
  const t = taller(), { G, P, R, cuerpo, g, mal, pon, caj, cil, tubo, rej, red, piel, raya, cinta } = t, C = [.2, 1.2, 0];
  const pint = LK(0xf4f6f7), rj = LK(0xc3101b, { roughness: .4, clearcoat: .45, clearcoatRoughness: .25 }), alu = M(0xaeb4b9, { metalness: .75, roughness: .42 }), riel = M(0xd4d5d1, { roughness: .5, metalness: .15 }), neg = M(0x1d2023, { roughness: .62 }), nem = M(0x25282b, { roughness: .85 }), chas = M(0x24272a, { roughness: .75, metalness: .2 }), junta = M(0x565d64, { roughness: .8 }), crom = M(0xe7ecf1, { metalness: .95, roughness: .14 }), gom = M(0x1b1c1e, { roughness: .9 }), sur = M(0x0f1011, { roughness: 1 }), aro = M(0x3b3f42, { metalness: .45, roughness: .6 }), vid = new T.MeshPhysicalMaterial({ color: 0x0c1219, roughness: .05, clearcoat: 1, transparent: true, opacity: .95 }), pbm = new T.MeshPhysicalMaterial({ color: 0x1a2a38, roughness: .04, clearcoat: 1, transparent: true, opacity: .84 });
  const o = { F: suave([[.3, 1.06], [.7, 1.09], [1.0, 1.085], [1.2, 1.03], [1.38, .955], [2.1, .565], [2.3, .47]]), B: suave([[.5, -.47], [1.3, -.465], [1.9, -.4], [2.2, -.36]]), W: suave([[.4, .94], [.9, .95], [1.35, .945], [1.7, .915], [2.12, .862]]), rx: suave([[.9, .27], [1.15, .22], [1.45, .07], [2.2, .045]]), rz: suave([[.9, .34], [1.15, .28], [1.45, .11], [2.2, .09]]), arco: .035 };
  const pl = planta(o), nl = 60, an = anillo(pl, o, nl, 14, 14), top = 2.115;
  const bajo = x => x < -.28 ? .885 - (x + .47) / .19 * .082 : x < .395 ? .41 + Math.sqrt(Math.max(0, .455 * .455 - (x + .05) ** 2)) : .515;
  const nv = 34, nr = 8;
  const casco = s => rej(an.N, nv + nr, (a, b, i, j) => { const p0 = an.p(i, .7), y0 = i <= nl ? bajo(p0[0]) : .52; if (j <= nv) { const p = an.p(i, y0 + (top - y0) * j / nv); return [p[0], p[1], s * p[2]]; } const f = (j - nv) / nr * PI / 2, r = .085, p = an.p(i, top), q = [p[0], p[2]], c = [.08, 0], d = [q[0] - c[0], q[1] - c[1]], l = Math.hypot(...d), k = 1 - r * (1 - Math.cos(f)) / l; return [c[0] + d[0] * k, top + r * Math.sin(f), s * (c[1] + d[1] * k)]; }, C);
  for (const s of [-1, 1]) { const k = casco(s); mal('cabina', k, pint); mal('cabina', k, OSC, 1); }
  mal('cabina', rej(an.N, 14, (a, b, i, j) => { const p = an.p(i, top), k = 1 - .085 / Math.hypot(p[0] - .08, p[2]), x = .08 + (p[0] - .08) * k, z = p[2] * k, w = 1 - 2 * b; return [x, top + .083 + .035 * (1 - w * w) * Math.min(1, (an.p(an.N, top)[0] - x) * 4 + .05), z * w]; }, [0, 0, 0]), pint);
  mal('cabina', rej(8, 30, (a, b) => { const y = .82 + b * 1.37; return [o.B(Math.min(y, top)) + .004 + Math.max(0, y - top) * .3, y, (a * 2 - 1) * (o.W(Math.min(y, top)) - Math.max(0, y - top) * .6)]; }, [2, 1.4, 0]), pint);
  const fr = (d) => (z, y) => pl.frente(z, y, d);
  /* parabrisas con su borde negro */
  const pb = k => red([[-.915 + k, 1.445 + k * .6], [-.80, 1.41 + k * .6, .1], [0, 1.378 + k * .6, .4], [.80, 1.41 + k * .6, .1], [.915 - k, 1.445 + k * .6], [.835 - k, 2.095 - k * .7], [0, 2.112 - k * .7, .4], [-.835 + k, 2.095 - k * .7]], .05);
  mal('cabina', piel(pb(0), fr(.004), C, 5), neg); mal('cabina', piel(pb(.05), fr(.009), C, 5), pbm);
  for (const [a, b] of [[-.62, .02], [.02, .66]]) { mal('cabina', tubo([[...pl.frente(a, 1.40, .03)], [...pl.frente((a + b) / 2, 1.43, .032)], [...pl.frente(b, 1.475, .03)]], .009), neg); pon('cabina', cil(.018, .05, 12), neg, ...pl.frente(a, 1.395, .02), [0, 0, 1.1]); }
  const MF = [1.349503, -0.104376, -0.813846, -0.152192, -0.084526, 1.8152, -0.381547, -0.823467, -0.092841, -0.029904, -0.1097, 1.0], ft = new T.MeshPhysicalMaterial({ map: foto('faro-hino.webp', v.listo), roughness: .25, clearcoat: .6 });
  for (const s of [-1, 1]) {
    const la = d => (x, y) => pl.lado(s)(x, y, d), es = d => (q, y) => pl.frente(s * q, y, d), q = (x, y) => pl.q(x, y);
    /* ventana y puerta */
    const ve = k => red([[-.245 + k, 2.085 - k], [.505 - k * .8, 2.07 - k], [.60 - k, 1.9 - k * .2], [.772 - k, 1.335 + k * .5], [.735 - k * .8, 1.275 + k], [-.13 + k * .4, 1.535 + k], [-.245 + k, 1.63 + k * .5]], .055);
    mal('cabina', piel(ve(0), la(.003), C), neg); mal('cabina', piel(ve(.018), la(.006), C), vid);
    mal('cabina', raya([[.829, .52], [.829, 1.42], [.80, 1.5], [.555, 2.06], [.50, 2.135], [.38, 2.15], [-.18, 2.15], [-.31, 2.1], [-.345, 1.95], [-.385, 1.3], [-.36, 1.0], [-.285, .81]], la(.0025), .008, C), junta, 1);
    mal('cabina', piel(red([[-.325, 1.235], [-.13, 1.225], [-.12, 1.13], [-.31, 1.125]], .035), la(.003), C), neg); { const p = pl.lado(s)(-.21, 1.185, .012); pon('cabina', caj(.13, .035, .02, .009), nem, ...p); }
    /* faro */
    const F0 = red([[1.03, 1.057], [.86, 1.036], [.725, 1.006, .02], [.61, .738, .02], [.80, .745], [1.04, .768]], .012);
    mal('lucesd', deFoto(piel(F0, es(.006), C, 5), MF, s), ft);
    mal('lucesd', piel(F0, es(.012), C, 4), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .12, roughness: .03, clearcoat: 1, depthWrite: false }), 1);
    mal('cabina', raya([[.80, 1.40], [.76, 1.23], [.72, 1.02]], es(.0025), .007, C), junta, 1); mal('cabina', raya([[1.035, 1.065], [.86, 1.044], [.72, 1.014]], es(.003), .007, C), junta, 1);
    /* espejo con su brazo */
    const b0 = pl.lado(s)(.86, 1.40, .0); { const ye = s > 0 ? 1.68 : 1.54, xe = 1.07; mal('cabina', tubo([[.87, 1.385, s * .9], [.96, 1.40, s * 1.0], [1.05, 1.42, s * 1.07], [xe + .01, ye - .1, s * 1.09]], .013), neg); pon('cabina', caj(.085, .28, .175, .035, 5), neg, xe, ye, s * 1.105, [0, s * -.25, 0]); pon('cabina', caj(.004, .24, .14, .002), M(0xbfd0dc, { metalness: .9, roughness: .06 }), xe - .044, ye, s * 1.117, [0, s * -.25, 0]); } pon('cabina', new T.SphereGeometry(.062, 20, 14), pint, .905, 1.335, s * .845).scale.set(.75, 1.5, .8); void b0;
    /* estribo, guardafango y cubierta de rueda */
    pon('base', caj(.5, .15, .12, .02), neg, .625, .435, s * .85); pon('base', caj(.42, .02, .1, .005), nem, .62, .515, s * .86);
    mal('base', rej(26, 1, (a, b) => { const f = -.12 + a * (PI + .22); return [-.05 + Math.cos(f) * .452, .41 + Math.sin(f) * .452, s * (.935 - b * .42)]; }, [-.05, .41, s * .7]), new T.MeshStandardMaterial({ color: 0x141618, roughness: .95, side: T.DoubleSide }));
    pon('base', caj(.022, .62, .3, .006), nem, -.52, .56, s * .8, [0, 0, .06]);
    /* logo, placa pintada y cinta */
    const lg = new T.Mesh(rej(10, 10, (a, b) => pl.lado(s)(.151 + s * (a - .5) * .43, 1.18 + (b - .5) * .42, .004), C), calco(vinil(0x1b3b3a, v.listo, 1))); { const u = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) u.push(i / 10, j / 10); lg.geometry.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); } g('cabina').add(lg); cuerpo.push(lg);
    const pt = new T.Mesh(new T.PlaneGeometry(.335, .078), calco(letras(v.placa.replace('-', ''), '#15181b', 512, 120))); pt.position.set(.573, .648, s * (.9445 + .004)); if (s < 0) pt.rotation.y = PI; g('cabina').add(pt); cuerpo.push(pt);
    pon('cabina', caj(.165, .05, .004, .001), t.rojo, .5, .54, s * .9465); pon('cabina', caj(.155, .05, .004, .001), t.blan, .66, .54, s * .9465);
  }
  /* parrilla con el emblema */
  mal('cabina', piel(red([[-.70, 1.018], [-.16, 1.03], [-.09, 1.055], [.09, 1.055], [.16, 1.03], [.70, 1.018], [.60, .73], [-.60, .73]], .025), fr(.004), C, 4), neg);
  for (const [y, h, w] of [[.955, .03, .62], [.90, .024, .60], [.835, .03, .575], [.785, .022, .555]]) mal('cabina', piel([[-w, y + h / 2], [w, y + h / 2], [w - .01, y - h / 2], [-w + .01, y - h / 2]], fr(.007), C, 4), sur, 1);
  for (const y of [.985, .93, .872]) mal('cabina', tubo([-.62, -.45, -.25, 0, .25, .45, .62].map(z => pl.frente(z * (y > .95 ? 1 : y > .9 ? .97 : .93), y, .009)), .008, 40), nem);
  { const e = new T.Mesh(new T.TorusGeometry(.062, .0085, 12, 40), crom); e.scale.set(1.12, 1, 1); e.position.set(...pl.frente(0, .985, .018)); e.rotation.y = PI / 2; g('cabina').add(e); const d = new T.Mesh(new T.CircleGeometry(.062, 32), neg); d.scale.set(1.12, 1, 1); d.position.set(...pl.frente(0, .985, .012)); d.rotation.y = PI / 2; g('cabina').add(d); pon('cabina', caj(.012, .02, .11, .004), crom, ...pl.frente(0, .985, .018)); for (const s of [-1, 1]) pon('cabina', caj(.012, .075, .017, .004), crom, ...pl.frente(s * .03, .985, .018), [s * .25, 0, 0]); }
  /* defensa */
  const od = { F: suave([[.3, 1.10], [.4, 1.15], [.7, 1.16], [.75, 1.13]]), B: () => .8, W: suave([[.3, .93], [.42, .965], [.7, .965]]), rx: () => .24, rz: () => .3, arco: .03 }, pd = planta(od), ad = anillo(pd, od, 6, 14, 16), yb = i => .365 + (i < 6 ? .035 * (1 - i / 6) : 0);
  for (const s of [-1, 1]) { for (const m of [neg, OSC]) mal('cabina', rej(ad.N, 14, (a, b, i) => { const p = ad.p(i, yb(i) + (.728 - yb(i)) * b); return [p[0], p[1], s * p[2]]; }, C), neg); mal('cabina', rej(ad.N, 3, (a, b, i) => { const p = ad.p(i, .728), k = 1 - b * .2; return [p[0] - b * .1, .728 + .006 * Math.sin(b * PI), s * p[2] * (1 - b * .06)]; }, [0, -2, 0]), neg); void 0;
    const f = d => (q, y) => pd.frente(s * q, y, d);
    mal('cabina', piel(red([[.30, .60], [.50, .60], [.47, .47], [.32, .47]], .02), f(.003), C), sur, 1); const p = pd.frente(s * .70, .55, .004); { const n = new T.Mesh(cil(.036, .02, 22), M(0xb9c2c9, { metalness: .8, roughness: .2 })); n.position.set(...p); n.rotation.set(0, 0, PI / 2); n.rotation.order = 'YXZ'; n.rotation.y = -s * .5; g('lucesd').add(n); }
    const ci = (a, b, y0, y1, m) => mal('cabina', piel([[a, y0], [b, y0], [b, y1], [a, y1]], f(.004), C, 4), m, 1); ci(.72, .965, .655, .70, t.rojo); ci(.575, .72, .655, .70, t.blan); ci(.915, .965, .535, .655, t.rojo); ci(.915, .965, .40, .535, t.blan); ci(.36, .45, .645, .69, t.rojo); ci(.27, .36, .645, .69, t.blan); }
  mal('cabina', piel(red([[-.2, .60], [.2, .60], [.18, .47], [-.18, .47]], .02), (z, y) => pd.frente(z, y, .003), C), sur, 1); cinta('cabina', 'z', -.02, .14, .635, 1.166, .042, 2);
  /* por dentro */
  for (const z of [-.5, .38]) { pon('dentro', caj(.45, .13, .5, .05), M(0x3b4148), .1, 1.18, z); pon('dentro', caj(.12, .6, .46, .05), M(0x3b4148), -.18, 1.5, z); } pon('dentro', caj(.26, .2, 1.6, .06), M(0x24292f), .7, 1.32, 0); { const m = pon('dentro', new T.TorusGeometry(.2, .016, 10, 30), neg, .5, 1.45, -.42, [0, PI / 2, 0]); m.rotateX(-.9); } pon('base', caj(1.2, .4, 1.3, .03), chas, .25, .74, 0);

  /* ---- furgón ---- */
  const x1 = -.884, x0 = -5.488, L = x1 - x0, cx = (x0 + x1) / 2, y0 = .881, y1 = 3.11, Z = 1.1, yr = .985, yt = 2.98;
  pon('caja', caj(L - .02, yt - yr + .02, Z * 2 - .02, .008), rj, cx, (yt + yr) / 2, 0); pon('caja', caj(L, .035, Z * 2 - .02, .012), M(0xd9dcdc, { roughness: .6 }), cx, y1 - .02, 0);
  for (const s of [-1, 1]) {
    pon('caja', caj(L, y1 - yt, .035, .01), alu, cx, (y1 + yt) / 2, s * (Z - .012)); pon('caja', caj(L, .016, .05, .006), alu, cx, yt + .035, s * (Z - .012)); pon('caja', caj(L, yr - y0, .04, .008), riel, cx, (yr + y0) / 2, s * (Z - .012));
    pon('caja', caj(.075, yt - yr, .02, .006), alu, x1 - .037, (yt + yr) / 2, s * (Z - .003)); pon('caja', caj(.02, yt - yr, .06, .006), alu, x1 - .003, (yt + yr) / 2, s * (Z - .03)); pon('caja', caj(.09, y1 - y0, .025, .008), riel, x0 + .045, (y1 + y0) / 2, s * (Z - .003)); pon('caja', caj(.03, y1 - y0, .09, .008), riel, x0 + .005, (y1 + y0) / 2, s * (Z - .045));
    for (const x of [-2.3, -3.72]) pon('caja', caj(.006, yt - yr, .003, .001), M(0x8f0d15), x, (yt + yr) / 2, s * (Z - .009));
    for (let i = 0; i < 26; i++) for (const y of [yt + .012]) pon('caja', new T.SphereGeometry(.006, 6, 4), alu, x0 + .1 + i * (L - .2) / 25, y, s * (Z + .006));
    /* cintas del riel de abajo y de las esquinas */
    for (let i = 0; i < 9; i++) { const x = x1 - .28 - i * .535; pon('caja', caj(.14, .05, .004, .001), t.rojo, x, .932, s * (Z + .0095)); pon('caja', caj(.14, .05, .004, .001), t.blan, x + .14, .932, s * (Z + .0095)); }
    for (const [x, y, w, h, m] of [[x1 - .2, 2.93, .17, .05, 'blan'], [x1 - .36, 2.93, .15, .05, 'rojo'], [x1 - .037, 2.88, .07, .15, 'blan'], [x1 - .037, 2.66, .07, .26, 'rojo'], [x1 - .037, 1.06, .07, .14, 'blan'], [x0 + .16, 2.93, .15, .05, 'blan'], [-2.05, 2.93, .15, .05, 'blan'], [-2.2, 2.93, .15, .05, 'rojo'], [x0 + .125, 2.45, .055, .27, 'blan'], [x0 + .125, 1.72, .055, .27, 'blan'], [x0 + .125, 1.16, .055, .24, 'blan'], [x0 + .125, 2.18, .055, .25, 'rojo'], [x0 + .125, 1.46, .055, .25, 'rojo']]) pon('caja', caj(w, h, .004, .001), t[m], x, y, s * (Z - (x < -5.3 || Math.abs(x) > 1 ? .008 : -.009)));
    /* logo grande */
    const lg = new T.Mesh(new T.PlaneGeometry(1.1, 1.13), calco(vinil(0xf7f8f8, v.listo))); lg.position.set(s < 0 ? -3.07 : -3.2, 1.955, s * (Z - .006)); if (s < 0) lg.rotation.y = PI; g('caja').add(lg); cuerpo.push(lg);
    /* puerta lateral pequeña */
    const pa = -1.605, pb2 = -.975, pc = .955, pd2 = 1.93, pm = (pa + pb2) / 2; pon('caja', caj(pb2 - pa - .06, pd2 - pc - .06, .012, .004), rj, pm, (pc + pd2) / 2, s * (Z + .002));
    for (const [w, h, x, y] of [[pb2 - pa, .05, pm, pd2 - .02], [pb2 - pa, .035, pm, pc + .02], [.05, pd2 - pc, pa + .02, (pc + pd2) / 2], [.05, pd2 - pc, pb2 - .02, (pc + pd2) / 2]]) pon('caja', caj(w, h, .03, .006), riel, x, y, s * (Z + .008)); pon('caja', caj(.74, .055, .07, .01), riel, pm, 1.995, s * (Z + .03), [0, 0, 0]);
    for (const y of [1.75, 1.12]) { pon('caja', caj(.3, .055, .014, .006), alu, pa + .12, y, s * (Z + .024)); pon('caja', caj(.06, .12, .035, .012), alu, pa - .03, y, s * (Z + .018)); for (const x of [.06, .14, .22]) pon('caja', cil(.008, .012, 8), neg, pa + x, y, s * (Z + .033), [PI / 2, 0, 0]); }
    pon('caja', cil(.014, .94, 12), alu, pb2 - .13, 1.44, s * (Z + .032)); for (const y of [1.86, 1.66, 1.16, 1.02]) pon('caja', caj(.075, .05, .03, .01), alu, pb2 - .13, y, s * (Z + .024)); pon('caja', caj(.26, .035, .02, .008), alu, pb2 - .24, 1.275, s * (Z + .04)); pon('caja', caj(.045, .1, .03, .01), alu, pb2 - .23, 1.275, s * (Z + .03));
    /* láminas labradas y peldaño */
    pon('caja', caj(.13, .36, .006, .002), M(0x9d0f18, { roughness: .5, metalness: .25 }), -2.21, 1.165, s * (Z - .005)); pon('caja', caj(.13, .36, .006, .002), M(0x9d0f18, { roughness: .5, metalness: .25 }), -4.6, 1.165, s * (Z - .005));
    pon('base', caj(.3, .11, .05, .01), riel, -1.3, .66, s * 1.02); pon('base', caj(.055, .3, .04, .008), riel, -1.12, .76, s * 1.02, [0, 0, -.45]);
    /* salpicaderas negras */
    pon('base', caj(.02, .72, .42, .006), nem, -4.08, .53, s * .87); pon('base', caj(.02, .6, .42, .006), nem, -2.62, .56, s * .87, [0, 0, -.16]);
  }
  /* cara del frente */
  pon('caja', caj(.02, y1 - yt, Z * 2, .008), alu, x1 - .002, (y1 + yt) / 2, 0); pon('caja', caj(.02, yr - y0, Z * 2, .008), riel, x1 - .002, (y0 + yr) / 2, 0); cinta('caja', 'z', .62, 1.02, .93, x1 + .01, .05, 2); cinta('caja', 'z', -1.02, -.62, .93, x1 + .01, .05, 2, 1);
  for (const [z, m] of [[.93, 'blan'], [.42, 'blan'], [.27, 'rojo'], [-.12, 'rojo'], [-.27, 'blan'], [-.78, 'rojo'], [-.93, 'blan']]) pon('caja', caj(.004, .05, .15, .001), t[m], x1 - .008, 2.94, z);
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) pon('caja', new T.SphereGeometry(.009, 6, 4), alu, x1 - .008, 1.05 + i * .13, s * (Z - .085));
  for (const s of [-1, 1]) pon('caja', caj(.05, .035, .1, .012), M(0x7a3f26, { roughness: .4 }), x1 - .03, y1 + .01, s * .98);
  /* puertas de atrás */
  { const b = x0 - .012, ho = y1 - y0 - .24, cy = (y1 + y0) / 2 + .02; pon('caja', caj(.02, y1 - y0, Z * 2 - .16, .006), neg, x0 + .006, (y1 + y0) / 2, 0);
    for (const s of [-1, 1]) { pon('caja', caj(.03, ho, Z - .125, .01), rj, b, cy, s * (Z - .07) / 2 + s * .005); for (const z of [.11]) { pon('caja', cil(.015, ho + .04, 12), neg, b - .035, cy, s * z); for (const y of [1.0, 1.25, 1.9, 2.65, 2.93]) pon('caja', caj(.04, .06, .08, .012), neg, b - .03, y, s * z); } pon('caja', caj(.02, .035, .3, .008), neg, b - .055, 1.42, s * .27);
      for (const y of [1.2, 1.98, 2.78]) { pon('caja', caj(.02, .05, .26, .008), alu, b - .022, y, s * .9); pon('caja', caj(.085, .13, .075, .014), riel, x0 - .01, y, s * (Z + .012)); }
      pon('caja', caj(.004, .05, .15, .001), t.blan, b - .018, .96, s * .8); pon('caja', caj(.004, .05, .15, .001), t.rojo, b - .018, .96, s * .65); }
    const bi = new T.Mesh(new T.PlaneGeometry(.62, .56), calco(simbolo('#e9ebec', v.listo))); bi.position.set(b - .017, 2.3, .56); bi.rotation.y = -PI / 2; g('caja').add(bi); cuerpo.push(bi);
    const lg = new T.Mesh(new T.PlaneGeometry(.78, .8), calco(vinil(0xe9ebec, v.listo))); lg.position.set(b - .017, 2.26, -.56); lg.rotation.y = -PI / 2; g('caja').add(lg); cuerpo.push(lg);
    pon('caja', caj(.03, .1, Z * 2, .008), riel, x0 - .004, y0 + .04, 0); pon('caja', caj(.03, .1, Z * 2, .008), alu, x0 - .004, y1 - .045, 0);
    for (const s of [-1, 1]) { pon('lucest', caj(.05, .11, .2, .02), new T.MeshStandardMaterial({ color: 0xb81919, emissive: 0x8e0b0b, emissiveIntensity: .3, roughness: .25 }), x0 - .0, .78, s * .8); pon('lucest', caj(.05, .11, .09, .02), new T.MeshStandardMaterial({ color: 0xef8f1c, emissive: 0xc96d00, emissiveIntensity: .25, roughness: .25 }), x0, .78, s * .64); pon('base', caj(.06, .5, .07, .01), neg, x0 + .12, .66, s * .55, [0, 0, .25]); }
    pon('base', caj(.13, .055, 1.9, .012), riel, x0 - .02, .44, 0); pon('base', caj(.02, .12, .34, .004), t.blan, x0 - .02, .78, 0); }
  /* bidón azul que lleva debajo */
  pon('base', caj(.42, .3, .26, .05, 5), M(0x1b56a8, { roughness: .4 }), -4.3, .72, -.78); pon('base', cil(.03, .04, 14), M(0x123a73), -4.24, .57, -.92, [PI / 2, 0, 0]); pon('base', caj(.44, .04, .28, .008), nem, -4.3, .76, -.78);
  /* bastidor, tanque, batería y transmisión */
  for (const z of [-.4, .4]) { pon('base', caj(6.0, .2, .07, .01), chas, -2.35, .72, z); for (const x of [-3.29, 0]) for (let i = 0; i < 4; i++) pon('base', caj(1.2 - i * .22, .022, .07, .005), chas, x, .47 + i * .027, z * 1.12); }
  for (let i = 0; i < 12; i++) pon('base', caj(.06, .08, 2.06, .008), chas, -1.05 - i * .39, .845, 0); pon('base', cil(.05, 3, 14), chas, -1.7, .55, 0, [0, 0, PI / 2]);
  pon('tanque', cil(.24, .85, 32), M(0x3a3f43, { metalness: .4, roughness: .5 }), -1.55, .60, .72, [0, 0, PI / 2]); pon('tanque', cil(.045, .05, 16), neg, -1.35, .84, .8); pon('bateria', caj(.5, .32, .32, .03), nem, -1.55, .62, -.74); pon('motor', caj(.8, .4, .5, .05), M(0x6d757d, { metalness: .5, roughness: .5 }), -.1, .85, 0); pon('base', caj(.1, .75, .14, .02), neg, -.56, 1.13, .82);
  for (const x of [-2.55, -2.45]) pon('base', cil(.02, .12, 10), M(0xb7b3a4), x + .75, .82, .93);
  /* ruedas */
  const r = .388, op = { gom, sur }, eje = (x, z, s, hon) => { const w = llanta(t, r, .205, .222, op); w.position.set(x, r, z); if (hon !== null) w.add(rin(s, .222, aro, sur, 6, .026, .163, hon, .07, .205)); if (hon !== null) { const c = new T.Mesh(cil(.055, .1, 22, .066), aro); c.rotation.x = s * PI / 2; c.position.z = s * (hon + .035); w.add(c); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .5, u = new T.Mesh(cil(.012, .03, 8), M(0x8b9094, { metalness: .7 })); u.rotation.x = PI / 2; u.position.set(Math.cos(a) * .098, Math.sin(a) * .098, s * (hon + .012)); w.add(u); } } w.traverse(q => { q.castShadow = true; }); g('llantas').add(w); R.push(w); };
  for (const s of [-1, 1]) { eje(0, s * .835, s, .045); eje(-3.29, s * .905, s, -.045); eje(-3.29, s * .665, s, null); } for (const x of [0, -3.29]) { pon('base', cil(.06, 1.6, 16), chas, x, r, 0, [PI / 2, 0, 0]); } pon('base', new T.SphereGeometry(.17, 20, 14), chas, -3.29, r, 0);
  return fin(t, 2.17, r, 1.12, pl);
}

/* ================= ISUZU D-MAX, furgón blanco ================= */
const paso = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export function dmax(v) {
  const t = taller(), { G, P, R, cuerpo, g, mal, pon, caj, cil, tubo, rej, red, piel, raya, cinta } = t, C = [-.6, .7, 0];
  const pint = LK(0xf3f5f7), neg = M(0x24272b, { roughness: .7 }), nem = M(0x1c1e20, { roughness: .88 }), gris = M(0x4a4f56, { roughness: .55, metalness: .1 }), chas = M(0x26292c, { roughness: .75, metalness: .2 }), junta = M(0x59616a, { roughness: .8 }), crom = M(0xe7ecf1, { metalness: .95, roughness: .14 }), gom = M(0x1b1c1e, { roughness: .9 }), sur = M(0x0e0f10, { roughness: 1 }), aro = M(0xaeb3b7, { metalness: .65, roughness: .4 }), alu = M(0x9b9fa3, { metalness: .6, roughness: .45 }), vid = new T.MeshPhysicalMaterial({ color: 0x18222c, roughness: .05, clearcoat: 1, transparent: true, opacity: .84 });
  const lam = LK(0xf0f1f0, { roughness: .42, clearcoat: .3 });
  /* carrocería de abajo */
  const o = { F: suave([[.10, .80], [.22, .90], [.55, .94], [.75, .925], [.9, .885], [1.0, .84], [1.1, .8]]), B: suave([[.3, -1.755], [.7, -1.775], [1.1, -1.79]]), W: suave([[.25, .86], [.42, .89], [.75, .905], [.96, .888], [1.1, .86]]), rx: suave([[.35, .43], [.6, .43], [.8, .5]]), rz: suave([[.35, .37], [.6, .37], [.8, .45]]), arco: .03, plus: (x, y) => -.045 * paso((x + .25) / .75) * paso((y - .84) / .14) + .022 * Math.exp(-(((x) / .42) ** 2)) * Math.exp(-(((y - .72) / .3) ** 2)) };
  const pl = planta(o), nl = 70, an = anillo(pl, o, nl, 22, 14), cen = suave([[-.6, 1.17], [-.3, 1.15], [0, 1.142], [.28, 1.112], [.64, 1.035], [.79, .995], [.86, .985], [.95, .985]]), hom = suave([[-1.79, 1.10], [-1.62, 1.105], [-.6, 1.06], [-.35, 1.10], [0, 1.11], [.29, 1.075], [.45, 1.035], [.7, .998], [.86, .985], [.95, .985]]);
  const bajo = x => x < -.415 ? .315 : x < .405 ? .335 + Math.sqrt(Math.max(0, .42 * .42 - x * x)) : .235, rs = .05;
  const nv = 30, nr = 7, bor = (i) => { const x = an.p(i, .9)[0]; return hom(x) - rs * .9; };
  for (const s of [-1, 1]) for (const m of [pint, OSC]) mal('cabina', rej(an.N, nv + nr, (a, b, i, j) => { const x = an.p(i, .5)[0], y0 = i <= nl ? bajo(x) : .235 - .125 * Math.min(1, (i - nl) / 18), y1 = bor(i); if (j <= nv) { const p = an.p(i, y0 + (y1 - y0) * j / nv); return [p[0], p[1], s * p[2]]; } const f = (j - nv) / nr * PI / 2, p = an.p(i, y1), k = rs * (1 - Math.cos(f)), l = Math.hypot(Math.max(0, p[0] - .2), p[2]) || 1; return [p[0] - k * Math.max(0, p[0] - .2) / l, y1 + rs * .9 * Math.sin(f), s * Math.max(0, p[2] - k * p[2] / l)]; }, C), m, m === OSC);
  const borde = i => { const y1 = bor(i), p = an.p(i, y1), l = Math.hypot(Math.max(0, p[0] - .2), p[2]) || 1; return [p[0] - rs * Math.max(0, p[0] - .2) / l, y1 + rs * .9, Math.max(0, p[2] - rs * p[2] / l)]; };
  const capo = (x, z, zs, ye) => { const w = Math.min(1, Math.abs(z) / Math.max(.001, zs)), c = Math.max(ye, cen(x)); return ye + (c - ye) * (1 - Math.pow(w, 2.6)); };
  mal('cabina', rej(an.N, 26, (a, b, i) => { const p = borde(i), w = 1 - 2 * b; p[2] = Math.max(p[2], .012); return [p[0], capo(p[0], p[2] * w, p[2], p[1]), p[2] * w]; }, [-.4, -3, 0]), pint);
  /* cabina de vidrio */
  const oc = { F: y => -.24 - (y - 1.163) * 1.837, B: suave([[1.0, -1.79], [1.12, -1.785], [1.55, -1.665]]), W: suave([[.96, .882], [1.1, .862], [1.26, .81], [1.53, .715]]), rx: () => .27, rz: () => .33, arco: .07 }, pc = planta(oc), nc = 40, ac = anillo(pc, oc, nc, 12, 14), tc = 1.53, Cc = [-1.2, 1.2, 0];
  for (const s of [-1, 1]) mal('cabina', rej(ac.N, 24, (a, b, i, j) => { if (j <= 16) { const p = ac.p(i, 1.0 + (tc - 1.0) * j / 16); return [p[0], p[1], s * p[2]]; } const f = (j - 16) / 8 * PI / 2, r = .05, p = ac.p(i, tc), c = -1.3, l = Math.hypot(p[0] - c, p[2]), k = 1 - r * (1 - Math.cos(f)) / l; return [c + (p[0] - c) * k, tc + .04 * Math.sin(f), s * p[2] * k]; }, Cc), pint);
  mal('cabina', rej(ac.N, 16, (a, b, i) => { const p = ac.p(i, tc), c = -1.3, k = 1 - .05 / Math.hypot(p[0] - c, p[2]), x = c + (p[0] - c) * k, w = 1 - 2 * b, u = (x + 1.7) / .8; return [x, tc + .039 + .045 * (1 - w * w) * Math.max(0, Math.sin(Math.min(1, Math.max(0, u)) * PI) * .5 + .5 * Math.min(1, (ac.p(ac.N, tc)[0] - x) * 6)), p[2] * k * w]; }, [-1.2, -3, 0]), pint);
  mal('cabina', rej(6, 24, (a, b) => { const y = .33 + b * 1.23; const B = y < 1.05 ? o.B(y) : oc.B(y), W = y < 1.05 ? o.W(y) : oc.W(y); return [B + .003, y, (a * 2 - 1) * W]; }, [2, 1, 0]), pint); { const m = pon('cabina', caj(.01, .3, 1.05, .004), vid, -1.725, 1.33, 0, [0, 0, -.27]); void m; }
  const fc = d => (z, y) => pc.frente(z, y, d), pb = k => red([[-.93 + k, 1.125 + k * .3], [-.45, 1.15 + k * .3, .2], [0, 1.158 + k * .3, .3], [.45, 1.15 + k * .3, .2], [.93 - k, 1.125 + k * .3], [.77 - k, 1.512 - k * .5], [0, 1.538 - k * .5, .3], [-.77 + k, 1.512 - k * .5]], .035);
  mal('cabina', piel(pb(0), fc(.004), Cc, 5), neg); mal('cabina', piel(pb(.035), fc(.009), Cc, 5), vid);
  for (const [a, b] of [[.58, -.02], [-.02, -.6]]) mal('cabina', tubo([pc.frente(a, 1.165, .025), pc.frente((a + b) / 2, 1.20, .03), pc.frente(b, 1.205, .025)], .008), neg);
  const MF = [1.040847, -0.022336, -0.622984, 0.184786, -0.59821, 2.085039, -0.609591, -0.704226, -0.243185, -0.026289, -0.189589, 1.0], ft = new T.MeshPhysicalMaterial({ map: foto('faro-dmax.webp', v.listo), roughness: .25, clearcoat: .6 });
  for (const s of [-1, 1]) {
    const la = d => (x, y) => pl.lado(s)(x, y, d), lc = d => (x, y) => pc.lado(s)(x, y, d), es = d => (q, y) => pl.frente(s * q, y, d), q = (x, y) => pl.q(x, y);
    const ve = k => red([[-.575 - k, 1.075 + k * .6, .02], [-.68 - k * .5, 1.233 - k * .6], [-.868, 1.378 - k, .12], [-1.10, 1.478 - k, .12], [-1.545 + k, 1.518 - k, .03], [-1.56 + k, 1.10 + k * .6, .03]], .05);
    mal('cabina', piel(ve(0), lc(.003), Cc), neg); mal('cabina', piel(ve(.02), lc(.006), Cc), vid); mal('cabina', piel(red([[-.585, 1.08], [-.69, 1.21], [-.72, 1.085]], .01), lc(.008), Cc), neg);
    mal('cabina', raya([[-.568, 1.085], [-.553, .8], [-.565, .5], [-.582, .36]], la(.003), .008, C), junta, 1); mal('cabina', raya([[-.582, .36], [-1.1, .35], [-1.70, .345], [-1.725, .42], [-1.73, .8], [-1.69, 1.07]], la(.003), .007, C), junta, 1); mal('cabina', raya([[-1.68, 1.11], [-1.675, 1.3], [-1.655, 1.53]], lc(.003), .007, Cc), junta, 1);
    mal('cabina', raya([[-.44, 1.045], [-.2, 1.063], [0, 1.063], [.2, 1.043], [.33, 1.02], [.42, .995]], la(.002), .007, C), junta, 1); mal('cabina', raya([[-.6, .97], [-1.74, 1.0]], la(.002), .004, C), M(0xd5dade), 1);
    /* manija, direccional, números */
    { const p = pl.lado(s)(-1.51, .95, .024); pon('cabina', caj(.26, .03, .025, .012), neg, ...p); const n = pl.lado(s)(-1.46, .95, -.022); const e = new T.Mesh(new T.SphereGeometry(.06, 20, 12), M(0xdfe3e6)); e.position.set(...n); e.scale.set(1.1, .8, .5); g('cabina').add(e); pon('cabina', caj(.07, .038, .016, .008), M(0xe0611b, { roughness: .3 }), ...pl.lado(s)(-.655, .862, .006)); }
    const let2 = (tx, x, y, w, h, gi, f, c) => { const m = new T.Mesh(rej(12, 4, (a, b) => { const X = (a - .5) * w, Y = (b - .5) * h, cs = Math.cos(gi), sn = Math.sin(gi); return f(x - s * -1 * (X * cs) * 1, y + Y * cs + X * sn, .004); }, C), calco(tx)); const u = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 12; i++) u.push(i / 12, j / 4); m.geometry.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g('cabina').add(m); cuerpo.push(m); };
    let2(letras(v.placa.replace('-', ''), '#1d3f78', 1024, 240), -1.107, .73, .625, .145, 0, pl.lado(s)); let2(letras(v.unidad || '', '#1d3f9a', 420, 220),   .248, .973, .2, .098, s * -.09, pl.lado(s));
    /* todo lo negro del frente */
    const cl = [[0, .943], [.45, .943, .01], [.60, .925, .02], [.70, .88], [.70, .80], [.86, .79], [1.02, .80], [q(.412, .814), .817], [q(.222, .71), .705]]; for (let i = 1; i <= 8; i++) { const x = .222 + (.405 - .222) * i / 8; cl.push([q(x, .5), Math.max(.24, .337 + Math.sqrt(Math.max(0, .166 - x * x)))]); } cl.push([q(.385, .3), .225], [q(.6, .3), .16], [.42, .118], [0, .112]);
    mal('cabina', piel(cl, es(.006), C, 5), neg);
    /* faro */
    const F0 = red([[1.102, .977], [1.061, .995], [.999, .994], [.867, .966], [.71, .914], [.693, .887], [.654, .819], [.723, .76], [.848, .767], [.968, .771], [1.023, .782], [1.041, .852], [1.076, .917]], .02);
    mal('lucesd', deFoto(piel(F0, es(.008), C, 5), MF, s, .037), ft);
    mal('lucesd', piel(F0, es(.014), C, 4), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .1, roughness: .03, clearcoat: 1, depthWrite: false }), 1);
    /* parrilla: molduras en flecha y tomas */
    const fr = (p, d, m) => mal('cabina', piel(p, es(d), C, 4), m, 1);
    fr(red([[0, .938], [.44, .938], [.585, .915], [.53, .80], [.40, .845], [.26, .83], [.20, .80], [0, .80]], .012), .011, gris); fr(red([[.20, .905], [.44, .912], [.36, .853], [.21, .858]], .008), .014, sur); mal('cabina', raya([[.0, .928], [.44, .928]], es(.013), .008, C), M(0x5d636b, { roughness: .5 }), 1);
    fr(red([[.36, .79], [.525, .775], [.455, .592], [0, .59], [0, .665], [.27, .665]], .012), .011, gris); fr(red([[0, .762], [.345, .768], [.27, .70], [0, .69]], .008), .013, sur); fr(red([[.545, .77], [.565, .77], [.50, .60], [.475, .60]], .005), .012, sur);
    fr(red([[0, .50], [.52, .515], [.56, .47], [.50, .40], [0, .39]], .02), .008, sur); for (const y of [.47, .425]) mal('cabina', tubo([0, .15, .3, .5].map(z => pl.frente(s * z, y, .012)), .010), neg); fr(red([[0, .36], [.42, .37], [.36, .24], [0, .235]], .03), .010, nem);
    { const a = pl.frente(s * .80, .555, -.002), b = pl.frente(s * .80, .555, .02), m = new T.Mesh(new T.TorusGeometry(.05, .012, 10, 28), nem); m.position.set(...a); m.lookAt(b[0] * 2 - a[0], b[1], b[2] * 2 - a[2]); g('cabina').add(m); const d = new T.Mesh(new T.CircleGeometry(.047, 24), sur); d.position.copy(m.position); d.quaternion.copy(m.quaternion); d.translateZ(.004); g('cabina').add(d); }
    /* espejo, paso de rueda y faldón */
    pon('cabina', caj(.16, .165, .2, .055, 6), neg, -.66, 1.168, s * 1.045, [0, s * .2, 0]); pon('cabina', caj(.09, .05, .16, .02), neg, -.64, 1.10, s * .93); pon('cabina', caj(.004, .13, .15, .002), M(0xbfd0dc, { metalness: .9, roughness: .06 }), -.742, 1.168, s * 1.062, [0, s * .2, 0]);
    mal('base', rej(26, 1, (a, b) => { const f = -.1 + a * (PI + .2); return [Math.cos(f) * .418, .372 + Math.sin(f) * .418, s * (.905 - b * .4)]; }, [0, .335, s * .6]), new T.MeshStandardMaterial({ color: 0x141618, roughness: .95, side: T.DoubleSide })); pon('base', caj(.016, .3, .22, .005), nem, -.425, .38, s * .79);
    pon('cabina', caj(1.2, .035, .1, .012), pint, -1.16, .325, s * .83); pon('cabina', caj(.075, .012, .02, .005), neg, -1.17, 1.578, s * .60, [0, 0, .06]);
  }
  mal('cabina', piel(red([[-.187, .894], [.187, .894], [.187, .806], [-.187, .806]], .008), (z, y) => pl.frente(z, y, .018), C), nem); for (const z of [-.13, -.05, .06, .13]) pon('cabina', cil(.012, .004, 12), sur, ...pl.frente(z, .85, .020), [0, 0, PI / 2]);
  { const n = 7, a = [.555, .50, .329, .152, -.027, -.207, -.391, -.57]; for (let i = 0; i < n; i++) mal('cabina', piel([[a[i], .612], [a[i + 1], .612], [a[i + 1], .545], [a[i], .545]], (z, y) => pl.frente(z, y, .014), C, 3), i % 2 ? t.blan : t.rojo, 1); }
  mal('cabina', piel(red([[-.17, .33], [.17, .33], [.17, .27], [-.17, .27]], .006), (z, y) => pl.frente(z, y, .014), C), nem, 1);
  for (const z of [-.37, .37]) { pon('dentro', caj(.45, .12, .46, .05), M(0x4b5057), -1.15, .92, z); pon('dentro', caj(.12, .52, .44, .05), M(0x4b5057), -1.45, 1.17, z, [0, 0, .12]); pon('dentro', caj(.08, .16, .24, .04), M(0x4b5057), -1.5, 1.46, z); } pon('dentro', caj(.4, .14, 1.35, .05), M(0x24292f), -.55, 1.07, 0); { const m = pon('dentro', new T.TorusGeometry(.18, .014, 10, 30), neg, -.85, 1.13, -.37, [0, PI / 2, 0]); m.rotateX(-.45); }

  /* ---- furgón ---- */
  const x1 = -1.943, x0 = -4.37, L = x1 - x0, cx = (x0 + x1) / 2, y0 = .71, y1 = 2.79, Z = 1.033, cy = (y0 + y1) / 2, HH = y1 - y0;
  pon('caja', caj(L - .01, HH - .01, Z * 2 - .01, .008), lam, cx, cy, 0);
  for (const s of [-1, 1]) {
    pon('caja', caj(.075, HH, .016, .005), alu, x1 - .037, cy, s * (Z + .001)); pon('caja', caj(.016, HH, .075, .005), alu, x1 + .001, cy, s * (Z - .037)); pon('caja', caj(.05, HH, .016, .005), alu, x0 + .025, cy, s * (Z + .001));
    pon('caja', caj(L, .05, .016, .005), alu, cx, y1 - .025, s * (Z + .001)); pon('caja', caj(L, .07, .02, .005), alu, cx, y0 + .035, s * (Z + .003));
    for (const [x, c] of [[-2.05, 'rojo'], [-2.18, 'blan'], [-2.72, 'blan'], [-2.86, 'rojo'], [-3.5, 'blan'], [-3.64, 'rojo'], [-4.18, 'blan'], [-4.32, 'rojo']]) pon('caja', caj(.135, .045, .004, .001), t[c], x, y0 + .035, s * (Z + .0145)); pon('caja', caj(.14, .045, .004, .001), t.blan, x0 + .28, y1 - .025, s * (Z + .0105)); pon('caja', caj(.2, .045, .004, .001), t.rojo, x0 + .11, y1 - .025, s * (Z + .0105)); pon('caja', caj(.045, .13, .004, .001), t.rojo, x0 + .025, y1 - .12, s * (Z + .0105));
    const lg = new T.Mesh(new T.PlaneGeometry(.95, .68), calco(vinil(0xb3202c, v.listo, 0, 1))); lg.position.set(-3.12, 1.998, s * (Z - .002)); if (s < 0) lg.rotation.y = PI; g('caja').add(lg); cuerpo.push(lg);
    pon('base', caj(.016, .55, .28, .005), nem, -3.62, .42, s * .84);
  }
  pon('caja', caj(.3, .21, .012, .001), M(0xc9cccd), -3.2, 1.325, Z - .001); pon('caja', caj(.05, .07, .02, .008), neg, -3.95, .87, -(Z + .004));
  pon('caja', caj(.016, .05, Z * 2, .005), alu, x1 + .001, y1 - .025, 0); pon('caja', caj(.016, .05, Z * 2, .005), alu, x1 + .001, y0 + .025, 0);
  /* equipo de frío, placa del fabricante y bajante */
  { const m = LK(0xf4f5f5, { roughness: .38 }), of = { F: suave([[2.10, .19], [2.14, .285], [2.2, .315], [2.3, .312], [2.36, .285], [2.40, .2]]), B: () => 0, W: suave([[2.10, .50], [2.15, .545], [2.36, .54], [2.40, .47]]), rx: () => .17, rz: () => .34, arco: .02 }, pf = planta(of), af = anillo(pf, of, 6, 16, 16), zc = -.085, mv = f => (z, y) => { const p = f(z, y); return [p[0] + x1, p[1], p[2] + zc]; }, Cf = [x1, 2.25, zc];
    for (const s of [-1, 1]) { mal('caja', rej(af.N, 12, (a, b, i) => { const p = af.p(i, 2.115 + b * .275); return [p[0] + x1, p[1], s * p[2] + zc]; }, Cf), m); for (const [b, d] of [[2.115, 9], [2.39, -9]]) mal('caja', rej(af.N, 4, (a, u, i) => { const p = af.p(i, b); return [p[0] * (1 - u) + x1, b + Math.sin(u * 1.5) * -.02 * Math.sign(d), s * p[2] * (1 - u * .4) + zc]; }, [x1, 2.25 , zc]), m); }
    const fz = d => mv((z, y) => pf.frente(z, y, d)); for (const [y, h, zs] of [[2.345, .032, [[.10, -.03], [-.09, -.27], [-.33, -.44]]], [2.262, .04, [[.09, -.10], [-.35, -.47]]], [2.185, .036, [[.09, -.12], [-.17, -.30], [-.35, -.47]]]]) for (const [a, b] of zs) mal('caja', piel(red([[a, y + h / 2], [b, y + h / 2], [b, y - h / 2], [a, y - h / 2]], .012), fz(.004), Cf), sur, 1);
    for (const y of [2.304, 2.223]) mal('caja', tubo([.62, .4, .2, 0, -.2, -.4, -.62].map(z => fz(.004)(z, y)), .009, 40), m);
    const ov = () => { const [c, k, tx] = lienzo(256, 130); k.fillStyle = '#1f3f86'; k.beginPath(); k.ellipse(128, 65, 124, 62, 0, 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = '700 40px Arial, sans-serif'; k.textAlign = 'center'; k.fillText('HUABON', 134, 79); return tx; }, et = (tx, w0, h0, z, y, x) => { const q = new T.Mesh(new T.PlaneGeometry(w0, h0), calco(tx)); q.position.set(x, y, z); q.rotation.y = PI / 2; g('caja').add(q); cuerpo.push(q); }, pe = (tx, w0, h0, z, y) => { const q = new T.Mesh(rej(8, 3, (a, b) => fz(.006)(z - (a - .5) * w0, y + (b - .5) * h0), Cf), calco(tx)), u = []; for (let j = 0; j <= 3; j++) for (let i = 0; i <= 8; i++) u.push(i / 8, j / 3); q.geometry.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g('caja').add(q); cuerpo.push(q); }; pe(ov(), .15, .075, -.225, 2.264); pe(ov(), .14, .085, .475, 2.30); pe(letras('HT-280', '#33383d', 256, 70), .13, .045, .475, 2.18);
    et((() => { const [c, k, tx] = lienzo(200, 100); k.fillStyle = '#dfe4e7'; k.fillRect(0, 0, 200, 100); return tx; })(), .27, .13, -.66, 2.565, x1 + .012);
    { const [c, k, tx] = lienzo(256, 200); k.fillStyle = '#dfe3e6'; k.fillRect(0, 0, 256, 200); k.strokeStyle = '#9aa1a7'; k.lineWidth = 6; k.strokeRect(3, 3, 250, 194); k.fillStyle = '#1f3f86'; k.beginPath(); k.ellipse(128, 62, 104, 40, 0, 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = '700 32px Arial'; k.textAlign = 'center'; k.fillText('HUABON', 132, 73); k.fillStyle = '#7a8288'; for (let i = 0; i < 4; i++) k.fillRect(24, 120 + i * 18, 208 - i * 22, 7); et(tx, .28, .2, .675, 2.436, x1 + .012); }
    pon('caja', caj(.03, 1.0, .045, .008), alu, x1 + .02, 1.63, .46); pon('caja', cil(.05, 1.16, 22), M(0xe9e7e0, { roughness: .5 }), x1 + .06, 1.785, -.86); for (const y of [2.3, 1.4]) pon('caja', cil(.056, .05, 22), M(0xd9d7d0), x1 + .06, y, -.86); for (const y of [2.14, 1.5]) pon('caja', cil(.053, .014, 22), alu, x1 + .06, y, -.86); }
  /* atrás */
  { const b = x0 - .012, ps = M(0x85898c, { metalness: .5, roughness: .5 }); for (const z of [-.965, -.265, .39, .965]) pon('caja', caj(.03, HH - .04, .055, .008), ps, b, cy, z); pon('caja', caj(.035, .2, Z * 2, .008), ps, b, y0 + .11, 0); pon('caja', caj(.03, .15, Z * 2, .008), ps, b, y1 - .075, 0); for (const s of [-1, 1]) { pon('caja', caj(.004, .05, .16, .001), t.rojo, b - .018, y1 - .06, s * .93); pon('caja', caj(.004, .05, .15, .001), t.blan, b - .018, y1 - .06, s * .775); } pon('caja', caj(.12, .02, Z * 2 + .02, .006), ps, x0 - .05, y1 - .01, 0, [0, 0, .12]);
    pon('caja', cil(.014, 1.98, 12), alu, b - .035, 1.74, -.155); for (const y of [2.6, 1.64, .82]) pon('caja', caj(.04, .11, .09, .01), alu, b - .025, y, -.17); pon('caja', caj(.02, .035, .4, .012), M(0x6b5a50, { metalness: .4 }), b - .045, 1.39, -.38); pon('caja', caj(.03, .14, .065, .01), alu, b - .03, 1.41, -.36);
    for (const y of [2.47, 1.04]) { for (const [z, w] of [[-.86, .27], [.29, .24], [.86, .27]]) pon('caja', caj(.018, .06, w, .012), alu, b - .02, y, z); for (const z of [-1.0, .40, 1.0]) pon('caja', caj(.04, .13, .05, .01), alu, b - .02, y, z); } for (const z of [-.42, .06, .74]) pon('caja', caj(.02, .07, .06, .008), nem, b - .008, .98, z);
    const et = (tx, w, h, z, y, d = .004) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), calco(tx)); q.position.set(x0 - .006 - d, y, z); q.rotation.y = -PI / 2; g('caja').add(q); cuerpo.push(q); };
    et(letras(v.unidad || '', '#1d3f9a', 420, 200), .22, .10, -.80, 2.585); { const [c, k, tx] = lienzo(360, 180); k.fillStyle = '#eef0ee'; k.fillRect(0, 0, 360, 180); k.fillStyle = '#1d7f7c'; k.fillRect(0, 0, 360, 40); k.fillStyle = '#e9efe9'; k.font = '700 28px Arial'; k.textAlign = 'center'; k.fillText('PANAMA', 180, 30); k.fillStyle = '#23303a'; k.font = '700 92px "Arial Narrow", Arial'; k.fillText(v.placa.replace('-', ''), 180, 132, 330); k.strokeStyle = '#5c6670'; k.lineWidth = 9; k.strokeRect(4, 4, 352, 172); et(tx, .33, .175, -.755, 2.335, .01); }
    { const [c, k, tx] = lienzo(256, 256); k.fillStyle = '#efe9e2'; k.beginPath(); k.arc(128, 128, 120, 0, 7); k.fill(); k.strokeStyle = '#a3262c'; k.lineWidth = 7; k.stroke(); k.fillStyle = '#23262a'; k.textAlign = 'center'; k.font = '700 26px Arial'; k.fillText('VELOCIDAD MÁXIMA', 128, 92, 200); k.fillText('PERMITIDA', 128, 122); k.font = '800 48px Arial'; k.fillText('80 KPH', 128, 176); et(tx, .19, .19, .62, 1.27); }
    pon('caja', new T.SphereGeometry(.035, 18, 12), M(0xe8eaeb), x0 - .07, y1 + .035, .1).scale.set(1, 1.3, 1);
    for (const s of [-1, 1]) { pon('lucest', caj(.03, .15, .37, .008), alu, x0 - .025, .785, s * .80); [[.92, 0xef8f1c], [.80, 0xd21a1a], [.685, 0xe9e6cf]].forEach(([z, c]) => pon('lucest', caj(.02, .115, .105, .006), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .28, roughness: .3 }), x0 - .04, .785, s * z)); pon('base', caj(.03, .3, .04, .005), t.rojo, x0 - .06, .55, s * .58); pon('base', caj(.032, .1, .042, .005), t.blan, x0 - .06, .58, s * .58); }
    cinta('caja', 'z', -.6, .6, .715, x0 - .032, .045, 6, 1); pon('base', caj(.24, .045, 1.95, .006), alu, x0 - .14, .43, 0); cinta('base', 'z', -.97, .97, .43, x0 - .262, .044, 10, 1); }
  /* bastidor y mecánica */
  for (const z of [-.42, .42]) { pon('base', caj(4.7, .15, .06, .01), chas, -1.9, .5, z); pon('base', caj(1.25, .02, .06, .005), chas, -3.09, .36, z * 1.2); } for (let i = 0; i < 8; i++) pon('base', caj(.05, .1, 1.95, .008), chas, -2.05 - i * .32, .64, 0); pon('base', cil(.035, 2.2, 14), chas, -1.9, .4, 0, [0, 0, PI / 2]); pon('tanque', caj(.8, .22, .4, .05), nem, -2.35, .44, .55); pon('motor', caj(.6, .4, .5, .05), M(0x6d757d, { metalness: .5 }), .15, .7, 0); pon('base', cil(.07, .55, 18), alu, -3.9, .42, .3, [0, 0, PI / 2]); pon('base', caj(1.5, .3, 1.2, .04), chas, -.8, .55, 0); pon('base', caj(1.1, .5, 1.2, .04), sur, .1, .66, 0);
  const r = .335, op = { gom, sur }; for (const s of [-1, 1]) for (const x of [0, -3.092]) { const w = llanta(t, r, .215, .195, op); w.position.set(x, r, s * .765); w.add(rin(s, .195, aro, sur, 14, .0125, .150, .05, .058, .215)); const c = new T.Mesh(cil(.036, .05, 22, .046), M(0x5b6064, { metalness: .4 })); c.rotation.x = s * PI / 2; c.position.z = s * .072; w.add(c); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, u = new T.Mesh(cil(.010, .024, 8), M(0x6f7579, { metalness: .7 })); u.rotation.x = PI / 2; u.position.set(Math.cos(a) * .078, Math.sin(a) * .078, s * .06); w.add(u); } w.traverse(q => { q.castShadow = true; }); g('llantas').add(w); R.push(w); }
  for (const x of [0, -3.092]) pon('base', cil(.045, 1.4, 16), chas, x, r, 0, [PI / 2, 0, 0]); pon('base', new T.SphereGeometry(.13, 20, 14), chas, -3.092, r, 0);
  for (const k of ['cabina', 'lucesd', 'dentro']) g(k).position.y = .037;
  return fin(t, 1.83, r, .92, pl);
}
/* se centra para girarlo sobre su mitad */
function fin(t, cx, rad, so, pl) { const G = new T.Group(); t.G.position.x = cx; G.add(t.G); G.userData.dentro = t.G; return { G, P: t.P, R: t.R, cuerpo: t.cuerpo.filter(o => !['llantas', 'motor', 'tanque', 'bateria'].includes(o.parent.userData.parte)), rad, so, pl }; }
export const MODELOS = { hino, dmax };
