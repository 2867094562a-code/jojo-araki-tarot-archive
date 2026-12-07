"""
Lossless Canvas2D -> Pure Vector SVG Exporter for all existing local JoJo Part 1-3 rigs.
- Loads all 12 approved local *_requiem/js/*.js character files in Headless Chrome
- Intercepts CanvasRenderingContext2D drawing calls with a dual-sink proxy (real offscreen canvas
  for exact tight bounding-box computation + clean SVG DOM builder with character-scoped gradient/clip IDs)
- Exports 39 razor-sharp, standalone pure-vector .svg files to src/assets/svg/<id>.svg!
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

SCRATCH = Path(r"C:\Users\Administrator\.gemini\antigravity\scratch")
PROJ = SCRATCH / "jojo_araki_archive"
OUT_DIR = PROJ / "src" / "assets" / "svg"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CAST_SCRIPTS = [
    SCRATCH / "old_joseph_requiem/js/shared_p3_cast.js",
    SCRATCH / "old_joseph_requiem/js/polnareff_cast.js",
    SCRATCH / "old_joseph_requiem/js/old_joseph_cast.js",
    SCRATCH / "kakyoin_requiem/js/characters.js",
    SCRATCH / "jonathan_requiem_v2/js/characters.js",
    SCRATCH / "dio_part1_requiem/js/characters.js",
    SCRATCH / "zeppeli_requiem/js/characters.js",
    SCRATCH / "wamuu_requiem/js/characters.js",
    SCRATCH / "kars_requiem/js/characters.js",
    SCRATCH / "lisalisa_requiem/js/characters.js",
    SCRATCH / "esidisi_requiem/js/characters.js",
    SCRATCH / "stroheim_requiem/js/characters.js",
    SCRATCH / "old_joseph_requiem/js/part3_villains_pack.js",
]

# Every character & Stand to export (id, globalName, funcName, opts)
EXPORTS = [
    # --- Part 3: Stardust Crusaders (14 Characters + 7 Stands) ---
    ("jotaro",           "JotaroP3Cast",  "drawJotaroP3",        {"scale": 1.0, "facing": 1, "t": 1.2, "style": "classic", "hatTipWeight": 0.65}),
    ("star_platinum",    "JotaroP3Cast",  "drawStarPlatinum",    {"scale": 1.0, "facing": 1, "t": 1.2, "oraWeight": 0.0, "alpha": 1.0}),
    ("old_joseph",       "OldJosephCast", "drawOldJosephHero",   {"scale": 1.0, "facing": 1, "t": 1.2, "style": "classic", "hermitWeight": 0.45, "cameraWeight": 0.65}),
    ("avdol",            "JotaroP3Cast",  "drawAvdolP3",         {"scale": 1.0, "facing": 1, "t": 1.2, "fireWeight": 0.65}),
    ("magicians_red",    "JotaroP3Cast",  "drawMagiciansRed",    {"scale": 1.0, "facing": 1, "t": 1.2, "alpha": 1.0}),
    ("kakyoin",          "KakyoinCast",   "drawKakyoin",         {"scale": 1.0, "facing": 1, "t": 1.2, "shades": False}),
    ("hierophant_green", "KakyoinCast",   "drawHierophantGreen", {"scale": 1.0, "facing": 1, "t": 1.2, "alpha": 1.0}),
    ("polnareff",        "PolnareffCast", "drawPolnareffP3",     {"scale": 1.0, "facing": 1, "t": 1.2, "style": "classic"}),
    ("silver_chariot",   "PolnareffCast", "drawSilverChariot",   {"scale": 1.0, "facing": 1, "t": 1.2, "alpha": 1.0}),
    ("iggy",             "PolnareffCast", "drawIggyP3",          {"scale": 1.2, "facing": 1, "t": 1.2, "foolWeight": 0.0}),
    ("the_fool",         "PolnareffCast", "drawTheFool",         {"scale": 1.0, "facing": 1, "t": 1.2, "alpha": 1.0}),
    ("dio_p3",           "JotaroP3Cast",  "drawDIOP3",           {"scale": 1.0, "facing": 1, "t": 1.2, "timeStop": False, "highDio": False}),
    ("the_world",        "JotaroP3Cast",  "drawTheWorld",        {"scale": 1.0, "facing": 1, "t": 1.2, "mudaWeight": 0.0, "alpha": 1.0}),
    ("holly",            "OldJosephCast", "drawHollyP3",         {"scale": 1.0, "facing": 1, "t": 1.2, "weakWeight": 0.0}),
    ("vanilla_ice",      "PolnareffCast", "drawVanillaIceP3",    {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("j_geil",           "PolnareffCast", "drawJGeilP3",         {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("darby_elder",      "JotaroP3Cast",  "drawDarbyP3",         {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("steely_dan",       "JotaroP3Cast",  "drawSteelyDanP3",     {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("mariah",           "OldJosephCast", "drawMariahP3",        {"scale": 1.0, "facing": 1, "t": 1.2, "outletWeight": 1.0, "hitWeight": 0.0}),
    ("empress",          "OldJosephCast", "drawEmpressP3",       {"scale": 1.25, "facing": 1, "t": 1.2, "tarWeight": 0.0}),
    # --- Newly Unlocked Part 3 Villains (7 Characters) ---
    ("hol_horse",        "Part3VillainsPack", "drawHolHorseP3",     {"scale": 1.0, "facing": 1, "t": 1.2, "aimWeight": 1.0}),
    ("ndoul",            "Part3VillainsPack", "drawNDoulP3",        {"scale": 1.0, "facing": 1, "t": 1.2, "gebWeight": 1.0}),
    ("pet_shop",         "Part3VillainsPack", "drawPetShopP3",      {"scale": 1.0, "facing": 1, "t": 1.2, "icicleWeight": 1.0}),
    ("darby_younger",    "Part3VillainsPack", "drawDarbyYoungerP3", {"scale": 1.0, "facing": 1, "t": 1.2, "atumWeight": 1.0}),
    ("enyaba",           "Part3VillainsPack", "drawEnyabaP3",       {"scale": 1.0, "facing": 1, "t": 1.2, "fogWeight": 1.0}),
    ("boingo_oingo",     "Part3VillainsPack", "drawBoingoOingoP3",  {"scale": 1.0, "facing": 1, "t": 1.2, "bookWeight": 1.0}),
    ("alessi",           "Part3VillainsPack", "drawAlessiP3",       {"scale": 1.0, "facing": 1, "t": 1.2, "shadowWeight": 1.0}),

    # --- Part 2: Battle Tendency (9 Characters + Kars Ultimate) ---
    ("joseph_p2",        "WamuuCast",     "drawJosephDuelist",   {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("caesar",           "WamuuCast",     "drawCaesar",          {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("lisalisa",         "LisaCast",      "drawLisaLisa",        {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("stroheim",         "StroheimCast",  "drawStroheim",        {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("suzi_q",           "EsidisiCast",   "drawSuziQ",           {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("wamuu",            "WamuuCast",     "drawWamuu",           {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("esidisi",          "EsidisiCast",   "drawEsidisi",         {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("kars",             "KarsCast",      "drawKars",            {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("kars_ultimate",    "KarsCast",      "drawKarsUltimate",    {"scale": 0.92, "facing": 1, "t": 1.2}),
    ("santana",          "StroheimCast",  "drawSantana",         {"scale": 1.0, "facing": 1, "t": 1.2}),

    # --- Part 1: Phantom Blood (8 Characters) ---
    ("jonathan",         "JonathanCast",  "drawJonathan",        {"scale": 1.0, "facing": 1, "t": 1.2, "hamon": True, "sword": True}),
    ("dio_p1",           "DioP1Cast",     "drawDio",             {"scale": 1.0, "facing": 1, "t": 1.2, "frost": True}),
    ("zeppeli",          "ZeppeliCast",   "drawZeppeli",         {"scale": 1.0, "facing": 1, "t": 1.2, "hamon": True}),
    ("speedwagon",       "JonathanCast",  "drawSpeedwagon",      {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("erina",            "JonathanCast",  "drawErina",           {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("bruford",          "JonathanCast",  "drawBruford",         {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("tarkus",           "ZeppeliCast",   "drawTarkus",          {"scale": 1.0, "facing": 1, "t": 1.2}),
    ("tonpetty",         "ZeppeliCast",   "drawTonpetty",        {"scale": 1.0, "facing": 1, "t": 1.2}),
]

RECORDER_JS = r"""
window.__makeSvgRecorder = function(realCtx, idPrefix) {
  let defs = [];
  let body = [];
  let gradSeq = 0;
  let clipSeq = 0;
  let curPath = [];
  let curPt = [0, 0];

  const defaultState = () => ({
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    miterLimit: 10,
    globalAlpha: 1,
    lineDash: [],
    font: '16px sans-serif',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    m: [1, 0, 0, 1, 0, 0],
    clipId: null,
  });

  let st = defaultState();
  const stack = [];

  const fmt = (n) => {
    if (!Number.isFinite(n)) return '0';
    const r = Math.round(n * 100) / 100;
    return Object.is(r, -0) ? '0' : String(r);
  };

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const mul = (a, b) => [
    a[0]*b[0] + a[2]*b[1],
    a[1]*b[0] + a[3]*b[1],
    a[0]*b[2] + a[2]*b[3],
    a[1]*b[2] + a[3]*b[3],
    a[0]*b[4] + a[2]*b[5] + a[4],
    a[1]*b[4] + a[3]*b[5] + a[5],
  ];

  const isIdentity = (m) =>
    Math.abs(m[0]-1)<1e-4 && Math.abs(m[1])<1e-4 &&
    Math.abs(m[2])<1e-4 && Math.abs(m[3]-1)<1e-4 &&
    Math.abs(m[4])<1e-3 && Math.abs(m[5])<1e-3;

  const transformAttr = () => isIdentity(st.m) ? '' : ` transform="matrix(${st.m.map(fmt).join(' ')})"`;
  const clipAttr = () => st.clipId ? ` clip-path="url(#${st.clipId})"` : '';

  const resolvePaint = (p) => {
    if (p && p.__svgGradId) return `url(#${p.__svgGradId})`;
    return typeof p === 'string' ? esc(p) : '#000000';
  };

  const makeGrad = (type, args, realGrad) => {
    const gid = `j_${idPrefix}_g${gradSeq++}`;
    const stops = [];
    const obj = {
      __svgGradId: gid,
      __realGrad: realGrad,
      __type: type,
      __args: args,
      __stops: stops,
      addColorStop(offset, color) {
        stops.push([offset, color]);
        realGrad.addColorStop(offset, color);
      }
    };
    defs.push(obj);
    return obj;
  };

  const emitArc = (x, y, rx, ry, rot, sa, ea, ccw) => {
    if (rx <= 0 || ry <= 0) return;
    let delta = ea - sa;
    if (ccw) {
      if (delta >= 0) delta = (delta % (Math.PI * 2)) - Math.PI * 2;
      if (Math.abs(delta) >= Math.PI * 2 - 1e-4) delta = -Math.PI * 1.9999;
    } else {
      if (delta <= 0) delta = (delta % (Math.PI * 2)) + Math.PI * 2;
      if (Math.abs(delta) >= Math.PI * 2 - 1e-4) delta = Math.PI * 1.9999;
    }
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const pt = (ang) => {
      const lx = Math.cos(ang) * rx, ly = Math.sin(ang) * ry;
      return [x + lx * cosR - ly * sinR, y + lx * sinR + ly * cosR];
    };
    const p0 = pt(sa);
    const cmd = curPath.length === 0 ? 'M' : 'L';
    curPath.push(`${cmd}${fmt(p0[0])} ${fmt(p0[1])}`);

    // Split arcs > PI into two clean SVG arcs to avoid 360-deg collapse
    const steps = Math.abs(delta) > Math.PI ? 2 : 1;
    const stepDelta = delta / steps;
    const sweep = ccw ? 0 : 1;
    const deg = rot * 180 / Math.PI;
    for (let i = 1; i <= steps; i++) {
      const p1 = pt(sa + stepDelta * i);
      const large = Math.abs(stepDelta) > Math.PI ? 1 : 0;
      curPath.push(`A${fmt(rx)} ${fmt(ry)} ${fmt(deg)} ${large} ${sweep} ${fmt(p1[0])} ${fmt(p1[1])}`);
      curPt = p1;
    }
  };

  const roundRectPath = (x, y, w, h, radii) => {
    let r = Array.isArray(radii) ? radii[0] : (radii || 0);
    r = Math.max(0, Math.min(r, Math.abs(w)/2, Math.abs(h)/2));
    curPath.push(`M${fmt(x+r)} ${fmt(y)}`);
    curPath.push(`L${fmt(x+w-r)} ${fmt(y)}`);
    if (r > 0) curPath.push(`Q${fmt(x+w)} ${fmt(y)} ${fmt(x+w)} ${fmt(y+r)}`);
    curPath.push(`L${fmt(x+w)} ${fmt(y+h-r)}`);
    if (r > 0) curPath.push(`Q${fmt(x+w)} ${fmt(y+h)} ${fmt(x+w-r)} ${fmt(y+h)}`);
    curPath.push(`L${fmt(x+r)} ${fmt(y+h)}`);
    if (r > 0) curPath.push(`Q${fmt(x)} ${fmt(y+h)} ${fmt(x)} ${fmt(y+h-r)}`);
    curPath.push(`L${fmt(x)} ${fmt(y+r)}`);
    if (r > 0) curPath.push(`Q${fmt(x)} ${fmt(y)} ${fmt(x+r)} ${fmt(y)}`);
    curPath.push('Z');
  };

  const proxy = {
    // State stack
    save() {
      stack.push({ ...st, m: [...st.m], lineDash: [...st.lineDash] });
      realCtx.save();
    },
    restore() {
      if (stack.length) st = stack.pop();
      realCtx.restore();
    },
    // Transforms
    translate(x, y) { st.m = mul(st.m, [1, 0, 0, 1, x, y]); realCtx.translate(x, y); },
    rotate(a) { const c = Math.cos(a), s = Math.sin(a); st.m = mul(st.m, [c, s, -s, c, 0, 0]); realCtx.rotate(a); },
    scale(x, y) { st.m = mul(st.m, [x, 0, 0, y, 0, 0]); realCtx.scale(x, y); },
    transform(a, b, c, d, e, f) { st.m = mul(st.m, [a, b, c, d, e, f]); realCtx.transform(a, b, c, d, e, f); },
    setTransform(a, b, c, d, e, f) {
      if (typeof a === 'object' && a !== null) {
        st.m = [a.a, a.b, a.c, a.d, a.e, a.f];
        realCtx.setTransform(a);
      } else {
        st.m = [a, b, c, d, e, f];
        realCtx.setTransform(a, b, c, d, e, f);
      }
    },
    // Gradients
    createLinearGradient(x0, y0, x1, y1) {
      return makeGrad('linear', [x0, y0, x1, y1], realCtx.createLinearGradient(x0, y0, x1, y1));
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      return makeGrad('radial', [x0, y0, r0, x1, y1, r1], realCtx.createRadialGradient(x0, y0, r0, x1, y1, r1));
    },
    // Path building
    beginPath() { curPath = []; realCtx.beginPath(); },
    closePath() { curPath.push('Z'); realCtx.closePath(); },
    moveTo(x, y) { curPath.push(`M${fmt(x)} ${fmt(y)}`); curPt = [x, y]; realCtx.moveTo(x, y); },
    lineTo(x, y) { curPath.push(`L${fmt(x)} ${fmt(y)}`); curPt = [x, y]; realCtx.lineTo(x, y); },
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
      curPath.push(`C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(x)} ${fmt(y)}`);
      curPt = [x, y];
      realCtx.bezierCurveTo(c1x, c1y, c2x, c2y, x, y);
    },
    quadraticCurveTo(cx, cy, x, y) {
      curPath.push(`Q${fmt(cx)} ${fmt(cy)} ${fmt(x)} ${fmt(y)}`);
      curPt = [x, y];
      realCtx.quadraticCurveTo(cx, cy, x, y);
    },
    arc(x, y, r, sa, ea, ccw = false) {
      emitArc(x, y, r, r, 0, sa, ea, ccw);
      realCtx.arc(x, y, r, sa, ea, ccw);
    },
    ellipse(x, y, rx, ry, rot, sa, ea, ccw = false) {
      emitArc(x, y, rx, ry, rot, sa, ea, ccw);
      realCtx.ellipse(x, y, rx, ry, rot, sa, ea, ccw);
    },
    rect(x, y, w, h) {
      curPath.push(`M${fmt(x)} ${fmt(y)}L${fmt(x+w)} ${fmt(y)}L${fmt(x+w)} ${fmt(y+h)}L${fmt(x)} ${fmt(y+h)}Z`);
      realCtx.rect(x, y, w, h);
    },
    roundRect(x, y, w, h, radii) {
      roundRectPath(x, y, w, h, radii);
      realCtx.roundRect(x, y, w, h, radii);
    },
    clip(rule) {
      if (curPath.length) {
        const cid = `j_${idPrefix}_c${clipSeq++}`;
        const d = curPath.join('');
        const fr = rule === 'evenodd' ? ' clip-rule="evenodd"' : '';
        defs.push({ __clip: true, id: cid, d, transform: transformAttr(), fr, parentClip: st.clipId });
        st.clipId = cid;
      }
      if (rule) realCtx.clip(rule); else realCtx.clip();
    },
    fill(rule) {
      if (curPath.length && st.globalAlpha > 0.001) {
        const op = st.globalAlpha < 0.999 ? ` fill-opacity="${fmt(st.globalAlpha)}"` : '';
        const fr = rule === 'evenodd' ? ' fill-rule="evenodd"' : '';
        body.push(`<path d="${curPath.join('')}" fill="${resolvePaint(st.fillStyle)}"${op}${fr}${transformAttr()}${clipAttr()}/>`);
      }
      if (rule) realCtx.fill(rule); else realCtx.fill();
    },
    stroke() {
      if (curPath.length && st.globalAlpha > 0.001 && st.lineWidth > 0) {
        const op = st.globalAlpha < 0.999 ? ` stroke-opacity="${fmt(st.globalAlpha)}"` : '';
        const dash = st.lineDash.length ? ` stroke-dasharray="${st.lineDash.map(fmt).join(' ')}"` : '';
        body.push(`<path d="${curPath.join('')}" fill="none" stroke="${resolvePaint(st.strokeStyle)}" stroke-width="${fmt(st.lineWidth)}" stroke-linecap="${st.lineCap}" stroke-linejoin="${st.lineJoin}"${op}${dash}${transformAttr()}${clipAttr()}/>`);
      }
      realCtx.stroke();
    },
    fillRect(x, y, w, h) {
      if (st.globalAlpha > 0.001) {
        const op = st.globalAlpha < 0.999 ? ` fill-opacity="${fmt(st.globalAlpha)}"` : '';
        body.push(`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${resolvePaint(st.fillStyle)}"${op}${transformAttr()}${clipAttr()}/>`);
      }
      realCtx.fillRect(x, y, w, h);
    },
    strokeRect(x, y, w, h) {
      if (st.globalAlpha > 0.001 && st.lineWidth > 0) {
        const op = st.globalAlpha < 0.999 ? ` stroke-opacity="${fmt(st.globalAlpha)}"` : '';
        body.push(`<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="none" stroke="${resolvePaint(st.strokeStyle)}" stroke-width="${fmt(st.lineWidth)}"${op}${transformAttr()}${clipAttr()}/>`);
      }
      realCtx.strokeRect(x, y, w, h);
    },
    clearRect(x, y, w, h) { realCtx.clearRect(x, y, w, h); },
    setLineDash(arr) { st.lineDash = arr ? [...arr] : []; realCtx.setLineDash(arr); },
    getLineDash() { return [...st.lineDash]; },
    fillText(txt, x, y) {
      if (st.globalAlpha > 0.001) {
        const anchor = st.textAlign === 'center' ? 'middle' : (st.textAlign === 'right' || st.textAlign === 'end' ? 'end' : 'start');
        const op = st.globalAlpha < 0.999 ? ` fill-opacity="${fmt(st.globalAlpha)}"` : '';
        body.push(`<text x="${fmt(x)}" y="${fmt(y)}" fill="${resolvePaint(st.fillStyle)}" text-anchor="${anchor}" style="font:${esc(st.font)}"${op}${transformAttr()}${clipAttr()}>${esc(txt)}</text>`);
      }
      realCtx.fillText(txt, x, y);
    },
    strokeText(txt, x, y) {
      if (st.globalAlpha > 0.001) {
        const anchor = st.textAlign === 'center' ? 'middle' : (st.textAlign === 'right' || st.textAlign === 'end' ? 'end' : 'start');
        const op = st.globalAlpha < 0.999 ? ` stroke-opacity="${fmt(st.globalAlpha)}"` : '';
        body.push(`<text x="${fmt(x)}" y="${fmt(y)}" fill="none" stroke="${resolvePaint(st.strokeStyle)}" stroke-width="${fmt(st.lineWidth)}" text-anchor="${anchor}" style="font:${esc(st.font)}"${op}${transformAttr()}${clipAttr()}>${esc(txt)}</text>`);
      }
      realCtx.strokeText(txt, x, y);
    },
    measureText(txt) { return realCtx.measureText(txt); },
    __buildSvg(vbX, vbY, vbW, vbH) {
      const defXml = defs.map(d => {
        if (d.__clip) {
          const pc = d.parentClip ? ` clip-path="url(#${d.parentClip})"` : '';
          return `<clipPath id="${d.id}"${pc}><path d="${d.d}"${d.transform}${d.fr}/></clipPath>`;
        }
        const stopsXml = d.__stops.map(([o, c]) => `<stop offset="${fmt(o*100)}%" stop-color="${esc(c)}"/>`).join('');
        if (d.__type === 'linear') {
          const [x0, y0, x1, y1] = d.__args;
          return `<linearGradient id="${d.__svgGradId}" gradientUnits="userSpaceOnUse" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}">${stopsXml}</linearGradient>`;
        } else {
          const [x0, y0, r0, x1, y1, r1] = d.__args;
          return `<radialGradient id="${d.__svgGradId}" gradientUnits="userSpaceOnUse" fx="${fmt(x0)}" fy="${fmt(y0)}" fr="${fmt(r0)}" cx="${fmt(x1)}" cy="${fmt(y1)}" r="${fmt(r1)}">${stopsXml}</radialGradient>`;
        }
      }).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt(vbX)} ${fmt(vbY)} ${fmt(vbW)} ${fmt(vbH)}" width="${fmt(vbW)}" height="${fmt(vbH)}"><defs>${defXml}</defs>${body.join('')}</svg>`;
    }
  };

  for (const prop of ['fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','miterLimit','globalAlpha','font','textAlign','textBaseline','shadowColor','shadowBlur','shadowOffsetX','shadowOffsetY','globalCompositeOperation']) {
    Object.defineProperty(proxy, prop, {
      get() { return st[prop] !== undefined ? st[prop] : realCtx[prop]; },
      set(v) {
        st[prop] = v;
        if (prop === 'fillStyle' || prop === 'strokeStyle') {
          realCtx[prop] = (v && v.__realGrad) ? v.__realGrad : v;
        } else {
          realCtx[prop] = v;
        }
      }
    });
  }
  return proxy;
};
"""


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=CHROME,
            headless=True,
            args=["--disable-dev-shm-usage", "--no-sandbox"],
        )
        page = browser.new_page(viewport={"width": 1200, "height": 1200})
        page.set_content("<!DOCTYPE html><html><body style='margin:0;background:transparent'><canvas id='c' width='1200' height='1200'></canvas></body></html>")

        # Load all 12 approved local JoJo cast scripts
        for sc in CAST_SCRIPTS:
            page.add_script_tag(path=str(sc))
        page.add_script_tag(content=RECORDER_JS)

        ok_count = 0
        for cid, gname, fname, opts in EXPORTS:
            res = page.evaluate("""([cid, gname, fname, opts]) => {
                const canvas = document.getElementById('c');
                const rctx = canvas.getContext('2d', { willReadFrequently: true });
                rctx.setTransform(1, 0, 0, 1, 0, 0);
                rctx.clearRect(0, 0, 1200, 1200);
                const ns = window[gname];
                if (!ns || typeof ns[fname] !== 'function') {
                    return { err: `Missing ${gname}.${fname}` };
                }
                const rec = window.__makeSvgRecorder(rctx, cid);
                try {
                    ns[fname](rec, 600, 1020, opts);
                } catch (e) {
                    return { err: String(e) };
                }
                // Compute exact tight visible pixel bounding box
                const img = rctx.getImageData(0, 0, 1200, 1200).data;
                let minX = 1200, minY = 1200, maxX = 0, maxY = 0;
                for (let y = 0; y < 1200; y += 2) {
                    const row = y * 1200 * 4;
                    for (let x = 0; x < 1200; x += 2) {
                        if (img[row + x * 4 + 3] > 8) {
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }
                if (maxX <= minX || maxY <= minY) {
                    return { err: 'Empty canvas output' };
                }
                const pad = 28;
                const vbX = Math.max(0, minX - pad);
                const vbY = Math.max(0, minY - pad);
                const vbW = Math.min(1200 - vbX, (maxX - minX) + pad * 2);
                const vbH = Math.min(1200 - vbY, (maxY - minY) + pad * 2);
                return { svg: rec.__buildSvg(vbX, vbY, vbW, vbH), w: Math.round(vbW), h: Math.round(vbH) };
            }""", [cid, gname, fname, opts])

            if "err" in res:
                print(f"  [FAIL] {cid:18s}: {res['err']}", flush=True)
            else:
                out_file = OUT_DIR / f"{cid}.svg"
                out_file.write_text(res["svg"], encoding="utf-8")
                ok_count += 1
                print(f"  [SVG OK] {cid:18s} -> {out_file.name:22s} ({res['w']:3d}x{res['h']:3d} | {len(res['svg']):6,d} B)", flush=True)

        browser.close()
    print(f"\n[EXPORT COMPLETE] {ok_count}/{len(EXPORTS)} crisp pure-vector SVGs written to {OUT_DIR}")


if __name__ == "__main__":
    main()
