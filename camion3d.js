/* El camión en tres dimensiones: se gira, se ve por dentro y se toca por partes. Medidas en metros; x hacia adelante. */
import * as T from './three.module.min.js';
import { MODELOS } from './modelos3d.js';
const V3 = T.Vector3, PI = Math.PI;
const COL = { bueno: 0x00792f, mal: 0xf5b301, grave: 0xd64045, elegido: 0x0b5394 };

/* cada parte: hacia dónde mira la cámara (giro, altura, distancia) y dónde va su marca */
export const PARTES = {
  motor: { a: [1.9, 1.15, 0], c: [.72, .3, 5.2], dentro: 1 }, frenos: { a: [2.02, .5, 1.02], c: [.95, .12, 4.4], dentro: 1 }, llantas: { a: [-1.75, .52, 1.12], c: [1.95, .1, 4.8] },
  lucesd: { a: [2.86, 1.08, .74], c: [.42, .12, 4.4] }, lucest: { a: [-3.2, .86, .86], c: [2.55, .12, 4.6] }, cabina: { a: [2.3, 2.1, .98], c: [.8, .26, 5.2] },
  caja: { a: [-1.05, 2.45, 1.08], c: [2.35, .3, 7.6] }, bateria: { a: [.35, .72, 1.0], c: [1.35, .16, 4.4] }, tanque: { a: [.2, .74, -1.0], c: [-1.35, .16, 4.6] }, seguridad: { a: [1.05, 1.5, .5], c: [1.15, .34, 5], dentro: 1 }
};
function mat(c, o) { return new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .55, metalness: .05 }, o)); }

function arma(v) {
  const G = new T.Group(), P = {}, R = [], cuerpo = [];
  const pint = new T.MeshPhysicalMaterial({ color: v.cab, roughness: .32, metalness: 0, clearcoat: .7, clearcoatRoughness: .18 }), box = new T.MeshPhysicalMaterial({ color: v.caja, roughness: .42, clearcoat: .25, clearcoatRoughness: .4 });
  const alu = mat(0xb9c1ca, { metalness: .85, roughness: .36 }), neg = mat(0x23272d, { roughness: .72 }), gom = mat(0x1a1c1f, { roughness: .88 }), chas = mat(0x33383f, { roughness: .6, metalness: .3 }), vid = new T.MeshPhysicalMaterial({ color: 0x17222e, roughness: .06, metalness: 0, clearcoat: 1, transparent: true, opacity: .88 }), crom = mat(0xe7ecf1, { metalness: .95, roughness: .16 });
  const g = k => P[k] || (P[k] = new T.Group(), P[k].userData.parte = k, G.add(P[k]), P[k]);
  const pon = (k, geo, m, x, y, z, r) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); if (r) o.rotation.set(r[0] || 0, r[1] || 0, r[2] || 0); o.castShadow = o.receiveShadow = true; g(k).add(o); return o; };
  const caj = (w, h, d, r = .02, s = 3) => { const q = new T.Shape(), a = w / 2 - r, b = h / 2 - r; q.absarc(a, b, r, 0, PI / 2); q.absarc(-a, b, r, PI / 2, PI); q.absarc(-a, -b, r, PI, PI * 1.5); q.absarc(a, -b, r, PI * 1.5, PI * 2); const e = new T.ExtrudeGeometry(q, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelSize: 0.0001 + r * .0, bevelThickness: r, bevelSegments: s, curveSegments: 5 }); e.translate(0, 0, -(d - 2 * r) / 2); return e; };
  const cil = (r, h, n = 28, r2 = r) => new T.CylinderGeometry(r, r2, h, n);
  const sob = o => { cuerpo.push(o); return o; };

  /* bastidor */
  for (const z of [-.42, .42]) pon('base', caj(6.0, .2, .08, .012), chas, -.25, .82, z);
  for (const x of [-3, -1.7, -.4, .9, 2.3]) pon('base', caj(.1, .14, .8, .01), chas, x, .82, 0);
  pon('base', cil(.055, 3.2, 14), chas, .1, .62, 0, [0, 0, PI / 2]);                                 /* cardán */
  for (const z of [-.5, .5]) for (const x of [-1.75, 2.02]) for (let i = 0; i < 4; i++) pon('base', caj(1.25 - i * .22, .022, .07, .006), chas, x, .56 + i * .027, z);

  /* caja de carga */
  const L = 4.2, H = 2.16, W = 2.12, cx = -1.12, cy = 2.13;
  sob(pon('caja', caj(L, H, W, .035, 4), box, cx, cy, 0));
  for (const z of [-1, 1]) {
    for (const y of [cy - H / 2 + .05, cy + H / 2 - .05]) sob(pon('caja', caj(L + .02, .1, .03, .01), alu, cx, y, z * (W / 2 + .005)));
    for (const x of [cx - L / 2 + .04, cx + L / 2 - .04]) sob(pon('caja', caj(.09, H, .03, .01), alu, x, cy, z * (W / 2 + .005)));
    for (let i = 1; i < 7; i++) sob(pon('caja', caj(.022, H - .2, .012, .004), box, cx - L / 2 + i * L / 7, cy, z * (W / 2 + .006)));
    sob(pon('caja', caj(L - .18, .13, .008, .003), mat(0x00792f, { roughness: .45 }), cx, 1.36, z * (W / 2 + .012))); sob(pon('caja', caj(L - .18, .045, .008, .003), mat(0x88be47, { roughness: .45 }), cx, 1.25, z * (W / 2 + .012)));
    const ro = sob(pon('caja', new T.CircleGeometry(.24, 3), new T.MeshStandardMaterial({ color: 0xf5b301, roughness: .5, side: T.DoubleSide }), cx - 1.45, 2.62, z * (W / 2 + .02), [0, z < 0 ? PI : 0, z < 0 ? PI / 2 : PI / 2])); void ro;
    pon('base', caj(1.0, .34, .03, .01), alu, -.35, .74, z * .98); pon('base', caj(.9, .05, .03, .01), alu, -.35, .5, z * .98);
  }
  /* puertas de atrás */
  const xr = cx - L / 2 - .02;
  for (const z of [-.52, .52]) { sob(pon('caja', caj(.03, H - .16, .98, .01), box, xr, cy, z)); for (const d of [-.2, .26]) { sob(pon('caja', cil(.016, H - .12, 10), crom, xr - .035, cy, z + d * Math.sign(z))); sob(pon('caja', caj(.03, .05, .2, .008), crom, xr - .05, 1.62, z + d * Math.sign(z))); } for (const y of [1.35, 2.1, 2.9]) sob(pon('caja', caj(.03, .06, .16, .008), alu, xr - .02, y, Math.sign(z) * .98)); }
  pon('base', caj(.1, .16, 1.9, .03), neg, xr + .06, .72, 0); pon('base', caj(1.6, .012, .34, .004), neg, -1.75, 1.0, .9); pon('base', caj(1.6, .012, .34, .004), neg, -1.75, 1.0, -.9);
  /* mampara de frío y peldaños */
  sob(pon('caja', caj(.03, .5, 1.3, .01), alu, cx + L / 2 + .02, 2.72, 0));

  /* cabina */
  const q = new T.Shape(); [[1.22, .84], [1.22, 2.36], [1.36, 2.56], [2.32, 2.58], [2.5, 2.46], [2.8, 1.62], [2.86, 1.4], [2.86, .84], [2.5, .84]].forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1]));
  q.absarc(2.02, .5, .58, .63, PI - .63, false); q.lineTo(1.22, .84);
  const cg = new T.ExtrudeGeometry(q, { depth: 1.72, bevelEnabled: true, bevelSize: .055, bevelThickness: .085, bevelSegments: 6, curveSegments: 20 }); cg.translate(0, 0, -.86); sob(pon('cabina', cg, pint, 0, 0, 0));
  /* parabrisas y ventanas */
  const pla = (pts, m, z) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .025, bevelThickness: .004, bevelSegments: 3 }); };
  const dx = 2.8 - 2.5, dy = 1.62 - 2.46, an = Math.atan2(dx, -dy), pb = new T.Shape(); [[-.8, -.36], [.8, -.36], [.74, .36], [-.74, .36]].forEach((p, i) => i ? pb.lineTo(p[0], p[1]) : pb.moveTo(p[0], p[1]));
  const pbg = new T.ExtrudeGeometry(pb, { depth: .012, bevelEnabled: true, bevelSize: .035, bevelThickness: .008, bevelSegments: 3 }); const pm = pon('cabina', pbg, vid, 2.655 + .055, 2.055, 0); pm.rotation.order = 'YXZ'; pm.rotation.set(-an, PI / 2, 0); sob(pm);
  for (const z of [-1, 1]) {
    const w = pon('cabina', pla([[1.5, 1.72], [2.56, 1.72], [2.36, 2.36], [1.5, 2.36]]), vid, 0, 0, z > 0 ? .936 : -.95); sob(w);
    for (const [x, y, a, b] of [[1.42, 1.72, .012, 1.5], [2.0, 1.02, .012, .1]]) sob(pon('cabina', caj(a, b, .006, .002), neg, x, y, z * .95));
    sob(pon('cabina', caj(1.12, .012, .006, .002), neg, 1.98, 1.64, z * .95)); sob(pon('cabina', caj(.18, .035, .035, .012), neg, 1.6, 1.52, z * .965));
    pon('cabina', cil(.014, .5, 8), neg, 2.62, 2.2, z * 1.06, [z * .5, 0, 0]); pon('cabina', caj(.05, .42, .2, .03), neg, 2.68, 2.02, z * 1.2);
    pon('cabina', caj(.34, .04, .16, .01), neg, 1.42, .62, z * .9); pon('cabina', caj(.03, .3, .04, .008), neg, 1.42, .75, z * .86);
    /* faros, direccional y antiniebla */
    const fa = pon('lucesd', caj(.05, .2, .36, .04), new T.MeshPhysicalMaterial({ color: 0xf4f8fc, emissive: 0xdfe9f3, emissiveIntensity: .35, roughness: .08, clearcoat: 1 }), 2.925, 1.12, z * .7); void fa; pon('lucesd', caj(.055, .2, .1, .03), new T.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff8c00, emissiveIntensity: .25, roughness: .25 }), 2.915, 1.12, z * .94); pon('lucesd', cil(.05, .03, 18), crom, 2.98, .72, z * .66, [0, 0, PI / 2]);
    pon('cabina', cil(.01, .42, 6), neg, 2.86, 1.84, z * .32 - .1, [0, 0, .33 + 0], 0);
  }
  sob(pon('cabina', caj(.03, .26, 1.0, .02), neg, 2.925, 1.36, 0)); for (let i = 0; i < 4; i++) sob(pon('cabina', caj(.02, .018, .96, .004), crom, 2.945, 1.27 + i * .06, 0));
  sob(pon('cabina', caj(.18, .3, 2.0, .05, 4), neg, 2.88, .74, 0)); sob(pon('cabina', caj(.02, .12, .34, .006), mat(0xf7f9fb), 2.985, .78, 0));
  for (const z of [-.6, 0, .6]) sob(pon('cabina', caj(.05, .04, .12, .012), new T.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff9500, emissiveIntensity: .2 }), 2.4, 2.66, z));
  sob(pon('base', caj(1.08, .5, 1.36, .03), neg, 2.02, .9, 0));
  /* por dentro de la cabina */
  for (const z of [-.45, .45]) { pon('dentro', caj(.5, .14, .5, .05), mat(0x3b4656), 1.72, 1.42, z); pon('dentro', caj(.13, .66, .48, .05), mat(0x3b4656), 1.44, 1.76, z); }
  pon('dentro', caj(.3, .24, 1.6, .05), mat(0x2b323c), 2.5, 1.58, 0); const vo = pon('dentro', new T.TorusGeometry(.2, .018, 10, 30), neg, 2.2, 1.78, .45, [0, PI / 2, 0]); vo.rotation.set(0, PI / 2 - .0, 0); vo.rotation.x = 0; vo.rotation.z = 0; vo.rotateX(-.9);

  /* motor, radiador, correas */
  const mo = mat(0x7d8894, { metalness: .6, roughness: .42 });
  pon('motor', caj(.86, .44, .5, .05), mo, 1.9, 1.08, 0); pon('motor', caj(.8, .14, .34, .04), mat(0x0b5394, { roughness: .4, metalness: .3 }), 1.9, 1.36, 0); pon('motor', caj(.5, .2, .4, .04), mo, 1.25, .96, 0); pon('motor', caj(.06, .52, .78, .015), alu, 2.62, 1.12, 0);
  for (const [y, z, r] of [[1.0, 0, .11], [1.24, .16, .07], [1.24, -.16, .07]]) pon('motor', cil(r, .05, 24), neg, 2.38, y, z, [0, 0, PI / 2]); for (let i = 0; i < 6; i++) { const as = pon('motor', caj(.015, .34, .07, .01), neg, 2.48, 1.12, 0); as.rotation.x = i * PI / 6; }
  pon('motor', cil(.05, 3.2, 14), chas, -.2, .58, -.3, [0, 0, PI / 2]); pon('motor', cil(.12, .7, 20), alu, -.2, .58, -.3, [0, 0, PI / 2]);
  /* batería, tanque, seguridad */
  pon('bateria', caj(.52, .36, .34, .03), mat(0x2a3038), .42, .74, .82); pon('bateria', caj(.54, .05, .36, .02), mat(0x0f2a57), .42, .94, .82); for (const x of [.26, .58]) pon('bateria', cil(.025, .06, 12), crom, x, .985, .82);
  pon('tanque', cil(.27, .95, 32), alu, .32, .74, -.78, [0, 0, PI / 2]); pon('tanque', cil(.06, .06, 18), mat(0x23272d), .62, 1.0, -.86); for (const x of [.05, .58]) pon('tanque', new T.TorusGeometry(.275, .014, 8, 32), chas, x, .74, -.78, [0, PI / 2, 0]);
  pon('seguridad', cil(.075, .4, 20), mat(0xc62828, { roughness: .3 }), 1.02 + .3, 1.42, .72); pon('seguridad', cil(.03, .08, 12), neg, 1.32, 1.66, .72); pon('seguridad', caj(.24, .2, .32, .03), mat(0xf5b301), 1.36, 1.32, .1); pon('seguridad', caj(.2, .18, .3, .03), mat(0xf4f6f8), 1.36, 1.3, -.4);
  /* luces de atrás */
  for (const z of [-.84, .84]) { pon('lucest', caj(.06, .15, .2, .02), new T.MeshStandardMaterial({ color: 0xc91f1f, emissive: 0xa10d0d, emissiveIntensity: .35, roughness: .25 }), xr + .02, .9, z); pon('lucest', caj(.06, .15, .1, .02), new T.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xe67e00, emissiveIntensity: .25, roughness: .25 }), xr + .02, .9, z * .8); pon('lucest', caj(.06, .15, .08, .02), mat(0xf1f4f7, { roughness: .2 }), xr + .02, .9, z * .67); sob(pon('lucest', caj(.03, .05, .14, .01), new T.MeshStandardMaterial({ color: 0xc91f1f, emissive: 0xa10d0d, emissiveIntensity: .3 }), xr - .01, 3.12, z * .95)); }

  /* ruedas: dos adelante, dobles atrás */
  const pf = []; const r0 = .44; [[.24, -.105], [.33, -.125], [.4, -.12], [.432, -.095], [.44, -.05], [.44, .05], [.432, .095], [.4, .12], [.33, .125], [.24, .105]].forEach(p => pf.push(new T.Vector2(p[0], p[1]))); const tg = new T.LatheGeometry(pf, 46);
  const rueda = (x, z, sen) => { const w = new T.Group(); w.position.set(x, r0, z); const t = new T.Mesh(tg, gom); t.rotation.x = PI / 2; w.add(t); for (const a of [-.05, 0, .05]) { const s = new T.Mesh(new T.TorusGeometry(.441, .006, 6, 46), neg); s.position.z = a; w.add(s); } const ll = new T.Mesh(new T.CylinderGeometry(.25, .25, .17, 36, 1, true), crom); ll.rotation.x = PI / 2; ll.material = alu; w.add(ll); const pl = new T.Mesh(new T.CylinderGeometry(.245, .245, .03, 36), alu); pl.rotation.x = PI / 2; pl.position.z = sen * .035; w.add(pl); for (let i = 0; i < 6; i++) { const h = new T.Mesh(new T.CylinderGeometry(.034, .034, .012, 14), neg); h.rotation.x = PI / 2; h.position.set(Math.cos(i * PI / 3) * .165, Math.sin(i * PI / 3) * .165, sen * .052); w.add(h); const u = new T.Mesh(new T.CylinderGeometry(.013, .013, .03, 8), crom); u.rotation.x = PI / 2; u.position.set(Math.cos(i * PI / 3 + .5) * .095, Math.sin(i * PI / 3 + .5) * .095, sen * .058); w.add(u); } const cu = new T.Mesh(new T.CylinderGeometry(.05, .062, .09, 20), alu); cu.rotation.x = sen * PI / 2; cu.position.z = sen * .08; w.add(cu); w.traverse(o => { o.castShadow = true; }); g('llantas').add(w); R.push(w); cuerpo.push(...[t]); return w; };
  for (const s of [-1, 1]) { rueda(2.02, s * .9, s); rueda(-1.75, s * .93, s); rueda(-1.75, s * .65, s); }
  const re = rueda(-2.72, 0, 1); re.position.set(-2.62, .56, 0); re.rotation.x = PI / 2; re.scale.setScalar(.86); R.pop();
  /* frenos: disco y mordaza, ejes */
  const fr = mat(0xaab3bd, { metalness: .8, roughness: .3 }); for (const s of [-1, 1]) for (const x of [2.02, -1.75]) { pon('frenos', cil(.2, .035, 36), fr, x, r0, s * (x > 0 ? .76 : .5), [PI / 2, 0, 0]); pon('frenos', caj(.12, .17, .1, .02), mat(0xb23a1e, { roughness: .4 }), x + .16, r0 + .06, s * (x > 0 ? .76 : .5)); } pon('base', cil(.06, 1.7, 16), chas, 2.02, r0, 0, [PI / 2, 0, 0]); pon('base', cil(.075, 1.7, 16), chas, -1.75, r0, 0, [PI / 2, 0, 0]); pon('base', new T.SphereGeometry(.17, 20, 14), chas, -1.75, r0, 0);
  /* guardafango y pasos de rueda */
  return { G, P, R, cuerpo };
}

export function monta(el, op = {}) {
  const rd = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!op.foto, powerPreference: 'high-performance' }); rd.setPixelRatio(op.dpr || Math.min(2, window.devicePixelRatio || 1)); rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.02; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; el.append(rd.domElement); rd.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  const E = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  /* un estudio claro: luces grandes que se reflejan en la pintura */
  { const s = new T.Scene(); s.background = new T.Color(0xc9d3df); const lu = (w, h, i, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; lu(12, 5, 5, 0, 9, 0); lu(8, 3, 3.4, 8, 5, 7); lu(8, 3, 2.4, -9, 4, 6); lu(6, 3, 2, 2, 4, -10); const su = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x8c99a8 })); su.rotation.x = -PI / 2; su.position.y = -3; s.add(su); const pg = new T.PMREMGenerator(rd); E.environment = pg.fromScene(s, .035).texture; E.environmentIntensity = .62; pg.dispose(); }
  const sol = new T.DirectionalLight(0xffffff, 2.1); sol.position.set(4.5, 9, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -5, near: 1, far: 24 }); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; E.add(sol, new T.HemisphereLight(0xffffff, 0xaab6c4, .55));
  const pi = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .17 })); pi.rotation.x = -PI / 2; pi.receiveShadow = true; E.add(pi);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.translate(256, 128); x.scale(1, .42); const gr = x.createRadialGradient(0, 0, 20, 0, 0, 250); gr.addColorStop(0, 'rgba(12,28,56,.5)'); gr.addColorStop(.55, 'rgba(12,28,56,.27)'); gr.addColorStop(1, 'rgba(12,28,56,0)'); x.fillStyle = gr; x.fillRect(-256, -305, 512, 610); const so = new T.Mesh(new T.PlaneGeometry(8.4, 4.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); so.rotation.x = -PI / 2; so.position.set(-.15, .004, 0); E.userData.so = so; }
  let C = null, marcas = {}, sel = '', luzX = 0, luzO = 0, sucio = true, vivo = true, w = 0, h = 0, mueve = 0, desp = 0, despO = 0, baj = 0, bajO = 0;
  const giro = { a: .86, e: .2, d: 11.4, x: -.1, y: 1.4, z: 0 }, meta = { ...giro }, casa = op.casa || { a: .86, e: .2, d: 11.4, x: -.1, y: 1.4, z: 0 };
  /* cada camión se arma una sola vez y se guarda; al cambiar se quita uno y se pone el otro */
  const hechos = {};
  function pone(v) {
    if (C) E.remove(C.G); const k = [v.modelo, v.placa, v.unidad, v.cab, v.caja].join('|'); v.listo = () => { sucio = true; };
    C = hechos[k] || (hechos[k] = v.modelo ? MODELOS[v.modelo](v) : arma(v)); C.G.position.x = 0; E.userData.so.scale.setScalar(C.so || 1); C.G.add(E.userData.so); E.add(C.G);
    if (v.casa) { const a = meta.a; Object.assign(casa, v.casa); Object.assign(meta, casa, { a }); if (!C.vista) { C.vista = 1; meta.a = casa.a; } } tinta();
  }
  /* colores de estado y de lo elegido, sobre copias del material */
  function tinta() { for (const k in C.P) { const n = marcas[k], c = k === sel ? (n ? COL[n] : COL.elegido) : n ? COL[n] : 0; C.P[k].traverse(o => { if (!o.isMesh) return; if (!o.userData.m0) o.userData.m0 = o.material; if (!c) { o.material = o.userData.m0; return; } if (!o.userData.m1) o.userData.m1 = o.userData.m0.clone(); o.material = o.userData.m1; const cr = k === 'cabina' || k === 'caja'; if (o.material.emissive) { o.material.emissive.setHex(c); o.material.emissiveIntensity = (o.material.color.r < .06 && luzX < .5 ? .3 : 1) * (k === sel ? .3 : luzX > .5 ? .26 : 0) * (cr ? .35 : 1); } }); } rayos(1); sucio = true; }
  function rayos() { C.cuerpo.forEach(o => { [o.material].forEach(m => { const b = m === o.userData.m1 ? o.userData.m0 : m; const op0 = b.userData.op ?? (b.userData.op = b.opacity); const nd = b.userData.nd ?? (b.userData.nd = !b.depthWrite), tr = luzX > .01 || op0 < 1 || nd; if (tr !== m.transparent) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op0 * (1 - luzX * .87); m.depthWrite = luzX < .4 && !nd; o.castShadow = luzX < .5; }); o.renderOrder = luzX > .01 ? 3 : 0; }); }
  const p = new V3(), ar = { on: false }; let va = 0;
  function cuadro(t) {
    if (!vivo) return; requestAnimationFrame(cuadro); if (!el.isConnected || !el.clientWidth) return; const dt = Math.min(50, t - (cuadro.t || t)); cuadro.t = t;
    if (w !== el.clientWidth || h !== el.clientHeight) { w = el.clientWidth; h = el.clientHeight; rd.setSize(w, h, false); cam.aspect = w / h; sucio = true; }
    if (!ar.on && Math.abs(va) > .00004) { meta.a -= va * dt; giro.a -= va * dt; va *= Math.pow(.9952, dt); sucio = true; }
    const k = 1 - Math.pow(.9945, dt); for (const q in giro) { const d = meta[q] - giro[q]; if (Math.abs(d) > .0004) { giro[q] += d * k; sucio = true; } }
    if (Math.abs(luzO - luzX) > .004) { const l0 = luzX > .5; luzX += (luzO - luzX) * (1 - Math.pow(.993, dt)); if (l0 !== luzX > .5) tinta(); else rayos(); sucio = true; } if (Math.abs(despO - desp) > .3) { desp += (despO - desp) * k; sucio = true; }
    if (Math.abs(bajO - baj) > .3) { baj += (bajO - baj) * k; sucio = true; } if (mueve) { mueve(t); sucio = true; } if (!sucio) return; sucio = false;
    const f = Math.max(1, 1.24 / cam.aspect), d = giro.d * (giro.d > 9 ? f : Math.max(1, f * .8)); cam.position.set(giro.x + Math.sin(giro.a) * Math.cos(giro.e) * 0 + Math.cos(giro.a) * Math.cos(giro.e) * d, giro.y + Math.sin(giro.e) * d, giro.z + Math.sin(giro.a) * Math.cos(giro.e) * d); cam.lookAt(giro.x, giro.y, giro.z); cam.setViewOffset(w, h, desp, baj, w, h); rd.render(E, cam);
    if (op.marca) for (const n in PARTES) { p.set(...PARTES[n].a); const dv = p.clone().sub(cam.position), fr = Math.sign(PARTES[n].a[2] || 0); const cara = fr ? Math.sign(cam.position.z - PARTES[n].a[2] * .6) === fr : true; p.applyMatrix4(C.G.matrixWorld).project(cam); op.marca(n, (p.x + 1) / 2 * w, (1 - p.y) / 2 * h, cara || luzX > .5, dv.length()); }
  }
  requestAnimationFrame(cuadro);
  /* girar con el dedo o el ratón; tocar una parte la elige */
  const ray = new T.Raycaster(), cv = rd.domElement; let x0, y0, tx, mv;
  cv.addEventListener('pointerdown', e => { ar.on = true; x0 = tx = e.clientX; y0 = e.clientY; mv = 0; va = 0; ar.t = performance.now(); ar.e = meta.e; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!ar.on) return; const dx = e.clientX - tx, n = performance.now(); mv += Math.abs(dx); tx = e.clientX; meta.a += dx * .0062; giro.a += dx * .0062; va = .6 * va - .4 * dx * .0062 / Math.max(1, n - ar.t); ar.t = n; if (e.pointerType !== 'touch') { meta.e = Math.max(.02, Math.min(.95, ar.e + (e.clientY - y0) * .004)); } sucio = true; });
  const suelta = e => { if (!ar.on) return; ar.on = false; if (performance.now() - ar.t > 60) va = 0; if (mv < 6 && Math.abs(e.clientY - y0) < 6 && e.type === 'pointerup') { const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const I = ray.intersectObjects(Object.values(C.P), true).filter(i => luzX < .5 || !C.cuerpo.includes(i.object)); let n = ''; for (const i of I) { let o = i.object; while (o && !o.userData.parte) o = o.parent; if (o && PARTES[o.userData.parte]) { n = o.userData.parte; break; } if (o && o.userData.parte === 'dentro') { n = 'cabina'; break; } } op.toca && op.toca(n); } }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
  if (!op.sinRueda) cv.addEventListener('wheel', e => { e.preventDefault(); meta.d = Math.max(3.4, Math.min(16, meta.d * (1 + e.deltaY * .0009))); }, { passive: false });
  const cerca = (a, b) => b + Math.round((a - b) / (2 * PI)) * 2 * PI;
  const api = {
    pone(v) { pone(v); }, marcas(m) { marcas = m || {}; tinta(); }, gira(a) { meta.a += a; }, lado(px, f, b) { despO = px; bajO = b || 0; if (f && !sel) meta.d = casa.d * f; },
    ve(n) { sel = n || ''; const q = PARTES[n]; if (q) { Object.assign(meta, { a: cerca(giro.a, q.c[0]), e: q.c[1], d: q.c[2], x: q.a[0], y: Math.max(.75, q.a[1]), z: q.a[2] * .5 }); luzO = q.dentro || api.dentro ? 1 : 0; } else { Object.assign(meta, casa, { a: cerca(giro.a, casa.a) }); luzO = api.dentro ? 1 : 0; } va = 0; tinta(); },
    rayos(s) { api.dentro = s; luzO = s || (PARTES[sel] || {}).dentro ? 1 : 0; }, dentro: false,
    /* sale uno y entra el otro, con las llantas rodando */
    cambia(v, d, fin) { const t0 = performance.now(), D = 900, A = 14 * d; let ya = false; mueve = t => { let u = (t - t0) / D; if (u < 1) { const s = u * u * u * A; C.G.position.x = s; C.R.forEach(r => { r.rotation.z = -s / (C.rad || .44); }); } else { if (!ya) { ya = true; pone(v); fin && fin(); } u = Math.min(1, u - 1); const s = -A * Math.pow(1 - u, 3); C.G.position.x = s; C.R.forEach(r => { r.rotation.z = -s / (C.rad || .44); }); if (u >= 1) mueve = 0; } }; },
    entra() { giro.a = casa.a + 1.5; giro.d = 19; giro.e = .42; Object.assign(meta, casa); },
    foto(v, a, e, d, W, H, y) { pone(v); w = 0; el.style.width = W + 'px'; el.style.height = H + 'px'; Object.assign(giro, { a, e, d, x: -.12, y: y || 1.5, z: 0 }); Object.assign(meta, giro); return new Promise(ok => setTimeout(ok, 400)); },
    fin() { vivo = false; rd.dispose(); }, pinta() { sucio = true; }
  };
  return api;
}
window.CAM3 = { monta, PARTES }; window.dispatchEvent(new Event('cam3'));
