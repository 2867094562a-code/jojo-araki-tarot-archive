/**
 * JOJO PART 3 (Stardust Crusaders) — Masterpiece Reusable 7-Villain Anime-Grade Canvas 2D Cast Pack (V2 Deluxe)
 * Visually unified 1:1 with `shared_p3_cast.js` (Jotaro, DIO, Avdol, Magician's Red), `polnareff_cast.js`, and `old_joseph_cast.js`:
 *  - Multi-stop 3D anime cel-shading gradients + rim highlights + Araki drapery/muscle ink lines on EVERY garment & limb
 *  - Sculpted Part 3 Araki heads with sternocleidomastoid neck tendons, nose under-shadows, hat-brim shadow planes & layered hair highlights
 *  - Iconic props & Stands crafted with multi-layer depth, specular glints, and ethereal energy auras
 *
 * Exposes `window.Part3VillainsPack`:
 *  1. drawHolHorseP3     — 荷尔·荷斯 + 皇帝 (The Emperor) 精雕左轮替身与弧线子弹
 *  2. drawNDoulP3        — 恩多尔 + 盲杖水壶 + 盖布神 (Geb) 晶体高压水爪
 *  3. drawPetShopP3      — 宠物店游隼 (逐层羽翼+开罗结霜石柱) + 荷鲁斯神 (Horus) 晶棱冰锥
 *  4. drawDarbyYoungerP3 — 泰伦斯·T·达比 + F-MEGA手柄 + 亚图姆神 (Atum) 灵魂棱镜
 *  5. drawEnyabaP3       — 恩雅婆婆 (双右手+精雕大剪刀) + 正义 (Justice) 哥特王冠骷髅浓雾
 *  6. drawBoingoOingoP3  — 欧因哥＆波因哥双人同框 + 托托神 (Thoth) 预言漫画书
 *  7. drawAlessiP3       — 阿雷西 (编织双角金环辫+埃及珠领+战斧) + 赛特神 (Sethan) 诡笑利爪暗影
 *
 * 100% baseAlpha-safe + 100% pure-vector SVG exporter compatible!
 */
(function (global) {
  "use strict";

  const INK = "#12101a";
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, x) => a + (b - a) * clamp(x, 0, 1);

  function autoBlink(t, seed) {
    const cyc = ((t + seed) % 4.3 + 4.3) % 4.3;
    if (cyc > 0.16) return 0;
    return Math.sin((cyc / 0.16) * Math.PI);
  }

  function solveIK(sx, sy, tx, ty, l1, l2, bendSign = 1) {
    const dx = tx - sx, dy = ty - sy;
    const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.002, l1 + l2 - 0.002);
    const baseAng = Math.atan2(dy, dx);
    const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const ang = baseAng + bendSign * Math.acos(cosA);
    return { ex: sx + Math.cos(ang) * l1, ey: sy + Math.sin(ang) * l1, hx: tx, hy: ty };
  }

  /**
   * 3D Cel-Shaded Part 3 Anime Limb with Dual-Tone Gradient, Specular Rim & Joint Crease
   */
  function drawLimb(ctx, x0, y0, x1, y1, r0, r1, fillCol, shadeCol, rimCol, inkAlpha = 0.82) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const ang1 = Math.atan2(ny, nx), ang2 = Math.atan2(-ny, -nx);
    const midX = (x0 + x1) * 0.5, midY = (y0 + y1) * 0.5;
    const bulge = (r0 + r1) * 0.57;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0 + nx * r0, y0 + ny * r0);
    ctx.quadraticCurveTo(midX + nx * bulge, midY + ny * bulge, x1 + nx * r1, y1 + ny * r1);
    ctx.arc(x1, y1, r1, ang1, ang2, true);
    ctx.quadraticCurveTo(midX - nx * bulge * 0.92, midY - ny * bulge * 0.92, x0 - nx * r0, y0 - ny * r0);
    ctx.arc(x0, y0, r0, ang2, ang1, true);
    ctx.closePath();

    const grad = ctx.createLinearGradient(x0 - nx * r0, y0 - ny * r0, x0 + nx * r0, y0 + ny * r0);
    grad.addColorStop(0.0, shadeCol); grad.addColorStop(0.40, shadeCol);
    grad.addColorStop(0.48, fillCol);  grad.addColorStop(1.0, fillCol);
    ctx.fillStyle = grad; ctx.fill();

    if (inkAlpha > 0) {
      ctx.strokeStyle = `rgba(16, 12, 24, ${inkAlpha})`;
      ctx.lineWidth = Math.max(1.5, r0 * 0.10); ctx.stroke();
    }
    if (rimCol) {
      ctx.strokeStyle = rimCol; ctx.lineWidth = Math.max(1.3, r0 * 0.08);
      ctx.beginPath();
      ctx.moveTo(x0 + nx * (r0 * 0.85), y0 + ny * (r0 * 0.85));
      ctx.quadraticCurveTo(midX + nx * (bulge * 0.85), midY + ny * (bulge * 0.85), x1 + nx * (r1 * 0.85), y1 + ny * (r1 * 0.85));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHand(ctx, hx, hy, r, fillCol, shadeCol, mode = "fist", gloveCol = null) {
    ctx.save();
    const baseCol = gloveCol || fillCol;
    const shCol = gloveCol ? "#c5ccd9" : shadeCol;
    const g = ctx.createRadialGradient(hx + r * 0.25, hy - r * 0.25, r * 0.12, hx, hy, r * 1.25);
    g.addColorStop(0, baseCol); g.addColorStop(1, shCol);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(hx, hy, r * 1.12, r * 0.88, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(18, 14, 24, 0.82)"; ctx.lineWidth = Math.max(1.3, r * 0.14); ctx.stroke();

    ctx.lineCap = "round";
    if (mode === "point") {
      ctx.strokeStyle = "rgba(18, 14, 24, 0.84)"; ctx.lineWidth = Math.max(3.8, r * 0.45);
      ctx.beginPath(); ctx.moveTo(hx + r * 0.45, hy - r * 0.20); ctx.lineTo(hx + r * 2.10, hy - r * 0.34); ctx.stroke();
      ctx.strokeStyle = baseCol; ctx.lineWidth = Math.max(2.2, r * 0.27); ctx.stroke();
    } else if (mode === "open") {
      for (let i = -1; i <= 1; i++) {
        ctx.strokeStyle = "rgba(18, 14, 24, 0.82)"; ctx.lineWidth = Math.max(3.0, r * 0.35);
        ctx.beginPath(); ctx.moveTo(hx + r * 0.40, hy + i * r * 0.34); ctx.lineTo(hx + r * 1.48, hy + i * r * 0.48 - r * 0.18); ctx.stroke();
        ctx.strokeStyle = baseCol; ctx.lineWidth = Math.max(1.7, r * 0.21); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = gloveCol ? "#7a8599" : shCol; ctx.lineWidth = Math.max(1.2, r * 0.14);
      for (let k = -0.35; k <= 0.35; k += 0.35) {
        ctx.beginPath(); ctx.moveTo(hx + r * 0.15, hy + k * r); ctx.lineTo(hx + r * 0.84, hy + k * r); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * 100% Benchmark-Matched Part 3 Araki Sculpted Anime Head (Matches `shared_p3_cast.js` line-for-line!)
   * Features: sternocleidomastoid neck tendons, nose under-shadow triangle, optional hatShadow plane,
   * sculpted cheekbone planes, crisp Araki 剧画线, detailed anime iris + highlight, lip shading.
   */
  function drawAnimeHead(ctx, u, cfg) {
    const {
      skin, skinShade, skinDeep, eyeColor, browColor,
      jawStyle = "noble", eyeTilt = 0.08, eyeScale = 1.0, browThick = 0.0056, mouthStyle = "smirk",
      blink = 0, voLevel = 0, hatShadow = false, wrinkles = false, hookedNose = false, shades = false,
      eyeGlow = null, grinTeeth = false, sweatDrop = false, hollowEyes = false, lipColor = null,
    } = cfg;

    ctx.save();
    const baseAlpha = ctx.globalAlpha;

    // 1. Muscular JoJo Neck + Sternocleidomastoid Tendon Lines
    const nw = jawStyle === "pillar" ? 0.029 : (jawStyle === "kid" ? 0.020 : 0.025);
    ctx.beginPath();
    ctx.moveTo(-nw * u, -0.892 * u); ctx.lineTo(nw * 0.86 * u, -0.890 * u);
    ctx.quadraticCurveTo(nw * 1.04 * u, -0.850 * u, nw * 1.24 * u, -0.812 * u);
    ctx.lineTo(-nw * 1.30 * u, -0.814 * u);
    ctx.quadraticCurveTo(-nw * 1.08 * u, -0.852 * u, -nw * u, -0.892 * u);
    ctx.closePath();
    const nGrad = ctx.createLinearGradient(-nw * u, -0.86 * u, nw * u, -0.86 * u);
    nGrad.addColorStop(0, skinShade); nGrad.addColorStop(0.50, skin); nGrad.addColorStop(1, skin);
    ctx.fillStyle = nGrad; ctx.fill();
    ctx.strokeStyle = "rgba(22, 16, 26, 0.74)"; ctx.lineWidth = Math.max(1.3, u * 0.0030); ctx.stroke();

    // Chin cast shadow on neck
    ctx.fillStyle = skinDeep; ctx.globalAlpha = baseAlpha * 0.76;
    ctx.beginPath();
    ctx.moveTo(-nw * u, -0.891 * u); ctx.lineTo(nw * 0.82 * u, -0.888 * u);
    ctx.quadraticCurveTo(0.004 * u, -0.854 * u, -nw * 1.02 * u, -0.858 * u);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = baseAlpha;

    // Neck tendons (Iconic Part 3 detail!)
    if (jawStyle !== "kid") {
      ctx.strokeStyle = skinDeep; ctx.lineWidth = Math.max(1.1, u * 0.0023);
      ctx.beginPath();
      ctx.moveTo(-nw * 0.55 * u, -0.868 * u); ctx.lineTo(-nw * 0.15 * u, -0.822 * u);
      ctx.moveTo(nw * 0.25 * u, -0.864 * u); ctx.lineTo(nw * 0.45 * u, -0.824 * u);
      ctx.stroke();
    }

    // 2. Chiseled JoJo Head & Jaw Contour
    const chinY = jawStyle === "kid" ? -0.874 : (jawStyle === "pillar" ? -0.862 : -0.866);
    const jawBackX = jawStyle === "kid" ? -0.040 : (jawStyle === "pillar" ? -0.050 : -0.045);
    const noseX = hookedNose ? 0.072 : (jawStyle === "kid" ? 0.055 : 0.062);

    ctx.beginPath();
    ctx.moveTo(-0.050 * u, -0.968 * u);
    ctx.bezierCurveTo(-0.048 * u, -1.024 * u, 0.026 * u, -1.030 * u, 0.050 * u, -0.990 * u);
    ctx.lineTo(0.053 * u, -0.954 * u);
    if (hookedNose) {
      ctx.quadraticCurveTo(0.068 * u, -0.940 * u, noseX * u, -0.922 * u);
      ctx.lineTo(0.052 * u, -0.916 * u);
    } else {
      ctx.lineTo(noseX * u, -0.925 * u);
      ctx.lineTo(0.051 * u, -0.916 * u);
    }
    ctx.lineTo(0.053 * u, -0.904 * u);
    ctx.lineTo(0.049 * u, -0.896 * u); ctx.lineTo(0.046 * u, -0.878 * u);
    ctx.quadraticCurveTo(0.034 * u, chinY * u, 0.018 * u, chinY * u);
    ctx.lineTo(jawBackX * u, -0.898 * u); ctx.lineTo(-0.052 * u, -0.934 * u);
    ctx.closePath();

    const fGrad = ctx.createLinearGradient(-0.052 * u, -0.95 * u, 0.065 * u, -0.92 * u);
    fGrad.addColorStop(0.0, skinShade); fGrad.addColorStop(0.30, skin); fGrad.addColorStop(1.0, skin);
    ctx.fillStyle = fGrad; ctx.fill();

    // Sculpted Cheekbone Shadow Plane
    ctx.fillStyle = skinShade; ctx.globalAlpha = baseAlpha * (jawStyle === "kid" ? 0.30 : 0.44);
    ctx.beginPath();
    ctx.moveTo(-0.050 * u, -0.958 * u); ctx.lineTo(-0.020 * u, -0.942 * u);
    ctx.lineTo(-0.012 * u, -0.902 * u); ctx.lineTo(0.008 * u, (chinY + 0.004) * u);
    ctx.lineTo(jawBackX * u, -0.898 * u); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = baseAlpha;

    // Dramatic Hat-Brim / Hood Face Shadow Plane (Just like Jotaro & Old Joseph!)
    if (hatShadow) {
      ctx.fillStyle = "rgba(18, 14, 30, 0.34)";
      ctx.beginPath();
      ctx.moveTo(-0.052 * u, -0.992 * u); ctx.lineTo(0.054 * u, -0.992 * u);
      ctx.lineTo(0.054 * u, -0.948 * u); ctx.quadraticCurveTo(0.002 * u, -0.940 * u, -0.052 * u, -0.954 * u);
      ctx.closePath(); ctx.fill();
    }

    // Crisp Face Outline
    ctx.strokeStyle = "rgba(20, 14, 24, 0.85)"; ctx.lineWidth = Math.max(1.5, u * 0.0033);
    ctx.beginPath();
    ctx.moveTo(0.050 * u, -0.990 * u); ctx.lineTo(0.053 * u, -0.954 * u);
    if (hookedNose) {
      ctx.quadraticCurveTo(0.068 * u, -0.940 * u, noseX * u, -0.922 * u);
    } else {
      ctx.lineTo(noseX * u, -0.925 * u);
    }
    ctx.lineTo(0.051 * u, -0.916 * u); ctx.lineTo(0.053 * u, -0.904 * u); ctx.lineTo(0.049 * u, -0.896 * u);
    ctx.lineTo(0.046 * u, -0.878 * u); ctx.quadraticCurveTo(0.034 * u, chinY * u, 0.018 * u, chinY * u);
    ctx.lineTo(jawBackX * u, -0.898 * u); ctx.lineTo(-0.052 * u, -0.934 * u);
    ctx.stroke();

    // Araki 剧画线 + Nose Under-Shadow Triangle (Signature Part 3 Polish!)
    ctx.strokeStyle = skinDeep; ctx.globalAlpha = baseAlpha * (jawStyle === "kid" ? 0.45 : 0.84);
    ctx.lineWidth = Math.max(1.1, u * 0.0024);
    ctx.beginPath();
    ctx.moveTo(-0.018 * u, -0.932 * u); ctx.lineTo(-0.004 * u, -0.914 * u);
    if (jawStyle !== "kid") ctx.lineTo(0.008 * u, -0.892 * u);
    ctx.moveTo(0.040 * u, -0.952 * u); ctx.lineTo(0.044 * u, -0.924 * u);
    if (wrinkles) {
      ctx.moveTo(-0.028 * u, -0.946 * u); ctx.quadraticCurveTo(-0.006 * u, -0.926 * u, 0.014 * u, -0.918 * u);
      ctx.moveTo(0.026 * u, -0.916 * u); ctx.quadraticCurveTo(0.012 * u, -0.898 * u, 0.020 * u, -0.878 * u);
      ctx.moveTo(-0.010 * u, -0.974 * u); ctx.lineTo(0.036 * u, -0.976 * u);
      ctx.moveTo(-0.006 * u, -0.984 * u); ctx.lineTo(0.032 * u, -0.986 * u);
    }
    ctx.stroke();
    ctx.fillStyle = skinDeep; ctx.globalAlpha = baseAlpha * 0.65;
    ctx.beginPath();
    ctx.moveTo(noseX * u, -0.925 * u); ctx.lineTo(0.044 * u, -0.924 * u); ctx.lineTo(0.050 * u, -0.916 * u);
    ctx.closePath(); ctx.fill(); ctx.globalAlpha = baseAlpha;

    // Ear with inner contour
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(-0.052 * u, -0.932 * u, 0.010 * u, 0.017 * u, -0.10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(24, 16, 26, 0.78)"; ctx.lineWidth = Math.max(1.2, u * 0.0025); ctx.stroke();
    ctx.strokeStyle = skinDeep; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(-0.051 * u, -0.932 * u, 0.0055 * u, -1.2, 1.3); ctx.stroke();

    // 3. Expressive Part 3 Eyes OR Gold-Rimmed Blind Sunglasses
    const ex = 0.016 * u, ey = -0.949 * u;
    const ew = 0.027 * eyeScale * u;
    const eh = 0.0132 * eyeScale * u * (1.0 - blink * 0.88);

    if (hollowEyes) {
      ctx.fillStyle = "rgba(42, 24, 48, 0.32)";
      ctx.beginPath(); ctx.ellipse(ex, ey + 0.004 * u, ew * 0.72, eh * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (shades) {
      // Gold-Rimmed Dark Oval Blind Sunglasses with Specular Glint & Bridge
      const lg = ctx.createLinearGradient(ex - 0.02 * u, ey - 0.015 * u, ex + 0.02 * u, ey + 0.015 * u);
      lg.addColorStop(0, "#2f3852"); lg.addColorStop(0.4, "#121520"); lg.addColorStop(1, "#090a12");
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(ex + 0.004 * u, ey, 0.024 * u, 0.015 * u, -0.05, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e6be56"; ctx.lineWidth = Math.max(1.6, u * 0.0034); ctx.stroke();
      ctx.strokeStyle = "rgba(216, 245, 255, 0.75)"; ctx.lineWidth = Math.max(1.6, u * 0.0030);
      ctx.beginPath(); ctx.moveTo(ex - 0.010 * u, ey - 0.008 * u); ctx.lineTo(ex + 0.005 * u, ey + 0.007 * u); ctx.stroke();
      ctx.strokeStyle = "rgba(216, 245, 255, 0.45)"; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(ex + 0.002 * u, ey - 0.009 * u); ctx.lineTo(ex + 0.012 * u, ey + 0.002 * u); ctx.stroke();
      // Gold nose bridge + far lens
      ctx.strokeStyle = "#e6be56"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(ex + 0.027 * u, ey - 0.002 * u); ctx.lineTo(0.041 * u, ey - 0.002 * u); ctx.stroke();
      ctx.fillStyle = "#10131e";
      ctx.beginPath(); ctx.ellipse(0.049 * u, ey, 0.010 * u, 0.014 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#222436"; ctx.lineWidth = Math.max(2.0, u * 0.0042);
      ctx.beginPath(); ctx.moveTo(ex - 0.019 * u, ey - 0.002 * u); ctx.lineTo(-0.052 * u, -0.940 * u); ctx.stroke();
    } else {
      ctx.fillStyle = "#f8faff";
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.58, ey + eh * (0.14 - eyeTilt));
      ctx.quadraticCurveTo(ex - ew * 0.06, ey - eh * 0.66, ex + ew * 0.56, ey - eh * (0.28 - eyeTilt * 0.6));
      ctx.quadraticCurveTo(ex + ew * 0.40, ey + eh * 0.54, ex - ew * 0.58, ey + eh * (0.14 - eyeTilt));
      ctx.closePath(); ctx.fill();

      const ix = ex + ew * 0.08, iy = ey + eh * 0.04, irx = ew * 0.30, iry = Math.max(1.2, eh * 0.48);
      if (eh > 2.0) {
        if (eyeGlow) {
          ctx.fillStyle = eyeGlow; ctx.beginPath(); ctx.arc(ix, iy, irx * 2.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#13111c"; ctx.beginPath(); ctx.ellipse(ix, iy, irx, iry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = eyeColor; ctx.beginPath(); ctx.ellipse(ix, iy + iry * 0.06, irx * 0.80, iry * 0.80, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#080810"; ctx.beginPath(); ctx.ellipse(ix, iy, irx * 0.36, iry * 0.40, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(ix - irx * 0.28, iy - iry * 0.28, Math.max(1.1, irx * 0.26), 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#110e18";
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.66, ey + eh * (0.10 - eyeTilt));
      ctx.quadraticCurveTo(ex - ew * 0.06, ey - eh * 0.86, ex + ew * 0.60, ey - eh * (0.32 - eyeTilt * 0.6));
      ctx.lineTo(ex + ew * 0.52, ey - eh * (0.12 - eyeTilt * 0.5));
      ctx.quadraticCurveTo(ex - ew * 0.06, ey - eh * 0.44, ex - ew * 0.56, ey + eh * (0.20 - eyeTilt));
      ctx.closePath(); ctx.fill();

      // Far eye edge
      const fx = 0.047 * u, few = ew * 0.32, feh = eh * 0.88;
      ctx.fillStyle = "#eef0f8"; ctx.fillRect(fx - few * 0.44, ey - feh * 0.26, few * 0.90, Math.max(1.4, feh * 0.58));
      if (eh > 2.0) {
        ctx.fillStyle = eyeColor; ctx.beginPath(); ctx.ellipse(fx + few * 0.10, ey + feh * 0.05, few * 0.36, Math.max(1.0, feh * 0.36), 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#110e18"; ctx.fillRect(fx - few * 0.52, ey - feh * 0.42, few * 1.06, Math.max(1.8, feh * 0.28));
    }

    // Sculpted Araki Brow
    const bt = browThick * u;
    ctx.fillStyle = browColor;
    ctx.beginPath();
    ctx.moveTo(ex - ew * 0.72, ey - eh * (1.28 + eyeTilt * 0.75));
    ctx.lineTo(ex + ew * 0.08, ey - eh * 1.64);
    ctx.lineTo(ex + ew * 0.72, ey - eh * (1.06 - eyeTilt * 0.85));
    ctx.lineTo(ex + ew * 0.64, ey - eh * (1.06 - eyeTilt * 0.85) + bt * 0.92);
    ctx.lineTo(ex + ew * 0.06, ey - eh * 1.64 + bt);
    ctx.lineTo(ex - ew * 0.66, ey - eh * (1.28 + eyeTilt * 0.75) + bt * 0.60);
    ctx.closePath(); ctx.fill();

    if (sweatDrop) {
      const sg = ctx.createRadialGradient(-0.024 * u, -0.958 * u, 0.001 * u, -0.022 * u, -0.955 * u, 0.012 * u);
      sg.addColorStop(0, "#ffffff"); sg.addColorStop(0.6, "#a6ecff"); sg.addColorStop(1, "#3ba4d9");
      ctx.fillStyle = sg; ctx.strokeStyle = "#1a3554"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-0.022 * u, -0.974 * u);
      ctx.quadraticCurveTo(-0.031 * u, -0.950 * u, -0.022 * u, -0.945 * u);
      ctx.quadraticCurveTo(-0.013 * u, -0.950 * u, -0.022 * u, -0.974 * u);
      ctx.fill(); ctx.stroke();
    }

    // Mouth + Optional Araki Lip Accent
    const my = -0.896 * u;
    const open = voLevel * 0.008 * u;
    ctx.strokeStyle = "#3a1b20"; ctx.lineWidth = Math.max(1.4, u * 0.0032);
    if (grinTeeth || mouthStyle === "maniac") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0.010 * u, my - 0.003 * u);
      ctx.quadraticCurveTo(0.032 * u, my + 0.001 * u, 0.052 * u, my - 0.009 * u);
      ctx.quadraticCurveTo(0.044 * u, my + 0.012 * u, 0.014 * u, my + 0.008 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.013 * u, my + 0.002 * u); ctx.lineTo(0.048 * u, my - 0.001 * u); ctx.stroke();
    } else if (mouthStyle === "smirk" || mouthStyle === "smile") {
      if (lipColor) {
        ctx.fillStyle = lipColor;
        ctx.beginPath(); ctx.ellipse(0.034 * u, my + 0.002 * u, 0.015 * u, 0.004 * u, -0.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0.014 * u, my + 0.002 * u);
      ctx.quadraticCurveTo(0.032 * u, my + 0.004 * u, 0.050 * u, my - 0.006 * u);
      ctx.stroke();
    } else if (mouthStyle === "nervous") {
      ctx.beginPath();
      ctx.moveTo(0.015 * u, my + 0.003 * u);
      ctx.quadraticCurveTo(0.026 * u, my - 0.004 * u, 0.036 * u, my + 0.003 * u);
      ctx.quadraticCurveTo(0.043 * u, my + 0.006 * u, 0.048 * u, my + 0.001 * u);
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0.015 * u, my); ctx.lineTo(0.049 * u, my + 0.001 * u); ctx.stroke();
    }
    if (open > 1.2 && !grinTeeth) {
      ctx.fillStyle = "#5c1f28";
      ctx.beginPath(); ctx.ellipse(0.034 * u, my + open * 0.35, 0.012 * u, open * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* =========================================================================
   * 1. HOL HORSE (荷尔·荷斯 — Stand: THE EMPEROR / 皇帝)
   * ========================================================================= */
  function drawHolHorseP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, aimWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 540 * o.scale;
    const bob = Math.sin(o.t * 2.4 + 0.4) * 0.004 * u;
    const aimW = clamp(o.aimWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    // Subtle Western Stand Energy Halo behind gunman
    const backHalo = ctx.createRadialGradient(0.10 * u, -0.66 * u, 0.04 * u, 0.10 * u, -0.66 * u, 0.42 * u);
    backHalo.addColorStop(0, "rgba(68, 217, 255, 0.24)");
    backHalo.addColorStop(0.55, "rgba(255, 208, 72, 0.12)");
    backHalo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = backHalo; ctx.beginPath(); ctx.arc(0.10 * u, -0.66 * u, 0.42 * u, 0, Math.PI * 2); ctx.fill();

    // Ground Contact Shadow
    ctx.fillStyle = "rgba(12, 8, 16, 0.46)";
    ctx.beginPath(); ctx.ellipse(0, 0.006 * u, 0.195 * u, 0.026 * u, 0, 0, Math.PI * 2); ctx.fill();

    const skin = "#f2c6a6", skinShade = "#c99272", skinDeep = "#8c5c46";
    const hairHi = "#ffe680", hair = "#f2c444", hairShade = "#b8821c";
    const hatSpec = "#faf0d4", hatHi = "#e6cfa4", hatMid = "#bfa070", hatDark = "#6e4e2e";
    const vestHi = "#dec08e", vestMid = "#ba9560", vestDark = "#785832";
    const shirtHi = "#bd314d", shirt = "#8f1d36", shirtDark = "#520d1d";
    const pants = "#3c544e", pantsDark = "#1f2e2b";
    const chapsHi = "#784932", chaps = "#54301e", chapsDark = "#2b160d";
    const goldSpec = "#fff6b8", gold = "#f2c43c", rim = "rgba(255, 232, 164, 0.65)";

    // Back Suede Coat Duster Tails with center split & fold shading
    const sway = Math.sin(o.t * 2.8) * 0.012 * u;
    const tailG = ctx.createLinearGradient(-0.15 * u, -0.52 * u, 0.14 * u, -0.18 * u);
    tailG.addColorStop(0, vestDark); tailG.addColorStop(0.6, vestMid); tailG.addColorStop(1, vestDark);
    ctx.fillStyle = tailG;
    ctx.beginPath();
    ctx.moveTo(-0.092 * u, -0.54 * u); ctx.lineTo(0.088 * u, -0.54 * u);
    ctx.lineTo(0.146 * u + sway * 0.4, -0.20 * u); ctx.lineTo(0.020 * u, -0.22 * u);
    ctx.lineTo(0.0, -0.34 * u); ctx.lineTo(-0.025 * u, -0.21 * u);
    ctx.lineTo(-0.156 * u + sway, -0.18 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();

    // Sculpted Legs + Tooled Western Leather Chaps + Fringes + Cowboy Boots with Spurs!
    drawLimb(ctx, 0.044 * u, -0.49 * u, 0.082 * u, -0.055 * u, 0.045 * u, 0.030 * u, pants, pantsDark, null);
    drawLimb(ctx, 0.048 * u, -0.45 * u, 0.079 * u, -0.11 * u, 0.038 * u, 0.029 * u, chaps, chapsDark, null);
    drawLimb(ctx, -0.044 * u, -0.49 * u, -0.072 * u, -0.055 * u, 0.046 * u, 0.031 * u, chapsHi, chapsDark, rim);
    // Knee fold seams & leather chap fringes along outer thigh!
    ctx.strokeStyle = chapsDark; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-0.085 * u, -0.32 * u); ctx.quadraticCurveTo(-0.058 * u, -0.305 * u, -0.032 * u, -0.322 * u);
    ctx.moveTo(0.045 * u, -0.31 * u); ctx.quadraticCurveTo(0.068 * u, -0.298 * u, 0.090 * u, -0.315 * u);
    ctx.stroke();
    // Western Chap Side Fringe Tassels
    ctx.strokeStyle = "#8a5638"; ctx.lineWidth = 1.8;
    for (let f = 0; f < 6; f++) {
      const fy = (-0.43 + f * 0.052) * u;
      ctx.beginPath(); ctx.moveTo(-0.092 * u - f * 0.002 * u, fy); ctx.lineTo(-0.112 * u - f * 0.002 * u, fy + 0.018 * u); ctx.stroke();
    }

    // Heeled Western Cowboy Boots with Toe-Cap Stitching & Metallic Star Spurs!
    for (const bx of [-0.094, 0.056]) {
      const btG = ctx.createLinearGradient(bx * u, -0.10 * u, (bx + 0.08) * u, 0);
      btG.addColorStop(0, "#24110b"); btG.addColorStop(0.5, "#4d291a"); btG.addColorStop(1, "#6b3b26");
      ctx.fillStyle = btG;
      ctx.beginPath();
      ctx.moveTo(bx * u, -0.105 * u); ctx.lineTo((bx + 0.058) * u, -0.105 * u);
      ctx.lineTo((bx + 0.062) * u, -0.042 * u); ctx.lineTo((bx + 0.094) * u, -0.014 * u);
      ctx.lineTo((bx + 0.090) * u, 0); ctx.lineTo((bx + 0.022) * u, 0);
      ctx.lineTo((bx + 0.018) * u, -0.014 * u); ctx.lineTo((bx - 0.008) * u, 0);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke();
      // Decorative V-stitch on boot vamp + Gold Spur wheel
      ctx.strokeStyle = gold; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo((bx + 0.008) * u, -0.088 * u); ctx.lineTo((bx + 0.029) * u, -0.068 * u); ctx.lineTo((bx + 0.050) * u, -0.088 * u); ctx.stroke();
      ctx.fillStyle = gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc((bx - 0.012) * u, -0.022 * u, 0.011 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b160d"; ctx.beginPath(); ctx.arc((bx - 0.012) * u, -0.022 * u, 0.004 * u, 0, Math.PI * 2); ctx.fill();
    }

    // Far Arm (Extended aiming THE EMPEROR!)
    const fHandX = lerp(0.20, 0.282, aimW) * u;
    const fHandY = lerp(-0.64, -0.742, aimW) * u + bob;
    const farIK = solveIK(0.110 * u, -0.784 * u + bob, fHandX, fHandY, 0.136 * u, 0.130 * u, 1);
    drawLimb(ctx, 0.110 * u, -0.784 * u + bob, farIK.ex, farIK.ey, 0.039 * u, 0.031 * u, shirt, shirtDark, null);
    drawLimb(ctx, farIK.ex, farIK.ey, farIK.hx, farIK.hy, 0.031 * u, 0.024 * u, shirtHi, shirtDark, rim);
    // White western buttoned shirt cuff
    ctx.fillStyle = "#f2eadc"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(farIK.hx - 0.022 * u, farIK.hy - 0.016 * u, 0.018 * u, 0.032 * u, 3); ctx.fill(); ctx.stroke();

    // THE EMPEROR STAND REVOLVER (Museum-Grade Ivory/Gold Sculpted Stand Gun + Curving Bullet + Shockwave Rings!)
    ctx.save();
    ctx.translate(farIK.hx, farIK.hy);
    ctx.rotate(-0.08);
    // Radiant Stand Materialization Glow
    ctx.save();
    ctx.globalAlpha = baseAlpha * (0.42 + aimW * 0.24);
    const auraG = ctx.createRadialGradient(0.085 * u, -0.022 * u, 0.008 * u, 0.085 * u, -0.022 * u, 0.145 * u);
    auraG.addColorStop(0, "#ffffff"); auraG.addColorStop(0.35, "#ffe978"); auraG.addColorStop(0.65, "#36d8ff"); auraG.addColorStop(1, "rgba(54,216,255,0)");
    ctx.fillStyle = auraG; ctx.beginPath(); ctx.arc(0.085 * u, -0.022 * u, 0.145 * u, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Pearl-Ivory Ergonomic Grip with gold medallion
    const gripG = ctx.createLinearGradient(-0.01 * u, 0, 0.02 * u, 0.05 * u);
    gripG.addColorStop(0, "#ffffff"); gripG.addColorStop(1, "#c9c2ad");
    ctx.fillStyle = gripG; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(-0.004 * u, 0.004 * u); ctx.lineTo(0.026 * u, -0.006 * u);
    ctx.lineTo(0.016 * u, 0.052 * u); ctx.lineTo(-0.016 * u, 0.048 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(0.005 * u, 0.028 * u, 0.006 * u, 0, Math.PI * 2); ctx.fill();
    // Trigger Guard + Hammer Spur
    ctx.strokeStyle = "#3a4054"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(0.036 * u, 0.012 * u, 0.014 * u, 0.1, Math.PI * 0.95); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(0.014 * u, -0.032 * u); ctx.lineTo(0.002 * u, -0.046 * u); ctx.lineTo(0.024 * u, -0.036 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sculpted Frame & Fluted Gold Stand Cylinder
    const cylG = ctx.createLinearGradient(0.012 * u, -0.038 * u, 0.012 * u, 0.008 * u);
    cylG.addColorStop(0, "#ffffff"); cylG.addColorStop(0.5, "#d4dff0"); cylG.addColorStop(1, "#7b89a6");
    ctx.fillStyle = cylG; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(0.012 * u, -0.038 * u, 0.062 * u, 0.044 * u, 4); ctx.fill(); ctx.stroke();
    const gCyl = ctx.createLinearGradient(0.022 * u, -0.032 * u, 0.022 * u, -0.002 * u);
    gCyl.addColorStop(0, goldSpec); gCyl.addColorStop(0.5, gold); gCyl.addColorStop(1, "#9c6b12");
    ctx.fillStyle = gCyl; ctx.beginPath(); ctx.roundRect(0.022 * u, -0.032 * u, 0.038 * u, 0.028 * u, 3); ctx.fill(); ctx.stroke();
    // Cylinder flutes
    ctx.strokeStyle = "#6e4a0c"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0.026 * u, -0.022 * u); ctx.lineTo(0.056 * u, -0.022 * u);
    ctx.moveTo(0.026 * u, -0.013 * u); ctx.lineTo(0.056 * u, -0.013 * u); ctx.stroke();
    // Long Emperor Sculpted Barrel with Cyan Energy Rail & Sight Fin
    const brlG = ctx.createLinearGradient(0.072 * u, -0.038 * u, 0.072 * u, -0.006 * u);
    brlG.addColorStop(0, "#ffffff"); brlG.addColorStop(0.45, "#e6eefc"); brlG.addColorStop(1, "#8d9bb8");
    ctx.fillStyle = brlG; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(0.072 * u, -0.038 * u); ctx.lineTo(0.184 * u, -0.035 * u);
    ctx.lineTo(0.182 * u, -0.008 * u); ctx.lineTo(0.072 * u, -0.006 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Front sight fin & glowing Stand rail
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(0.165 * u, -0.036 * u); ctx.lineTo(0.180 * u, -0.048 * u); ctx.lineTo(0.182 * u, -0.035 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#18c8ff"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0.078 * u, -0.022 * u); ctx.lineTo(0.176 * u, -0.022 * u); ctx.stroke();
    // Curving Stand Bullet + Shockwave Rings & Golden-Cyan Energy Ribbon!
    if (aimW > 0.25) {
      const bShift = Math.sin(o.t * 4.5) * 0.012 * u;
      ctx.strokeStyle = "rgba(56, 224, 255, 0.72)"; ctx.lineWidth = 6.0; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0.186 * u, -0.022 * u);
      ctx.bezierCurveTo(0.228 * u, -0.022 * u, 0.236 * u, -0.074 * u + bShift, 0.278 * u, -0.062 * u + bShift);
      ctx.stroke();
      ctx.strokeStyle = "#fff099"; ctx.lineWidth = 2.6;
      ctx.stroke();
      // Muzzle sonic ring
      ctx.strokeStyle = "rgba(255, 240, 148, 0.85)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0.200 * u, -0.022 * u, 0.008 * u, 0.022 * u, 0, 0, Math.PI * 2); ctx.stroke();
      // Golden Brass Stand Bullet Tip
      const bulG = ctx.createLinearGradient(0.264 * u, -0.068 * u + bShift, 0.294 * u, -0.056 * u + bShift);
      bulG.addColorStop(0, "#d48814"); bulG.addColorStop(0.6, "#ffe86e"); bulG.addColorStop(1, "#ffffff");
      ctx.fillStyle = bulG; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0.280 * u, -0.060 * u + bShift, 0.018 * u, 0.008 * u, 0.24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    drawHand(ctx, farIK.hx, farIK.hy, 0.023 * u, skin, skinShade, "fist");

    // Torso: Muscular Part 3 Shoulders + Wine-Red Shirt + Detailed Striped Suede Western Vest!
    const shG = ctx.createLinearGradient(-0.13 * u, -0.82 * u, 0.13 * u, -0.50 * u);
    shG.addColorStop(0, shirtDark); shG.addColorStop(0.5, shirt); shG.addColorStop(1, shirtHi);
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.moveTo(-0.044 * u, -0.846 * u + bob); ctx.lineTo(0.044 * u, -0.846 * u + bob);
    ctx.lineTo(0.138 * u, -0.798 * u + bob); ctx.lineTo(0.090 * u, -0.492 * u);
    ctx.lineTo(-0.092 * u, -0.492 * u); ctx.lineTo(-0.138 * u, -0.798 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();

    // Open Tan Suede Western Vest Panels with Lapel Seams, Pinstripes, Pockets & Brass Buttons
    for (const side of [-1, 1]) {
      const vg = ctx.createLinearGradient(side * 0.018 * u, -0.82 * u, side * 0.13 * u, -0.50 * u);
      vg.addColorStop(0, vestHi); vg.addColorStop(0.6, vestMid); vg.addColorStop(1, vestDark);
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(side * 0.024 * u, -0.844 * u + bob);
      ctx.lineTo(side * 0.136 * u, -0.796 * u + bob);
      ctx.lineTo(side * 0.110 * u, -0.665 * u + bob);
      ctx.lineTo(side * 0.096 * u, -0.486 * u);
      ctx.lineTo(side * 0.018 * u, -0.486 * u);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke();
      // Pinstripes + Western angled pocket flap
      ctx.strokeStyle = "rgba(84, 52, 26, 0.48)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(side * 0.056 * u, -0.822 * u + bob); ctx.lineTo(side * 0.050 * u, -0.492 * u);
      ctx.moveTo(side * 0.092 * u, -0.806 * u + bob); ctx.lineTo(side * 0.076 * u, -0.492 * u);
      ctx.stroke();
      ctx.fillStyle = vestDark; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(side * 0.036 * u, -0.618 * u + bob); ctx.lineTo(side * 0.088 * u, -0.608 * u + bob);
      ctx.lineTo(side * 0.084 * u, -0.585 * u + bob); ctx.lineTo(side * 0.036 * u, -0.596 * u + bob);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Brass vest buttons
      ctx.fillStyle = gold;
      for (const by of [-0.71, -0.64, -0.57]) {
        ctx.beginPath(); ctx.arc(side * 0.026 * u, by * u + bob, 0.006 * u, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Knotted White Western Bandana / Scarf with Fold Creases
    const scG = ctx.createLinearGradient(-0.04 * u, -0.84 * u, 0.04 * u, -0.75 * u);
    scG.addColorStop(0, "#ffffff"); scG.addColorStop(1, "#d9cfb8");
    ctx.fillStyle = scG;
    ctx.beginPath();
    ctx.moveTo(-0.046 * u, -0.840 * u + bob); ctx.quadraticCurveTo(0, -0.790 * u + bob, 0.046 * u, -0.840 * u + bob);
    ctx.lineTo(0.034 * u, -0.750 * u + bob); ctx.lineTo(0.006 * u, -0.774 * u + bob);
    ctx.lineTo(-0.018 * u, -0.754 * u + bob); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.strokeStyle = "#9c8d72"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-0.014 * u, -0.812 * u + bob); ctx.lineTo(0.018 * u, -0.806 * u + bob); ctx.stroke();

    // Heavy Studded Leather Gunbelt + Engraved Gold-Silver Cowboy Buckle!
    ctx.fillStyle = "#3a1d10"; ctx.fillRect(-0.094 * u, -0.526 * u, 0.188 * u, 0.038 * u);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(-0.094 * u, -0.526 * u, 0.188 * u, 0.038 * u);
    // Belt brass studs
    ctx.fillStyle = gold;
    for (const sx of [-0.072, -0.046, 0.056, 0.078]) {
      ctx.beginPath(); ctx.arc(sx * u, -0.507 * u, 0.0055 * u, 0, Math.PI * 2); ctx.fill();
    }
    const bkG = ctx.createLinearGradient(-0.02 * u, -0.53 * u, 0.04 * u, -0.48 * u);
    bkG.addColorStop(0, goldSpec); bkG.addColorStop(0.5, gold); bkG.addColorStop(1, "#9c6d14");
    ctx.fillStyle = bkG;
    ctx.beginPath(); ctx.ellipse(0.010 * u, -0.507 * u, 0.036 * u, 0.025 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b160d"; ctx.beginPath(); ctx.ellipse(0.010 * u, -0.507 * u, 0.015 * u, 0.011 * u, 0, 0, Math.PI * 2); ctx.fill();

    // Head + Multi-Strand Feathered Blonde Hair + Sculpted 3D Cowboy Hat + Hat Shadow!
    ctx.save(); ctx.translate(0, bob);
    // Back layered feathered blonde locks
    ctx.fillStyle = hairShade;
    ctx.beginPath();
    ctx.moveTo(-0.054 * u, -0.985 * u); ctx.quadraticCurveTo(-0.098 * u, -0.942 * u, -0.088 * u, -0.875 * u);
    ctx.lineTo(-0.068 * u, -0.892 * u); ctx.lineTo(-0.074 * u, -0.855 * u);
    ctx.lineTo(-0.034 * u, -0.878 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();

    drawAnimeHead(ctx, u, {
      skin, skinShade, skinDeep,
      eyeColor: "#387eb5", browColor: "#9c7224",
      jawStyle: "noble", eyeTilt: 0.16, eyeScale: 1.0, browThick: 0.0056,
      mouthStyle: "smirk", blink: autoBlink(o.t, 1.1), voLevel: o.voLevel, hatShadow: true,
    });

    // Multi-Lock Swept Golden Hair beneath hat brim + Specular Highlights
    const hrG = ctx.createLinearGradient(-0.07 * u, -0.99 * u, 0.05 * u, -0.90 * u);
    hrG.addColorStop(0, hairShade); hrG.addColorStop(0.55, hair); hrG.addColorStop(1, hairHi);
    ctx.fillStyle = hrG;
    ctx.beginPath();
    ctx.moveTo(-0.058 * u, -0.982 * u); ctx.lineTo(0.050 * u, -0.984 * u);
    ctx.lineTo(0.042 * u, -0.958 * u); ctx.lineTo(0.022 * u, -0.972 * u);
    ctx.lineTo(-0.004 * u, -0.956 * u); ctx.lineTo(-0.026 * u, -0.966 * u);
    ctx.lineTo(-0.042 * u, -0.908 * u); ctx.lineTo(-0.056 * u, -0.928 * u);
    ctx.lineTo(-0.068 * u, -0.888 * u); ctx.lineTo(-0.078 * u, -0.935 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.strokeStyle = "#fff4ad"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-0.042 * u, -0.968 * u); ctx.lineTo(-0.054 * u, -0.922 * u); ctx.stroke();

    // Sculpted Wide-Brimmed Western Cowboy Hat (3D Crown Crease + Braided Band + Barred Feather!)
    ctx.save();
    ctx.translate(0.0, -0.994 * u);
    ctx.rotate(-0.08);
    // Hat underside brim shadow
    ctx.fillStyle = hatDark;
    ctx.beginPath(); ctx.ellipse(0, 0.004 * u, 0.148 * u, 0.024 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // Hat Crown with 3D pinch crease
    const hg = ctx.createLinearGradient(-0.07 * u, -0.085 * u, 0.07 * u, 0);
    hg.addColorStop(0, hatDark); hg.addColorStop(0.35, hatMid); hg.addColorStop(0.70, hatHi); hg.addColorStop(1, hatSpec);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-0.070 * u, 0.008 * u); ctx.lineTo(-0.056 * u, -0.080 * u);
    ctx.quadraticCurveTo(-0.015 * u, -0.098 * u, 0.004 * u, -0.074 * u);
    ctx.quadraticCurveTo(0.028 * u, -0.098 * u, 0.058 * u, -0.078 * u);
    ctx.lineTo(0.068 * u, 0.008 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
    ctx.strokeStyle = hatDark; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0.002 * u, -0.072 * u); ctx.quadraticCurveTo(0.006 * u, -0.045 * u, 0.018 * u, -0.024 * u); ctx.stroke();
    // Braided Leather Hatband + Gold Buckle + Barred Crimson-White Feather
    ctx.fillStyle = "#3a1d12"; ctx.fillRect(-0.068 * u, -0.018 * u, 0.136 * u, 0.022 * u);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(-0.068 * u, -0.018 * u, 0.136 * u, 0.022 * u);
    ctx.fillStyle = gold; ctx.fillRect(0.012 * u, -0.020 * u, 0.022 * u, 0.026 * u); ctx.strokeRect(0.012 * u, -0.020 * u, 0.022 * u, 0.026 * u);
    // Detailed feather tuck
    const ftG = ctx.createLinearGradient(-0.04 * u, -0.01 * u, -0.11 * u, -0.10 * u);
    ftG.addColorStop(0, "#ffffff"); ftG.addColorStop(0.55, "#e6324d"); ftG.addColorStop(1, "#7a0e24");
    ctx.fillStyle = ftG;
    ctx.beginPath(); ctx.moveTo(-0.044 * u, -0.014 * u); ctx.quadraticCurveTo(-0.098 * u, -0.076 * u, -0.112 * u, -0.102 * u);
    ctx.quadraticCurveTo(-0.064 * u, -0.074 * u, -0.030 * u, -0.014 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#fff5d6"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-0.038 * u, -0.018 * u); ctx.quadraticCurveTo(-0.075 * u, -0.060 * u, -0.102 * u, -0.092 * u); ctx.stroke();
    // Swept Wide Hat Brim Rim
    ctx.fillStyle = hatHi;
    ctx.beginPath();
    ctx.moveTo(-0.152 * u, -0.006 * u); ctx.quadraticCurveTo(0, 0.034 * u, 0.154 * u, -0.010 * u);
    ctx.quadraticCurveTo(0.065 * u, 0.012 * u, -0.065 * u, 0.012 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Near Arm Resting Confidently on Gunbelt
    const nearIK = solveIK(-0.118 * u, -0.784 * u + bob, -0.045 * u, -0.520 * u, 0.138 * u, 0.132 * u, 1);
    drawLimb(ctx, -0.118 * u, -0.784 * u + bob, nearIK.ex, nearIK.ey, 0.040 * u, 0.031 * u, shirtHi, shirtDark, rim);
    drawLimb(ctx, nearIK.ex, nearIK.ey, nearIK.hx, nearIK.hy, 0.031 * u, 0.024 * u, shirtHi, shirtDark, rim);
    ctx.fillStyle = "#f2eadc"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(nearIK.hx - 0.014 * u, nearIK.hy - 0.022 * u, 0.028 * u, 0.016 * u, 3); ctx.fill(); ctx.stroke();
    drawHand(ctx, nearIK.hx, nearIK.hy, 0.023 * u, skin, skinShade, "fist");

    ctx.restore();
  }

  /* =========================================================================
   * 2. N'DOUL (恩多尔 — Stand: GEB / 盖布神)
   * ========================================================================= */
  function drawNDoulP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, gebWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 542 * o.scale;
    const bob = Math.sin(o.t * 2.0 + 0.7) * 0.003 * u;
    const gebW = clamp(o.gebWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    // Subtle Aquamarine Desert Sound-Sonar Halo
    const sonarG = ctx.createRadialGradient(0.18 * u, -0.32 * u, 0.04 * u, 0.18 * u, -0.32 * u, 0.40 * u);
    sonarG.addColorStop(0, "rgba(66, 228, 255, 0.24)");
    sonarG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sonarG; ctx.beginPath(); ctx.arc(0.18 * u, -0.32 * u, 0.40 * u, 0, Math.PI * 2); ctx.fill();

    // Ground shadow & rippling desert water pool
    ctx.fillStyle = "rgba(12, 16, 28, 0.46)";
    ctx.beginPath(); ctx.ellipse(0, 0.006 * u, 0.21 * u, 0.028 * u, 0, 0, Math.PI * 2); ctx.fill();
    if (gebW > 0.1) {
      const pG = ctx.createRadialGradient(0.19 * u, 0.003 * u, 0.02 * u, 0.19 * u, 0.003 * u, 0.16 * u);
      pG.addColorStop(0, "rgba(180, 252, 255, 0.85)"); pG.addColorStop(0.55, "rgba(38, 198, 238, 0.65)"); pG.addColorStop(1, "rgba(14, 118, 178, 0.20)");
      ctx.fillStyle = pG;
      ctx.beginPath(); ctx.ellipse(0.19 * u, 0.004 * u, 0.16 * u, 0.028 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d8fcff"; ctx.lineWidth = 1.8; ctx.stroke();
    }

    const skin = "#c98f68", skinShade = "#996444", skinDeep = "#693e28";
    const robeSpec = "#5d8ec7", robeHi = "#3e699c", robeMid = "#24446b", robeDark = "#12233b";
    const scarfHi = "#2e5285", scarfMid = "#1d365c", scarfDark = "#0f1c33";
    const sashHi = "#d4424e", sash = "#a62835", sashDark = "#61111a";
    const goldSpec = "#fff2a8", gold = "#e8be52", rim = "rgba(130, 226, 255, 0.68)";

    // Back Draped Keffiyeh Cloth Tail with Fold Creases
    const sway = Math.sin(o.t * 2.4) * 0.014 * u;
    ctx.fillStyle = scarfDark;
    ctx.beginPath();
    ctx.moveTo(-0.072 * u, -0.99 * u + bob); ctx.lineTo(0.036 * u, -0.99 * u + bob);
    ctx.lineTo(0.056 * u, -0.76 * u + bob); ctx.lineTo(-0.132 * u + sway, -0.70 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();

    // Laced Desert Boots + Flowing Multi-Fold Desert Robe Skirt
    for (const bx of [-0.074, 0.026]) {
      ctx.fillStyle = "#3a251a"; ctx.beginPath(); ctx.roundRect(bx * u, -0.072 * u, 0.068 * u, 0.072 * u, 4); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = "#b88c52"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo((bx + 0.008) * u, -0.048 * u); ctx.lineTo((bx + 0.058) * u, -0.048 * u);
      ctx.moveTo((bx + 0.008) * u, -0.028 * u); ctx.lineTo((bx + 0.058) * u, -0.028 * u); ctx.stroke();
    }
    const skirtG = ctx.createLinearGradient(-0.15 * u, -0.52 * u, 0.15 * u, -0.06 * u);
    skirtG.addColorStop(0, robeDark); skirtG.addColorStop(0.35, robeMid); skirtG.addColorStop(0.75, robeHi); skirtG.addColorStop(1, robeSpec);
    ctx.fillStyle = skirtG;
    ctx.beginPath();
    ctx.moveTo(-0.096 * u, -0.51 * u); ctx.lineTo(0.094 * u, -0.51 * u);
    ctx.lineTo(0.146 * u + sway * 0.4, -0.056 * u); ctx.lineTo(-0.152 * u + sway, -0.052 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
    // Araki vertical drapery folds on desert robe!
    ctx.strokeStyle = robeDark; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-0.052 * u, -0.46 * u); ctx.quadraticCurveTo(-0.078 * u, -0.26 * u, -0.088 * u + sway * 0.6, -0.078 * u);
    ctx.moveTo(0.012 * u, -0.47 * u); ctx.quadraticCurveTo(0.004 * u, -0.26 * u, -0.008 * u + sway * 0.4, -0.078 * u);
    ctx.moveTo(0.062 * u, -0.46 * u); ctx.quadraticCurveTo(0.082 * u, -0.25 * u, 0.090 * u + sway * 0.3, -0.078 * u);
    ctx.stroke();
    // Double Embroidered Gold Geometric Desert Hem Border!
    ctx.strokeStyle = gold; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-0.144 * u + sway, -0.072 * u); ctx.lineTo(0.140 * u + sway * 0.4, -0.076 * u); ctx.stroke();
    ctx.strokeStyle = goldSpec; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-0.140 * u + sway, -0.088 * u); ctx.lineTo(0.136 * u + sway * 0.4, -0.092 * u); ctx.stroke();

    // Far Arm (Poised listening intently to vibrations in the sand)
    const farIK = solveIK(0.108 * u, -0.786 * u + bob, 0.188 * u, -0.848 * u + bob, 0.132 * u, 0.128 * u, 1);
    drawLimb(ctx, 0.108 * u, -0.786 * u + bob, farIK.ex, farIK.ey, 0.040 * u, 0.032 * u, robeMid, robeDark, null);
    drawLimb(ctx, farIK.ex, farIK.ey, farIK.hx, farIK.hy, 0.033 * u, 0.026 * u, robeHi, robeDark, rim);
    ctx.fillStyle = gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.fillRect(farIK.hx - 0.018 * u, farIK.hy - 0.006 * u, 0.026 * u, 0.012 * u); ctx.strokeRect(farIK.hx - 0.018 * u, farIK.hy - 0.006 * u, 0.026 * u, 0.012 * u);
    drawHand(ctx, farIK.hx, farIK.hy - 0.004 * u, 0.023 * u, skin, skinShade, "open");

    // Torso: Sculpted Blue Desert Tunic + Layered V-Trim + Pleated Crimson Sash + Detailed Leather Canteen!
    const torsoG = ctx.createLinearGradient(-0.14 * u, -0.84 * u, 0.14 * u, -0.50 * u);
    torsoG.addColorStop(0, robeDark); torsoG.addColorStop(0.38, robeMid); torsoG.addColorStop(0.78, robeHi); torsoG.addColorStop(1, robeSpec);
    ctx.fillStyle = torsoG;
    ctx.beginPath();
    ctx.moveTo(-0.046 * u, -0.848 * u + bob); ctx.lineTo(0.046 * u, -0.848 * u + bob);
    ctx.lineTo(0.138 * u, -0.796 * u + bob); ctx.lineTo(0.096 * u, -0.500 * u);
    ctx.lineTo(-0.098 * u, -0.500 * u); ctx.lineTo(-0.138 * u, -0.796 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();

    // Inner robe chest muscle/cloth drape lines + embroidered gold V-placket
    ctx.strokeStyle = robeDark; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-0.088 * u, -0.71 * u + bob); ctx.quadraticCurveTo(0, -0.68 * u + bob, 0.088 * u, -0.71 * u + bob); ctx.stroke();
    ctx.fillStyle = "#142642";
    ctx.beginPath(); ctx.moveTo(-0.040 * u, -0.844 * u + bob); ctx.lineTo(0.010 * u, -0.725 * u + bob); ctx.lineTo(0.046 * u, -0.844 * u + bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-0.042 * u, -0.844 * u + bob); ctx.lineTo(0.010 * u, -0.725 * u + bob); ctx.lineTo(0.048 * u, -0.844 * u + bob); ctx.stroke();
    // Cross-body canteen leather strap
    ctx.strokeStyle = "#5c3820"; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(0.084 * u, -0.810 * u + bob); ctx.lineTo(-0.086 * u, -0.505 * u); ctx.stroke();
    ctx.strokeStyle = "#9c6638"; ctx.lineWidth = 1.4; ctx.stroke();

    // Pleated Crimson Desert Waist Sash + Hanging Fringed Tail
    const sG = ctx.createLinearGradient(-0.10 * u, -0.548 * u, 0.10 * u, -0.49 * u);
    sG.addColorStop(0, sashDark); sG.addColorStop(0.5, sash); sG.addColorStop(1, sashHi);
    ctx.fillStyle = sG;
    ctx.beginPath(); ctx.roundRect(-0.100 * u, -0.548 * u, 0.200 * u, 0.058 * u, 5); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = sashDark; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-0.095 * u, -0.528 * u); ctx.lineTo(0.095 * u, -0.528 * u);
    ctx.moveTo(-0.095 * u, -0.508 * u); ctx.lineTo(0.095 * u, -0.508 * u);
    ctx.stroke();
    ctx.fillStyle = sash;
    ctx.beginPath(); ctx.moveTo(-0.072 * u, -0.490 * u); ctx.lineTo(-0.032 * u, -0.490 * u);
    ctx.lineTo(-0.046 * u, -0.345 * u); ctx.lineTo(-0.088 * u, -0.362 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Detailed Stitched Desert Canteen at Hip!
    const ctG = ctx.createRadialGradient(-0.092 * u, -0.478 * u, 0.006 * u, -0.084 * u, -0.468 * u, 0.042 * u);
    ctG.addColorStop(0, "#e6be7c"); ctG.addColorStop(0.65, "#b88446"); ctG.addColorStop(1, "#66401c");
    ctx.fillStyle = ctG;
    ctx.beginPath(); ctx.ellipse(-0.084 * u, -0.468 * u, 0.034 * u, 0.042 * u, 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#4d2c12"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(-0.084 * u, -0.468 * u, 0.022 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = gold; ctx.fillRect(-0.095 * u, -0.518 * u, 0.018 * u, 0.016 * u); ctx.strokeStyle = INK; ctx.strokeRect(-0.095 * u, -0.518 * u, 0.018 * u, 0.016 * u);

    // Head: Chiseled Blind Warrior + Gold-Rimmed Sunglasses + Multi-Fold Bedouin Keffiyeh & Gold Agal!
    ctx.save(); ctx.translate(0, bob);
    drawAnimeHead(ctx, u, {
      skin, skinShade, skinDeep,
      eyeColor: "#111111", browColor: "#261a14",
      jawStyle: "pillar", eyeTilt: 0.10, eyeScale: 1.0, browThick: 0.0062,
      mouthStyle: "calm", blink: 0, voLevel: o.voLevel, shades: true, hatShadow: true,
    });
    // Keffiyeh Layered Fold Drape
    const kfG = ctx.createLinearGradient(-0.09 * u, -1.04 * u, 0.06 * u, -0.84 * u);
    kfG.addColorStop(0, scarfDark); kfG.addColorStop(0.5, scarfMid); kfG.addColorStop(1, scarfHi);
    ctx.fillStyle = kfG;
    ctx.beginPath();
    ctx.moveTo(-0.080 * u, -0.968 * u);
    ctx.bezierCurveTo(-0.076 * u, -1.052 * u, 0.048 * u, -1.054 * u, 0.064 * u, -0.985 * u);
    ctx.lineTo(0.050 * u, -0.974 * u);
    ctx.quadraticCurveTo(0.004 * u, -0.985 * u, -0.048 * u, -0.964 * u);
    ctx.lineTo(-0.056 * u, -0.838 * u); ctx.lineTo(-0.098 * u, -0.848 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    // Keffiyeh cloth creases
    ctx.strokeStyle = "#4d78b8"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-0.066 * u, -0.955 * u); ctx.lineTo(-0.078 * u, -0.858 * u); ctx.stroke();
    // Ornate Gold & Crimson Bedouin Agal Headband with Woven Cord Pattern
    const agG = ctx.createLinearGradient(-0.07 * u, -1.01 * u, 0.06 * u, -0.985 * u);
    agG.addColorStop(0, "#a87a1c"); agG.addColorStop(0.5, goldSpec); agG.addColorStop(1, gold);
    ctx.fillStyle = agG;
    ctx.beginPath(); ctx.roundRect(-0.076 * u, -1.009 * u, 0.140 * u, 0.023 * u, 8); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = sash; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-0.066 * u, -0.997 * u); ctx.lineTo(0.054 * u, -0.997 * u); ctx.stroke();
    ctx.restore();

    // Near Arm Gripping Carved Wooden Blind Walking Cane!
    const caneGripX = 0.056 * u, caneGripY = -0.575 * u + bob;
    ctx.strokeStyle = "#3d2210"; ctx.lineWidth = 0.016 * u; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(caneGripX - 0.004 * u, caneGripY - 0.032 * u); ctx.lineTo(caneGripX + 0.072 * u, -0.004 * u); ctx.stroke();
    ctx.strokeStyle = "#d9aa68"; ctx.lineWidth = 0.006 * u;
    ctx.beginPath(); ctx.moveTo(caneGripX - 0.002 * u, caneGripY - 0.030 * u); ctx.lineTo(caneGripX + 0.074 * u, -0.006 * u); ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 0.013 * u;
    ctx.beginPath(); ctx.arc(caneGripX - 0.020 * u, caneGripY - 0.030 * u, 0.017 * u, -Math.PI * 0.95, 0.15); ctx.stroke();

    const nearIK = solveIK(-0.118 * u, -0.786 * u + bob, caneGripX, caneGripY, 0.140 * u, 0.134 * u, 1);
    drawLimb(ctx, -0.118 * u, -0.786 * u + bob, nearIK.ex, nearIK.ey, 0.041 * u, 0.033 * u, robeHi, robeDark, rim);
    drawLimb(ctx, nearIK.ex, nearIK.ey, nearIK.hx, nearIK.hy, 0.033 * u, 0.025 * u, robeHi, robeDark, rim);
    ctx.fillStyle = gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.fillRect(nearIK.hx - 0.014 * u, nearIK.hy - 0.012 * u, 0.012 * u, 0.024 * u); ctx.strokeRect(nearIK.hx - 0.014 * u, nearIK.hy - 0.012 * u, 0.012 * u, 0.024 * u);
    drawHand(ctx, nearIK.hx, nearIK.hy, 0.023 * u, skin, skinShade, "fist");

    // GEB WATER CLAW STAND (Crystalline Translucent High-Pressure Aquatic Claw with Internal Caustics!)
    if (gebW > 0.08) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * (0.92 * gebW);
      const wWave = Math.sin(o.t * 4.2) * 0.016 * u;
      ctx.strokeStyle = "#9cf8ff"; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.ellipse(0.19 * u, 0.003 * u, 0.11 * u, 0.016 * u, 0, 0, Math.PI * 2); ctx.stroke();
      const gebG = ctx.createLinearGradient(0.14 * u, -0.56 * u, 0.32 * u, 0);
      gebG.addColorStop(0, "#ffffff"); gebG.addColorStop(0.28, "#7ef2ff"); gebG.addColorStop(0.65, "#15a8e0"); gebG.addColorStop(1, "#074b7d");
      ctx.fillStyle = gebG;
      ctx.beginPath();
      ctx.moveTo(0.125 * u, 0.002 * u);
      ctx.bezierCurveTo(0.16 * u, -0.18 * u, 0.27 * u, -0.25 * u, 0.20 * u + wWave, -0.45 * u);
      ctx.lineTo(0.15 * u + wWave, -0.54 * u); ctx.lineTo(0.21 * u + wWave, -0.47 * u);
      ctx.lineTo(0.26 * u + wWave, -0.58 * u); ctx.lineTo(0.25 * u + wWave, -0.47 * u);
      ctx.lineTo(0.34 * u + wWave, -0.53 * u); ctx.lineTo(0.27 * u + wWave, -0.43 * u);
      ctx.lineTo(0.36 * u + wWave, -0.44 * u); ctx.lineTo(0.28 * u + wWave, -0.36 * u);
      ctx.bezierCurveTo(0.33 * u, -0.20 * u, 0.26 * u, -0.06 * u, 0.25 * u, 0.002 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#08446b"; ctx.lineWidth = 2.0; ctx.stroke();
      // Internal translucent water-ribbon caustics & white liquid glare
      ctx.strokeStyle = "rgba(255, 255, 255, 0.90)"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0.175 * u, -0.07 * u); ctx.bezierCurveTo(0.22 * u, -0.20 * u, 0.25 * u, -0.32 * u, 0.24 * u + wWave, -0.45 * u);
      ctx.stroke();
      ctx.strokeStyle = "rgba(180, 252, 255, 0.72)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0.215 * u, -0.09 * u); ctx.quadraticCurveTo(0.27 * u, -0.24 * u, 0.26 * u + wWave, -0.38 * u);
      ctx.stroke();
      for (const [dx, dy, dr] of [[0.29, -0.60, 0.011], [0.37, -0.49, 0.009], [0.14, -0.38, 0.010], [0.33, -0.30, 0.007], [0.19, -0.56, 0.007]]) {
        ctx.fillStyle = "#e0feff"; ctx.strokeStyle = "#0f7ab0"; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(dx * u + wWave, dy * u, dr * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* =========================================================================
   * 3. PET SHOP (宠物店游隼 — Stand: HORUS / 荷鲁斯神)
   *    Crafted with Magician's Red-level avian sculpture, layered covert & primary feathers,
   *    faceted diamond ice spears & ornate frosted Cairo mansion gate pillar!
   * ========================================================================= */
  function drawPetShopP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, icicleWeight: 1.0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 540 * o.scale;
    const flap = Math.sin(o.t * 3.2) * 0.020 * u;
    const iceW = clamp(o.icicleWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    // Sub-zero Arctic Mist Aura Halo behind Horus & Pet Shop
    if (iceW > 0.05) {
      const aura = ctx.createRadialGradient(0, -0.66 * u, 0.06 * u, 0, -0.66 * u, 0.46 * u);
      aura.addColorStop(0, "rgba(180, 248, 255, 0.44)");
      aura.addColorStop(0.55, "rgba(48, 178, 240, 0.20)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -0.66 * u, 0.46 * u, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "rgba(12, 10, 18, 0.48)";
    ctx.beginPath(); ctx.ellipse(0, 0.008 * u, 0.205 * u, 0.028 * u, 0, 0, Math.PI * 2); ctx.fill();

    // 1. HORUS FACETED GIANT ICICLE SPEARS + FLOATING FROST SHARDS!
    if (iceW > 0.08) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * (0.94 * iceW);
      const specs = [
        { x: -0.23, y: -0.82, len: 0.30, w: 0.044, ang: -0.40 },
        { x: 0.25, y: -0.84, len: 0.32, w: 0.048, ang: 0.34 },
        { x: -0.14, y: -0.96, len: 0.24, w: 0.036, ang: -0.14 },
        { x: 0.16, y: -0.58, len: 0.22, w: 0.032, ang: 0.56 },
      ];
      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        const hover = Math.sin(o.t * 3.4 + i * 1.4) * 0.013 * u;
        ctx.save();
        ctx.translate(s.x * u, s.y * u + hover);
        ctx.rotate(s.ang);
        // Multi-facet diamond icicle geometry (Light left facet + Deep cyan right facet)
        const igL = ctx.createLinearGradient(-s.w * u, -s.len * 0.4 * u, 0, s.len * 0.6 * u);
        igL.addColorStop(0, "#ffffff"); igL.addColorStop(0.5, "#b8f4ff"); igL.addColorStop(1, "#4ec4f0");
        ctx.fillStyle = igL;
        ctx.beginPath();
        ctx.moveTo(0, -s.len * 0.44 * u); ctx.lineTo(-s.w * u, -0.02 * u); ctx.lineTo(0, s.len * 0.66 * u); ctx.closePath(); ctx.fill();
        const igR = ctx.createLinearGradient(0, -s.len * 0.4 * u, s.w * u, s.len * 0.6 * u);
        igR.addColorStop(0, "#7ae2ff"); igR.addColorStop(0.55, "#228ad4"); igR.addColorStop(1, "#0d4a82");
        ctx.fillStyle = igR;
        ctx.beginPath();
        ctx.moveTo(0, -s.len * 0.44 * u); ctx.lineTo(s.w * u, -0.02 * u); ctx.lineTo(0, s.len * 0.66 * u); ctx.closePath(); ctx.fill();
        // Outer crystal stroke + crisp specular spine
        ctx.strokeStyle = "#0a3659"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -s.len * 0.44 * u); ctx.lineTo(s.w * u, -0.02 * u); ctx.lineTo(0, s.len * 0.66 * u); ctx.lineTo(-s.w * u, -0.02 * u); ctx.closePath(); ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(0, -s.len * 0.38 * u); ctx.lineTo(0, s.len * 0.56 * u); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. Sculpted Cairo Mansion Sandstone Gate Pillar with Egyptian Cornice, Relief & Hanging Icicles!
    const stoneG = ctx.createLinearGradient(-0.14 * u, -0.35 * u, 0.14 * u, 0);
    stoneG.addColorStop(0, "#69553e"); stoneG.addColorStop(0.35, "#a88d68"); stoneG.addColorStop(0.75, "#d6bc92"); stoneG.addColorStop(1, "#efe0be");
    ctx.fillStyle = stoneG;
    ctx.beginPath();
    ctx.moveTo(-0.118 * u, 0); ctx.lineTo(-0.105 * u, -0.305 * u);
    ctx.lineTo(-0.140 * u, -0.312 * u); ctx.lineTo(-0.140 * u, -0.356 * u);
    ctx.lineTo(0.140 * u, -0.356 * u); ctx.lineTo(0.140 * u, -0.312 * u);
    ctx.lineTo(0.105 * u, -0.305 * u); ctx.lineTo(0.118 * u, 0);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // Carved cornice moldings, recessed stone panel & weathered cracks
    ctx.strokeStyle = "#4d3a27"; ctx.lineWidth = 1.6;
    ctx.strokeRect(-0.082 * u, -0.280 * u, 0.164 * u, 0.252 * u);
    ctx.beginPath();
    ctx.moveTo(-0.106 * u, -0.305 * u); ctx.lineTo(0.106 * u, -0.305 * u);
    ctx.moveTo(-0.045 * u, -0.24 * u); ctx.lineTo(-0.010 * u, -0.17 * u); ctx.lineTo(-0.032 * u, -0.10 * u);
    ctx.moveTo(0.052 * u, -0.21 * u); ctx.lineTo(0.030 * u, -0.12 * u);
    ctx.stroke();
    // Frost cap & hanging razor icicles dripping from stone edge!
    ctx.fillStyle = "rgba(196, 248, 255, 0.86)"; ctx.strokeStyle = "#3494c7"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-0.140 * u, -0.356 * u); ctx.lineTo(0.140 * u, -0.356 * u);
    ctx.lineTo(0.130 * u, -0.320 * u); ctx.lineTo(0.095 * u, -0.280 * u); ctx.lineTo(0.078 * u, -0.326 * u);
    ctx.lineTo(0.024 * u, -0.320 * u); ctx.lineTo(0.008 * u, -0.268 * u); ctx.lineTo(-0.012 * u, -0.324 * u);
    ctx.lineTo(-0.072 * u, -0.320 * u); ctx.lineTo(-0.098 * u, -0.275 * u); ctx.lineTo(-0.128 * u, -0.324 * u);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 3. Layered Barred Falcon Tail Fan sweeping behind stone pillar
    ctx.fillStyle = "#363144"; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-0.062 * u, -0.44 * u); ctx.lineTo(-0.180 * u, -0.20 * u);
    ctx.lineTo(-0.132 * u, -0.17 * u); ctx.lineTo(-0.088 * u, -0.21 * u);
    ctx.lineTo(-0.050 * u, -0.19 * u); ctx.lineTo(-0.005 * u, -0.44 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#8a829c"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-0.140 * u, -0.25 * u); ctx.lineTo(-0.060 * u, -0.25 * u);
    ctx.moveTo(-0.115 * u, -0.31 * u); ctx.lineTo(-0.042 * u, -0.31 * u); ctx.stroke();

    // 4. Majestic Multi-Layer Peregrine Spread Wings (Coverts + 6 Fanned Primary Flight Feathers!)
    const wDeep = "#1e1c2b", wDark = "#332f45", wMid = "#5b5573", wHi = "#9b96b5", wTip = "#ece8f5";
    // Far Right Wing
    const rwG = ctx.createLinearGradient(0.04 * u, -0.68 * u, 0.36 * u, -0.86 * u);
    rwG.addColorStop(0, wDeep); rwG.addColorStop(0.65, wDark); rwG.addColorStop(1, wMid);
    ctx.fillStyle = rwG;
    ctx.beginPath();
    ctx.moveTo(0.04 * u, -0.68 * u);
    ctx.bezierCurveTo(0.15 * u, -0.92 * u + flap, 0.27 * u, -0.96 * u + flap, 0.37 * u, -0.83 * u + flap);
    ctx.lineTo(0.26 * u, -0.75 * u + flap * 0.8); ctx.lineTo(0.36 * u, -0.71 * u + flap * 0.7);
    ctx.lineTo(0.25 * u, -0.65 * u + flap * 0.5); ctx.lineTo(0.33 * u, -0.60 * u + flap * 0.4);
    ctx.lineTo(0.22 * u, -0.56 * u); ctx.lineTo(0.27 * u, -0.50 * u);
    ctx.lineTo(0.07 * u, -0.49 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();

    // Near Left Wing (Rich 4-stop Raptor Plumage Gradient + Individual Feather Shafts + Covert Tier!)
    const lwG = ctx.createLinearGradient(-0.39 * u, -0.92 * u, 0.02 * u, -0.48 * u);
    lwG.addColorStop(0, wTip); lwG.addColorStop(0.18, wHi); lwG.addColorStop(0.55, wMid); lwG.addColorStop(1, wDeep);
    ctx.fillStyle = lwG;
    ctx.beginPath();
    ctx.moveTo(-0.04 * u, -0.70 * u);
    ctx.bezierCurveTo(-0.16 * u, -0.96 * u - flap, -0.29 * u, -0.98 * u - flap, -0.40 * u, -0.83 * u - flap);
    ctx.lineTo(-0.28 * u, -0.75 * u - flap * 0.8); ctx.lineTo(-0.38 * u, -0.70 * u - flap * 0.7);
    ctx.lineTo(-0.26 * u, -0.64 * u - flap * 0.5); ctx.lineTo(-0.35 * u, -0.58 * u - flap * 0.4);
    ctx.lineTo(-0.23 * u, -0.54 * u); ctx.lineTo(-0.29 * u, -0.48 * u);
    ctx.lineTo(-0.09 * u, -0.47 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // Upper Wing Covert Plumage Layer (Adds huge 3D bird anatomy depth!)
    ctx.fillStyle = wDark; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-0.05 * u, -0.70 * u);
    ctx.bezierCurveTo(-0.15 * u, -0.88 * u - flap * 0.8, -0.24 * u, -0.86 * u - flap * 0.8, -0.27 * u, -0.74 * u - flap * 0.6);
    ctx.quadraticCurveTo(-0.20 * u, -0.66 * u - flap * 0.4, -0.07 * u, -0.60 * u);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Silver-white primary feather quills & dark rib shadows
    ctx.strokeStyle = "rgba(235, 240, 255, 0.55)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-0.12 * u, -0.70 * u); ctx.lineTo(-0.35 * u, -0.80 * u - flap * 0.9);
    ctx.moveTo(-0.12 * u, -0.64 * u); ctx.lineTo(-0.33 * u, -0.68 * u - flap * 0.65);
    ctx.moveTo(-0.10 * u, -0.58 * u); ctx.lineTo(-0.29 * u, -0.57 * u - flap * 0.35);
    ctx.stroke();

    // 5. Scaly Golden Raptor Legs & Black Razor Talons Gripping Stone Cornice!
    for (const tx of [-0.048, 0.044]) {
      // Feathered thigh "trouser" tufts
      ctx.fillStyle = "#ede6dc"; ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(tx * u, -0.425 * u, 0.028 * u, 0.026 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden scaly tarsus & 3 gripping toes + black hooks
      ctx.fillStyle = "#f2be38";
      ctx.beginPath(); ctx.roundRect((tx - 0.013) * u, -0.415 * u, 0.026 * u, 0.064 * u, 5); ctx.fill(); ctx.stroke();
      for (let c = -1; c <= 1; c++) {
        ctx.fillStyle = "#f2be38";
        ctx.beginPath();
        ctx.moveTo((tx + c * 0.011) * u, -0.358 * u);
        ctx.quadraticCurveTo((tx + c * 0.022) * u, -0.342 * u, (tx + c * 0.025) * u, -0.326 * u);
        ctx.lineTo((tx + c * 0.014) * u, -0.338 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Obsidian curved talon tip
        ctx.fillStyle = "#181622";
        ctx.beginPath(); ctx.moveTo((tx + c * 0.025) * u, -0.328 * u); ctx.lineTo((tx + c * 0.030) * u, -0.308 * u); ctx.lineTo((tx + c * 0.018) * u, -0.324 * u); ctx.closePath(); ctx.fill();
      }
    }

    // 6. Sleek Tapered Raptor Breast with Detailed Barred Peregrine Spots & Shading
    const bodyG = ctx.createLinearGradient(-0.10 * u, -0.72 * u, 0.11 * u, -0.40 * u);
    bodyG.addColorStop(0, "#b8aca2"); bodyG.addColorStop(0.38, "#efeae2"); bodyG.addColorStop(0.80, "#ffffff"); bodyG.addColorStop(1, "#e6f6ff");
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-0.076 * u, -0.69 * u);
    ctx.bezierCurveTo(-0.096 * u, -0.56 * u, -0.066 * u, -0.42 * u, 0.014 * u, -0.40 * u);
    ctx.bezierCurveTo(0.096 * u, -0.42 * u, 0.118 * u, -0.57 * u, 0.068 * u, -0.71 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // Peregrine dark teardrop chest bars
    ctx.fillStyle = "#3a3447";
    for (let r = 0; r < 4; r++) {
      const ry = (-0.61 + r * 0.044) * u;
      for (const sx of [-0.036, 0.008, 0.050]) {
        if (r === 3 && Math.abs(sx) > 0.04) continue;
        ctx.beginPath(); ctx.ellipse(sx * u, ry, 0.011 * u, 0.0045 * u, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 7. Richly Pleated Magenta-Crimson & Gold-Turquoise Egyptian Neck Cloth!
    const clothSway = Math.sin(o.t * 3.8) * 0.015 * u;
    const scG = ctx.createLinearGradient(-0.09 * u, -0.75 * u, 0.08 * u, -0.64 * u);
    scG.addColorStop(0, "#750d3a"); scG.addColorStop(0.5, "#cc1c66"); scG.addColorStop(1, "#ff4d94");
    ctx.fillStyle = scG;
    ctx.beginPath();
    ctx.moveTo(-0.076 * u, -0.742 * u); ctx.lineTo(0.068 * u, -0.742 * u);
    ctx.lineTo(0.090 * u, -0.658 * u); ctx.quadraticCurveTo(0.005 * u, -0.618 * u, -0.096 * u, -0.658 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    // Flowing rear ribbon tail with fold crease
    ctx.beginPath();
    ctx.moveTo(-0.070 * u, -0.72 * u); ctx.quadraticCurveTo(-0.16 * u, -0.70 * u + clothSway, -0.23 * u, -0.61 * u + clothSway);
    ctx.lineTo(-0.18 * u, -0.58 * u + clothSway); ctx.quadraticCurveTo(-0.12 * u, -0.66 * u, -0.06 * u, -0.67 * u);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#f7cf4c"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-0.086 * u, -0.676 * u); ctx.quadraticCurveTo(0, -0.642 * u, 0.082 * u, -0.676 * u); ctx.stroke();
    ctx.strokeStyle = "#52f0ff"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-0.082 * u, -0.692 * u); ctx.quadraticCurveTo(0, -0.660 * u, 0.076 * u, -0.692 * u); ctx.stroke();

    // 8. FIERCE SCULPTED PEREGRINE HEAD (Magician's Red Avian Precision!)
    ctx.save();
    ctx.translate(0.012 * u, -0.808 * u);
    // Swept rear nape feathers
    ctx.fillStyle = "#262333";
    ctx.beginPath();
    ctx.moveTo(-0.048 * u, -0.025 * u); ctx.lineTo(-0.095 * u, -0.036 * u); ctx.lineTo(-0.068 * u, -0.004 * u);
    ctx.lineTo(-0.092 * u, 0.018 * u); ctx.lineTo(-0.045 * u, 0.032 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // Sculpted White Cheek + Dark Slate Helmet Cap + Dramatic Black Malar Teardrop!
    ctx.fillStyle = "#f7f5f0";
    ctx.beginPath(); ctx.ellipse(0, 0, 0.066 * u, 0.060 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
    const hdG = ctx.createLinearGradient(-0.07 * u, -0.07 * u, 0.06 * u, 0.03 * u);
    hdG.addColorStop(0, "#181624"); hdG.addColorStop(0.55, "#343045"); hdG.addColorStop(1, "#4e4866");
    ctx.fillStyle = hdG;
    ctx.beginPath();
    ctx.moveTo(-0.066 * u, 0.012 * u);
    ctx.bezierCurveTo(-0.070 * u, -0.074 * u, 0.048 * u, -0.076 * u, 0.066 * u, -0.018 * u);
    ctx.lineTo(0.028 * u, -0.014 * u); ctx.lineTo(0.016 * u, 0.050 * u);
    ctx.lineTo(-0.008 * u, 0.014 * u); ctx.lineTo(-0.056 * u, 0.038 * u);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    // Yellow Cere + Razor-Hooked Metallic-Black Upper & Lower Falcon Beak!
    ctx.fillStyle = "#f5c638";
    ctx.beginPath(); ctx.ellipse(0.064 * u, -0.008 * u, 0.016 * u, 0.014 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const bkG = ctx.createLinearGradient(0.065 * u, -0.024 * u, 0.125 * u, 0.032 * u);
    bkG.addColorStop(0, "#687085"); bkG.addColorStop(0.45, "#232533"); bkG.addColorStop(1, "#0b0b12");
    ctx.fillStyle = bkG;
    ctx.beginPath();
    ctx.moveTo(0.068 * u, -0.024 * u); ctx.quadraticCurveTo(0.130 * u, -0.020 * u, 0.122 * u, 0.036 * u);
    ctx.quadraticCurveTo(0.098 * u, 0.008 * u, 0.062 * u, 0.010 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke();
    // Lower mandible
    ctx.fillStyle = "#36394a";
    ctx.beginPath(); ctx.moveTo(0.060 * u, 0.010 * u); ctx.lineTo(0.098 * u, 0.014 * u); ctx.quadraticCurveTo(0.078 * u, 0.028 * u, 0.052 * u, 0.022 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Piercing Demonic Crimson-Amber Predator Eye + Heavy Menacing Brow!
    ctx.fillStyle = "#ff2638";
    ctx.beginPath(); ctx.ellipse(0.024 * u, -0.014 * u, 0.020 * u, 0.011 * u, -0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe640";
    ctx.beginPath(); ctx.arc(0.026 * u, -0.014 * u, 0.0095 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#08060c";
    ctx.beginPath(); ctx.arc(0.027 * u, -0.014 * u, 0.0042 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0.022 * u, -0.018 * u, 0.0028 * u, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#100c18"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-0.006 * u, -0.028 * u); ctx.lineTo(0.050 * u, -0.015 * u); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /* =========================================================================
   * 4. TERENCE T. D'ARBY (泰伦斯·T·达比 — Stand: ATUM / 亚图姆神)
   * ========================================================================= */
  function drawDarbyYoungerP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, atumWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 542 * o.scale;
    const bob = Math.sin(o.t * 2.2 + 1.2) * 0.003 * u;
    const atumW = clamp(o.atumWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    // Subtle Mint-Emerald Atum Psychic Backlight
    if (atumW > 0.08) {
      const bgH = ctx.createRadialGradient(0.14 * u, -0.72 * u, 0.04 * u, 0.14 * u, -0.72 * u, 0.40 * u);
      bgH.addColorStop(0, "rgba(110, 255, 200, 0.28)");
      bgH.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bgH; ctx.beginPath(); ctx.arc(0.14 * u, -0.72 * u, 0.40 * u, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = "rgba(10, 8, 18, 0.46)";
    ctx.beginPath(); ctx.ellipse(0, 0.006 * u, 0.185 * u, 0.025 * u, 0, 0, Math.PI * 2); ctx.fill();

    const skin = "#f4d7c4", skinShade = "#caa490", skinDeep = "#8c6658";
    const hairSpec = "#5ee0aa", hairHi = "#2a7558", hairMid = "#164736", hairDark = "#0b261d";
    const coatSpec = "#7a4a94", coatHi = "#58306e", coatMid = "#371b4a", coatDark = "#1d0c29";
    const emHi = "#32ba84", emMid = "#1d855c", emDark = "#0f4d34";
    const goldSpec = "#fff6b0", gold = "#f2c646", mint = "#6effc8";

    // Back Tailcoat Split Coattails with Gold Lining
    ctx.fillStyle = coatDark;
    ctx.beginPath();
    ctx.moveTo(-0.090 * u, -0.50 * u); ctx.lineTo(0.084 * u, -0.50 * u);
    ctx.lineTo(0.122 * u, -0.21 * u); ctx.lineTo(0.022 * u, -0.25 * u);
    ctx.lineTo(0.0, -0.42 * u); ctx.lineTo(-0.024 * u, -0.25 * u);
    ctx.lineTo(-0.128 * u, -0.21 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-0.120 * u, -0.22 * u); ctx.lineTo(-0.026 * u, -0.26 * u);
    ctx.moveTo(0.114 * u, -0.22 * u); ctx.lineTo(0.024 * u, -0.26 * u); ctx.stroke();

    // Sleek Tailored Butler Trousers with Crisp Press Creases + Glossy Oxford Dress Shoes!
    drawLimb(ctx, 0.042 * u, -0.49 * u, 0.068 * u, -0.050 * u, 0.043 * u, 0.027 * u, coatMid, coatDark, null);
    drawLimb(ctx, -0.042 * u, -0.49 * u, -0.064 * u, -0.050 * u, 0.044 * u, 0.028 * u, coatHi, coatMid, "rgba(180, 255, 224, 0.48)");
    ctx.strokeStyle = coatSpec; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-0.044 * u, -0.45 * u); ctx.lineTo(-0.060 * u, -0.09 * u); ctx.stroke();
    for (const bx of [-0.082, 0.048]) {
      const shG = ctx.createLinearGradient(bx * u, -0.058 * u, (bx + 0.075) * u, 0);
      shG.addColorStop(0, "#120f1a"); shG.addColorStop(0.65, "#2b243d"); shG.addColorStop(1, "#4d4266");
      ctx.fillStyle = shG;
      ctx.beginPath(); ctx.roundRect(bx * u, -0.058 * u, 0.074 * u, 0.058 * u, 5); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo((bx + 0.036) * u, -0.042 * u); ctx.lineTo((bx + 0.062) * u, -0.032 * u); ctx.stroke();
    }

    // Far Arm (Poised elegantly with White Butler Glove & ATUM Diamond Soul-Reader Prism!)
    const farIK = solveIK(0.110 * u, -0.786 * u + bob, 0.218 * u, -0.790 * u + bob, 0.132 * u, 0.128 * u, 1);
    drawLimb(ctx, 0.110 * u, -0.786 * u + bob, farIK.ex, farIK.ey, 0.037 * u, 0.029 * u, coatMid, coatDark, null);
    drawLimb(ctx, farIK.ex, farIK.ey, farIK.hx, farIK.hy, 0.030 * u, 0.022 * u, coatHi, coatDark, "rgba(110, 255, 200, 0.60)");
    ctx.fillStyle = "#ffffff"; ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
    ctx.fillRect(farIK.hx - 0.018 * u, farIK.hy - 0.012 * u, 0.014 * u, 0.024 * u); ctx.strokeRect(farIK.hx - 0.018 * u, farIK.hy - 0.012 * u, 0.014 * u, 0.024 * u);
    drawHand(ctx, farIK.hx, farIK.hy, 0.022 * u, skin, skinShade, "point", "#ffffff");

    // ATUM Psychic Diamond Soul-Reader Emblem ("YES! / NO!")
    if (atumW > 0.1) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * (0.90 * atumW);
      const pulse = 1 + Math.sin(o.t * 4.5) * 0.06;
      ctx.translate(farIK.hx + 0.038 * u, farIK.hy - 0.016 * u);
      const ag = ctx.createRadialGradient(0, 0, 0.008 * u, 0, 0, 0.098 * u * pulse);
      ag.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      ag.addColorStop(0.45, "rgba(110, 255, 200, 0.72)");
      ag.addColorStop(1, "rgba(36, 156, 110, 0)");
      ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(0, 0, 0.098 * u * pulse, 0, Math.PI * 2); ctx.fill();
      // Rotating geometric Atum diamond frame
      ctx.strokeStyle = "#165c42"; ctx.fillStyle = "rgba(220, 255, 240, 0.85)"; ctx.lineWidth = 2.0;
      const dr = 0.056 * u * pulse;
      ctx.beginPath(); ctx.moveTo(0, -dr); ctx.lineTo(dr, 0); ctx.lineTo(0, dr); ctx.lineTo(-dr, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, dr * 0.72, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#0b2e20"; ctx.font = `900 ${Math.round(0.022 * u)}px sans-serif`; ctx.textAlign = "center";
      ctx.fillText("YES!", 0, 0.008 * u);
      ctx.restore();
    }

    // Torso: Couture Plum-Violet & Emerald Tailcoat + Peaked Gold Lapels + Lace Jabot + Gold Buttons!
    const ctG = ctx.createLinearGradient(-0.13 * u, -0.84 * u, 0.13 * u, -0.49 * u);
    ctG.addColorStop(0, coatDark); ctG.addColorStop(0.45, coatMid); ctG.addColorStop(0.85, coatHi); ctG.addColorStop(1, coatSpec);
    ctx.fillStyle = ctG;
    ctx.beginPath();
    ctx.moveTo(-0.044 * u, -0.848 * u + bob); ctx.lineTo(0.044 * u, -0.848 * u + bob);
    ctx.lineTo(0.136 * u, -0.796 * u + bob); ctx.lineTo(0.090 * u, -0.494 * u);
    ctx.lineTo(-0.092 * u, -0.494 * u); ctx.lineTo(-0.136 * u, -0.796 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    // Emerald Satin Waistcoat with Double-Breasted Gold Buttons
    const emG = ctx.createLinearGradient(-0.045 * u, -0.84 * u, 0.045 * u, -0.50 * u);
    emG.addColorStop(0, emDark); emG.addColorStop(0.5, emMid); emG.addColorStop(1, emHi);
    ctx.fillStyle = emG;
    ctx.beginPath();
    ctx.moveTo(-0.038 * u, -0.840 * u + bob); ctx.lineTo(0.038 * u, -0.840 * u + bob);
    ctx.lineTo(0.048 * u, -0.505 * u); ctx.lineTo(-0.048 * u, -0.505 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold;
    for (const by of [-0.66, -0.60, -0.54]) {
      ctx.beginPath(); ctx.arc(-0.022 * u, by * u + bob, 0.0055 * u, 0, Math.PI * 2); ctx.arc(0.022 * u, by * u + bob, 0.0055 * u, 0, Math.PI * 2); ctx.fill();
    }
    // Crisp White Ruffled Lace Jabot Cravat + Emerald-Gold Brooch
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-0.030 * u, -0.844 * u + bob); ctx.lineTo(0.030 * u, -0.844 * u + bob);
    ctx.lineTo(0.026 * u, -0.740 * u + bob); ctx.lineTo(0, -0.715 * u + bob); ctx.lineTo(-0.026 * u, -0.740 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#c2c9d6"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(-0.016 * u, -0.790 * u + bob); ctx.quadraticCurveTo(0, -0.772 * u + bob, 0.016 * u, -0.790 * u + bob);
    ctx.moveTo(-0.018 * u, -0.760 * u + bob); ctx.quadraticCurveTo(0, -0.742 * u + bob, 0.018 * u, -0.760 * u + bob); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(0, -0.806 * u + bob, 0.012 * u, 0.015 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#32ffaa"; ctx.beginPath(); ctx.arc(0, -0.806 * u + bob, 0.006 * u, 0, Math.PI * 2); ctx.fill();
    // Peaked Satin Tailcoat Lapels with Bold Gold Piping!
    ctx.strokeStyle = gold; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-0.044 * u, -0.846 * u + bob); ctx.lineTo(-0.078 * u, -0.720 * u + bob); ctx.lineTo(-0.044 * u, -0.505 * u);
    ctx.moveTo(0.044 * u, -0.846 * u + bob); ctx.lineTo(0.078 * u, -0.720 * u + bob); ctx.lineTo(0.044 * u, -0.505 * u);
    ctx.stroke();

    // Head + Sculpted Layered Dark-Emerald Araki Pompadour!
    ctx.save(); ctx.translate(0, bob);
    drawAnimeHead(ctx, u, {
      skin, skinShade, skinDeep,
      eyeColor: "#1ca86e", browColor: "#123b2b",
      jawStyle: "noble", eyeTilt: 0.14, eyeScale: 1.0, browThick: 0.0052,
      mouthStyle: "smirk", blink: autoBlink(o.t, 2.2), voLevel: o.voLevel, lipColor: "rgba(186, 118, 126, 0.45)",
    });
    const pomG = ctx.createLinearGradient(-0.08 * u, -1.10 * u, 0.11 * u, -0.94 * u);
    pomG.addColorStop(0, hairDark); pomG.addColorStop(0.45, hairMid); pomG.addColorStop(0.85, hairHi); pomG.addColorStop(1, "#399c74");
    ctx.fillStyle = pomG;
    ctx.beginPath();
    ctx.moveTo(-0.056 * u, -0.916 * u); ctx.lineTo(-0.080 * u, -0.994 * u);
    ctx.quadraticCurveTo(-0.076 * u, -1.074 * u, -0.022 * u, -1.090 * u);
    ctx.bezierCurveTo(0.034 * u, -1.106 * u, 0.100 * u, -1.094 * u, 0.108 * u, -1.032 * u);
    ctx.quadraticCurveTo(0.094 * u, -0.986 * u, 0.048 * u, -0.984 * u);
    ctx.lineTo(0.018 * u, -1.006 * u); ctx.lineTo(-0.024 * u, -0.986 * u);
    ctx.lineTo(-0.042 * u, -0.934 * u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
    // Sculpted Araki hair ridge ink strokes + double specular gloss wave
    ctx.strokeStyle = hairDark; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-0.056 * u, -1.018 * u); ctx.quadraticCurveTo(0.015 * u, -1.038 * u, 0.078 * u, -1.008 * u); ctx.stroke();
    ctx.strokeStyle = hairSpec; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.036 * u, -1.060 * u); ctx.quadraticCurveTo(0.030 * u, -1.080 * u, 0.084 * u, -1.044 * u);
    ctx.moveTo(-0.022 * u, -1.030 * u); ctx.quadraticCurveTo(0.032 * u, -1.048 * u, 0.076 * u, -1.020 * u);
    ctx.stroke();
    ctx.restore();

    // Near Arm Holding Detailed Retro F-MEGA Game Controller!
    const ctrlX = 0.028 * u, ctrlY = -0.618 * u + bob;
    const nearIK = solveIK(-0.116 * u, -0.786 * u + bob, ctrlX - 0.048 * u, ctrlY, 0.136 * u, 0.130 * u, 1);
    drawLimb(ctx, -0.116 * u, -0.786 * u + bob, nearIK.ex, nearIK.ey, 0.038 * u, 0.030 * u, coatHi, coatDark, "rgba(170, 255, 220, 0.5)");
    drawLimb(ctx, nearIK.ex, nearIK.ey, nearIK.hx, nearIK.hy, 0.030 * u, 0.023 * u, coatHi, coatDark, "rgba(170, 255, 220, 0.5)");

    // F-MEGA Famicom-Style Gold-and-Crimson Controller
    ctx.save();
    ctx.translate(ctrlX, ctrlY);
    ctx.rotate(-0.10);
    ctx.strokeStyle = "#1c1824"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -0.024 * u); ctx.bezierCurveTo(0.02 * u, -0.082 * u, 0.08 * u, -0.042 * u, 0.098 * u, 0.062 * u); ctx.stroke();
    ctx.fillStyle = "#f5efe2"; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.roundRect(-0.060 * u, -0.026 * u, 0.120 * u, 0.052 * u, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9e1932";
    ctx.beginPath(); ctx.roundRect(-0.052 * u, -0.019 * u, 0.104 * u, 0.038 * u, 4); ctx.fill();
    ctx.fillStyle = gold; ctx.fillRect(-0.048 * u, -0.016 * u, 0.096 * u, 0.012 * u);
    ctx.fillStyle = "#16141e";
    ctx.fillRect(-0.039 * u, -0.002 * u, 0.019 * u, 0.006 * u);
    ctx.fillRect(-0.033 * u, -0.008 * u, 0.006 * u, 0.019 * u);
    ctx.fillRect(-0.012 * u, 0.008 * u, 0.010 * u, 0.004 * u); ctx.fillRect(0.002 * u, 0.008 * u, 0.010 * u, 0.004 * u);
    ctx.fillStyle = "#ff2e44";
    ctx.beginPath(); ctx.arc(0.023 * u, 0.004 * u, 0.007 * u, 0, Math.PI * 2); ctx.arc(0.040 * u, 0.001 * u, 0.007 * u, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawHand(ctx, nearIK.hx, nearIK.hy, 0.021 * u, skin, skinShade, "fist", "#ffffff");

    ctx.restore();
  }

  /* =========================================================================
   * 5. ENYABA / ENYA THE HAG (恩雅婆婆 — Stand: JUSTICE / 正义)
   * ========================================================================= */
  function drawEnyabaP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, fogWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 498 * o.scale;
    const bob = Math.sin(o.t * 2.8 + 0.3) * 0.004 * u;
    const fogW = clamp(o.fogWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    ctx.fillStyle = "rgba(12, 8, 22, 0.50)";
    ctx.beginPath(); ctx.ellipse(0, 0.006 * u, 0.205 * u, 0.026 * u, 0, 0, Math.PI * 2); ctx.fill();

    // 1. JUSTICE GOTHIC SKULL-CROWNED TOXIC MIST STAND (Swirling Multi-Layer Fog + Detailed Skull + Skeletal Hand!)
    if (fogW > 0.08) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * (0.86 * fogW);
      const drift = Math.sin(o.t * 2.2) * 0.016 * u;
      for (const [fx, fy, fr, fc] of [
        [-0.15, -0.78, 0.16, "rgba(78, 38, 122, 0.85)"],
        [0.14, -0.82, 0.16, "rgba(32, 98, 78, 0.80)"],
        [-0.04, -0.96, 0.19, "rgba(56, 26, 94, 0.85)"],
        [0.08, -0.62, 0.17, "rgba(40, 82, 74, 0.72)"],
      ]) {
        const fg = ctx.createRadialGradient(fx * u + drift, fy * u, 0.01 * u, fx * u + drift, fy * u, fr * u);
        fg.addColorStop(0, fc); fg.addColorStop(1, "rgba(24, 12, 40, 0)");
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(fx * u + drift, fy * u, fr * u, 0, Math.PI * 2); ctx.fill();
      }
      // Sculpted Gothic Araki Justice Crowned Fog-Skull
      ctx.save();
      ctx.translate(-0.098 * u + drift, -0.945 * u);
      const skG = ctx.createRadialGradient(-0.01 * u, -0.02 * u, 0.01 * u, 0, 0, 0.085 * u);
      skG.addColorStop(0, "#e2fff0"); skG.addColorStop(0.6, "#96d6b8"); skG.addColorStop(1, "#386b5c");
      ctx.fillStyle = skG;
      ctx.beginPath();
      ctx.moveTo(-0.068 * u, -0.022 * u);
      ctx.bezierCurveTo(-0.078 * u, -0.090 * u, 0.078 * u, -0.090 * u, 0.068 * u, -0.022 * u);
      ctx.lineTo(0.056 * u, 0.024 * u); ctx.lineTo(0.036 * u, 0.042 * u); ctx.lineTo(0.032 * u, 0.078 * u);
      ctx.lineTo(-0.032 * u, 0.078 * u); ctx.lineTo(-0.036 * u, 0.042 * u); ctx.lineTo(-0.056 * u, 0.024 * u);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#162622"; ctx.lineWidth = 1.9; ctx.stroke();
      // Brow crack + Teeth grid
      ctx.strokeStyle = "#162622"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-0.016 * u, -0.050 * u); ctx.lineTo(-0.008 * u, -0.026 * u); ctx.lineTo(-0.018 * u, -0.018 * u); ctx.stroke();
      for (const tx of [-0.020, -0.007, 0.007, 0.020]) {
        ctx.beginPath(); ctx.moveTo(tx * u, 0.045 * u); ctx.lineTo(tx * u, 0.076 * u); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-0.032 * u, 0.060 * u); ctx.lineTo(0.032 * u, 0.060 * u); ctx.stroke();
      // Jeweled Antique-Gold Gothic Bone Crown
      const crG = ctx.createLinearGradient(-0.07 * u, -0.14 * u, 0.07 * u, -0.05 * u);
      crG.addColorStop(0, "#8f6f22"); crG.addColorStop(0.5, "#f5dc82"); crG.addColorStop(1, "#a68028");
      ctx.fillStyle = crG;
      ctx.beginPath();
      ctx.moveTo(-0.066 * u, -0.056 * u); ctx.lineTo(-0.080 * u, -0.126 * u); ctx.lineTo(-0.032 * u, -0.076 * u);
      ctx.lineTo(0, -0.146 * u); ctx.lineTo(0.032 * u, -0.076 * u);
      ctx.lineTo(0.080 * u, -0.126 * u); ctx.lineTo(0.066 * u, -0.056 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#e62458"; ctx.beginPath(); ctx.arc(0, -0.078 * u, 0.008 * u, 0, Math.PI * 2); ctx.fill();
      // Deep Slanted Eye Sockets + Glowing Toxic Emerald Eyes!
      ctx.fillStyle = "#0e0818";
      ctx.beginPath(); ctx.moveTo(-0.048 * u, -0.018 * u); ctx.lineTo(-0.010 * u, -0.002 * u); ctx.lineTo(-0.022 * u, 0.020 * u); ctx.lineTo(-0.046 * u, 0.008 * u); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.048 * u, -0.018 * u); ctx.lineTo(0.010 * u, -0.002 * u); ctx.lineTo(0.022 * u, 0.020 * u); ctx.lineTo(0.046 * u, 0.008 * u); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0.012 * u); ctx.lineTo(0.009 * u, 0.032 * u); ctx.lineTo(-0.009 * u, 0.032 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#70ffb2";
      ctx.beginPath(); ctx.arc(-0.028 * u, 0.002 * u, 0.0055 * u, 0, Math.PI * 2); ctx.arc(0.028 * u, 0.002 * u, 0.0055 * u, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    const skin = "#e0d0c2", skinShade = "#b29c8e", skinDeep = "#735c52";
    const cloakSpec = "#854275", cloakHi = "#5e2b54", cloakMid = "#3b1838", cloakDark = "#1d0a1f";
    const shawlHi = "#8a4270", shawlDark = "#471c3c", gold = "#e8bc4e";

    // 2. Multi-Fold Tattered Witch Cloak with Araki Drapery Creases & Gold Embroidery!
    const robeG = ctx.createLinearGradient(-0.18 * u, -0.78 * u, 0.16 * u, 0);
    robeG.addColorStop(0, cloakDark); robeG.addColorStop(0.45, cloakMid); robeG.addColorStop(0.85, cloakHi); robeG.addColorStop(1, cloakSpec);
    ctx.fillStyle = robeG;
    ctx.beginPath();
    ctx.moveTo(-0.095 * u, -0.76 * u + bob);
    ctx.bezierCurveTo(-0.188 * u, -0.64 * u, -0.198 * u, -0.32 * u, -0.178 * u, -0.008 * u);
    ctx.lineTo(-0.09 * u, -0.034 * u); ctx.lineTo(-0.02 * u, -0.004 * u);
    ctx.lineTo(0.06 * u, -0.030 * u); ctx.lineTo(0.158 * u, -0.006 * u);
    ctx.bezierCurveTo(0.162 * u, -0.30 * u, 0.132 * u, -0.60 * u, 0.088 * u, -0.74 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // Deep gothic cloak folds + tarnished gold hem border
    ctx.strokeStyle = cloakDark; ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-0.110 * u, -0.60 * u); ctx.quadraticCurveTo(-0.135 * u, -0.32 * u, -0.125 * u, -0.04 * u);
    ctx.moveTo(-0.025 * u, -0.62 * u); ctx.quadraticCurveTo(-0.040 * u, -0.32 * u, -0.030 * u, -0.03 * u);
    ctx.moveTo(0.062 * u, -0.60 * u); ctx.quadraticCurveTo(0.082 * u, -0.30 * u, 0.090 * u, -0.03 * u);
    ctx.stroke();

    // Draped Plum Witch Shawl + Ornate Gold & Amethyst Chest Brooch!
    const shG = ctx.createLinearGradient(-0.13 * u, -0.80 * u, 0.12 * u, -0.62 * u);
    shG.addColorStop(0, shawlDark); shG.addColorStop(0.55, shawlHi); shG.addColorStop(1, cloakSpec);
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.moveTo(-0.134 * u, -0.72 * u + bob); ctx.quadraticCurveTo(0.02 * u, -0.57 * u + bob, 0.128 * u, -0.70 * u + bob);
    ctx.lineTo(0.095 * u, -0.79 * u + bob); ctx.lineTo(-0.100 * u, -0.80 * u + bob); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.strokeStyle = gold; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-0.126 * u, -0.715 * u + bob); ctx.quadraticCurveTo(0.02 * u, -0.585 * u + bob, 0.122 * u, -0.695 * u + bob); ctx.stroke();
    ctx.fillStyle = gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0.036 * u, -0.694 * u + bob, 0.020 * u, 0.026 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#9c28cc"; ctx.beginPath(); ctx.ellipse(0.036 * u, -0.694 * u + bob, 0.011 * u, 0.016 * u, 0, 0, Math.PI * 2); ctx.fill();

    // 3. Far Arm — RIGHT HAND #1 Raised Eerily!
    const farIK = solveIK(0.090 * u, -0.715 * u + bob, 0.212 * u, -0.672 * u + bob, 0.115 * u, 0.110 * u, 1);
    drawLimb(ctx, 0.090 * u, -0.715 * u + bob, farIK.ex, farIK.ey, 0.036 * u, 0.028 * u, cloakMid, cloakDark, null);
    drawLimb(ctx, farIK.ex, farIK.ey, farIK.hx, farIK.hy, 0.029 * u, 0.022 * u, cloakHi, cloakDark, null);
    drawHand(ctx, farIK.hx, farIK.hy, 0.024 * u, skin, skinShade, "open");

    // 4. Hunched Elder Head + Deep Araki Wrinkles + Wispy Grey Hair + Layered Witch Hood!
    ctx.save();
    ctx.translate(0.052 * u, 0.118 * u + bob);
    ctx.fillStyle = cloakDark;
    ctx.beginPath(); ctx.ellipse(-0.018 * u, -0.950 * u, 0.096 * u, 0.104 * u, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();

    drawAnimeHead(ctx, u, {
      skin, skinShade, skinDeep,
      eyeColor: "#f0a820", browColor: "#8a8694",
      jawStyle: "noble", eyeTilt: 0.22, eyeScale: 1.15, browThick: 0.0046,
      mouthStyle: "maniac", blink: autoBlink(o.t, 3.1), voLevel: o.voLevel,
      wrinkles: true, hookedNose: true, grinTeeth: true, hollowEyes: true, hatShadow: true,
    });

    // Multi-strand silver-grey crone hair spilling from hood
    ctx.fillStyle = "#d9d6e0";
    ctx.beginPath();
    ctx.moveTo(-0.072 * u, -0.960 * u); ctx.quadraticCurveTo(-0.048 * u, -1.032 * u, 0.042 * u, -1.005 * u);
    ctx.lineTo(0.025 * u, -0.980 * u); ctx.lineTo(-0.028 * u, -0.984 * u);
    ctx.lineTo(-0.056 * u, -0.892 * u); ctx.lineTo(-0.088 * u, -0.870 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = "#8a8696"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-0.044 * u, -0.986 * u); ctx.lineTo(-0.068 * u, -0.896 * u); ctx.stroke();

    const hdG = ctx.createLinearGradient(-0.12 * u, -1.06 * u, 0.07 * u, -0.88 * u);
    hdG.addColorStop(0, cloakDark); hdG.addColorStop(0.55, cloakHi); hdG.addColorStop(1, cloakSpec);
    ctx.fillStyle = hdG;
    ctx.beginPath();
    ctx.moveTo(-0.106 * u, -0.875 * u);
    ctx.bezierCurveTo(-0.124 * u, -1.030 * u, 0.016 * u, -1.080 * u, 0.080 * u, -1.002 * u);
    ctx.quadraticCurveTo(0.010 * u, -1.024 * u, -0.058 * u, -0.976 * u);
    ctx.quadraticCurveTo(-0.088 * u, -0.925 * u, -0.078 * u, -0.855 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.restore();

    // 5. Near Arm — SECOND RIGHT HAND Clutching Bevelled Silver Dressmaker's Shears!
    const scisX = 0.085 * u, scisY = -0.560 * u + bob;
    const nearIK = solveIK(-0.092 * u, -0.710 * u + bob, scisX, scisY, 0.125 * u, 0.120 * u, 1);
    drawLimb(ctx, -0.092 * u, -0.710 * u + bob, nearIK.ex, nearIK.ey, 0.037 * u, 0.029 * u, cloakHi, cloakDark, "rgba(182, 238, 210, 0.45)");
    drawLimb(ctx, nearIK.ex, nearIK.ey, nearIK.hx, nearIK.hy, 0.029 * u, 0.022 * u, cloakHi, cloakDark, null);

    ctx.save();
    ctx.translate(scisX + 0.018 * u, scisY - 0.004 * u);
    ctx.rotate(-0.55);
    const blG = ctx.createLinearGradient(0, -0.03 * u, 0.15 * u, 0.03 * u);
    blG.addColorStop(0, "#9ca8be"); blG.addColorStop(0.55, "#edf4ff"); blG.addColorStop(1, "#ffffff");
    ctx.fillStyle = blG; ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-0.005 * u, 0); ctx.lineTo(0.152 * u, -0.038 * u); ctx.lineTo(0.018 * u, 0.010 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.005 * u, 0); ctx.lineTo(0.148 * u, 0.042 * u); ctx.lineTo(0.018 * u, -0.010 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(0.016 * u, 0, 0.0055 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#303645"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(-0.024 * u, -0.016 * u, 0.018 * u, 0.011 * u, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-0.024 * u, 0.016 * u, 0.018 * u, 0.011 * u, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    drawHand(ctx, nearIK.hx, nearIK.hy, 0.023 * u, skin, skinShade, "fist");

    ctx.restore();
  }

  /* =========================================================================
   * 6. OINGO & BOINGO (欧因哥＆波因哥 — Stands: KHNUM & THOTH / 库努姆神＆托托神)
   * ========================================================================= */
  function drawBoingoOingoP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, bookWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 532 * o.scale;
    const bob1 = Math.sin(o.t * 2.5) * 0.003 * u;
    const bob2 = Math.sin(o.t * 3.1 + 1.0) * 0.004 * u;

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    ctx.fillStyle = "rgba(12, 10, 20, 0.46)";
    ctx.beginPath(); ctx.ellipse(0.01 * u, 0.006 * u, 0.258 * u, 0.028 * u, 0, 0, Math.PI * 2); ctx.fill();

    /* ---------- BROTHER 1: OINGO (Left/Rear) ---------- */
    ctx.save();
    ctx.translate(-0.105 * u, 0);
    const ou = u * 0.94;
    const oSkin = "#eab894", oShade = "#bd8662", oDeep = "#825238";
    const oVestHi = "#4ec97d", oVest = "#2e9656", oVestDark = "#185430";
    const oShirtHi = "#ffe088", oShirt = "#ebb852", oShirtDark = "#ad7e24";
    const oPantsHi = "#3e526e", oPants = "#29384d", oPantsDark = "#141d2b";

    // Creased Trousers & Lace-Up Boots
    drawLimb(ctx, 0.038 * ou, -0.49 * ou, 0.068 * ou, -0.05 * ou, 0.043 * ou, 0.028 * ou, oPants, oPantsDark, null);
    drawLimb(ctx, -0.038 * ou, -0.49 * ou, -0.064 * ou, -0.05 * ou, 0.044 * ou, 0.029 * ou, oPantsHi, oPantsDark, "rgba(180,255,210,0.45)");
    for (const bx of [-0.082, 0.046]) {
      ctx.fillStyle = "#40281b"; ctx.beginPath(); ctx.roundRect(bx * ou, -0.060 * ou, 0.070 * ou, 0.060 * ou, 4); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#1a1418"; ctx.fillRect(bx * ou, -0.012 * ou, 0.070 * ou, 0.012 * ou);
    }

    // Far Arm Raised Proudly Above Boingo
    const oFar = solveIK(0.102 * ou, -0.785 * ou + bob1, 0.148 * ou, -0.925 * ou + bob1, 0.125 * ou, 0.120 * ou, 1);
    drawLimb(ctx, 0.102 * ou, -0.785 * ou + bob1, oFar.ex, oFar.ey, 0.037 * ou, 0.028 * ou, oShirt, oShirtDark, null);
    drawLimb(ctx, oFar.ex, oFar.ey, oFar.hx, oFar.hy, 0.029 * ou, 0.022 * ou, oShirtHi, oShirtDark, null);
    drawHand(ctx, oFar.hx, oFar.hy, 0.022 * ou, oSkin, oShade, "point");

    // Torso: Cel-Shaded Harlequin Diamond Green Vest + Belt + High Collar
    const ovG = ctx.createLinearGradient(-0.12 * ou, -0.84 * ou, 0.12 * ou, -0.49 * ou);
    ovG.addColorStop(0, oVestDark); ovG.addColorStop(0.5, oVest); ovG.addColorStop(1, oVestHi);
    ctx.fillStyle = ovG;
    ctx.beginPath();
    ctx.moveTo(-0.042 * ou, -0.844 * ou + bob1); ctx.lineTo(0.042 * ou, -0.844 * ou + bob1);
    ctx.lineTo(0.126 * ou, -0.796 * ou + bob1); ctx.lineTo(0.088 * ou, -0.492 * ou);
    ctx.lineTo(-0.090 * ou, -0.492 * ou); ctx.lineTo(-0.126 * ou, -0.796 * ou + bob1);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    // Crisp Harlequin Gold-Yellow Diamonds with Shadow Border
    ctx.fillStyle = "#f7e260";
    for (const [dx, dy] of [[-0.045, -0.74], [0.026, -0.74], [-0.010, -0.66], [-0.050, -0.58], [0.032, -0.58]]) {
      ctx.beginPath();
      ctx.moveTo(dx * ou, (dy - 0.036) * ou + bob1); ctx.lineTo((dx + 0.029) * ou, dy * ou + bob1);
      ctx.lineTo(dx * ou, (dy + 0.036) * ou + bob1); ctx.lineTo((dx - 0.029) * ou, dy * ou + bob1);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = oVestDark; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.fillStyle = "#222638"; ctx.fillRect(-0.050 * ou, -0.860 * ou + bob1, 0.100 * ou, 0.028 * ou);
    ctx.strokeStyle = INK; ctx.strokeRect(-0.050 * ou, -0.860 * ou + bob1, 0.100 * ou, 0.028 * ou);
    ctx.fillStyle = "#362018"; ctx.fillRect(-0.090 * ou, -0.520 * ou, 0.180 * ou, 0.028 * ou);
    ctx.strokeRect(-0.090 * ou, -0.520 * ou, 0.180 * ou, 0.028 * ou);
    ctx.fillStyle = "#f2c646"; ctx.fillRect(-0.016 * ou, -0.522 * ou, 0.032 * ou, 0.032 * ou); ctx.strokeRect(-0.016 * ou, -0.522 * ou, 0.032 * ou, 0.032 * ou);

    // Oingo Head + Sculpted Twin-Peak Hair with Specular Rim!
    ctx.save(); ctx.translate(0, bob1);
    drawAnimeHead(ctx, ou, {
      skin: oSkin, skinShade: oShade, skinDeep: oDeep,
      eyeColor: "#3a2824", browColor: "#1a1822",
      jawStyle: "noble", eyeTilt: 0.14, eyeScale: 1.04, browThick: 0.0064,
      mouthStyle: "maniac", blink: autoBlink(o.t, 1.7), voLevel: o.voLevel,
      grinTeeth: true, sweatDrop: true,
    });
    const ohG = ctx.createLinearGradient(-0.08 * ou, -1.10 * ou, 0.07 * ou, -0.96 * ou);
    ohG.addColorStop(0, "#10121a"); ohG.addColorStop(0.55, "#222638"); ohG.addColorStop(1, "#3b425e");
    ctx.fillStyle = ohG;
    ctx.beginPath();
    ctx.moveTo(-0.056 * ou, -0.924 * ou); ctx.lineTo(-0.088 * ou, -1.036 * ou);
    ctx.lineTo(-0.030 * ou, -1.104 * ou); ctx.lineTo(0.008 * ou, -1.044 * ou);
    ctx.lineTo(0.054 * ou, -1.108 * ou); ctx.lineTo(0.074 * ou, -0.992 * ou);
    ctx.lineTo(0.046 * ou, -0.986 * ou); ctx.lineTo(-0.038 * ou, -0.968 * ou); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.strokeStyle = "#6d78a0"; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-0.056 * ou, -1.040 * ou); ctx.lineTo(-0.030 * ou, -1.084 * ou);
    ctx.moveTo(0.022 * ou, -1.042 * ou); ctx.lineTo(0.048 * ou, -1.086 * ou); ctx.stroke();
    ctx.restore();

    const oNear = solveIK(-0.108 * ou, -0.785 * ou + bob1, -0.072 * ou, -0.530 * ou, 0.128 * ou, 0.124 * ou, 1);
    drawLimb(ctx, -0.108 * ou, -0.785 * ou + bob1, oNear.ex, oNear.ey, 0.037 * ou, 0.028 * ou, oShirtHi, oShirtDark, null);
    drawLimb(ctx, oNear.ex, oNear.ey, oNear.hx, oNear.hy, 0.029 * ou, 0.022 * ou, oShirtHi, oShirtDark, null);
    drawHand(ctx, oNear.hx, oNear.hy, 0.022 * ou, oSkin, oShade, "fist");
    ctx.restore();

    /* ---------- BROTHER 2: BOINGO (Right/Front + OPEN THOTH MANGA!) ---------- */
    ctx.save();
    ctx.translate(0.115 * u, 0);
    const bu = u * 0.68;
    const bSkin = "#f5d3b8", bShade = "#c99d7c", bDeep = "#8c6248";
    const bTopHi = "#ffaa42", bTop = "#eb8220", bTopDark = "#a84e0d", bStripe = "#352645";

    drawLimb(ctx, 0.038 * bu, -0.47 * bu, 0.058 * bu, -0.055 * bu, 0.038 * bu, 0.026 * bu, bSkin, bShade, null);
    drawLimb(ctx, -0.038 * bu, -0.47 * bu, -0.052 * bu, -0.055 * bu, 0.039 * bu, 0.027 * bu, bSkin, bShade, null);
    // White tube socks + Red-White Canvas Sneakers
    ctx.fillStyle = "#f2f4fa"; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.fillRect(-0.070 * bu, -0.135 * bu, 0.038 * bu, 0.075 * bu); ctx.strokeRect(-0.070 * bu, -0.135 * bu, 0.038 * bu, 0.075 * bu);
    ctx.fillRect(0.038 * bu, -0.135 * bu, 0.038 * bu, 0.075 * bu); ctx.strokeRect(0.038 * bu, -0.135 * bu, 0.038 * bu, 0.075 * bu);
    ctx.fillStyle = "#2b5d73";
    ctx.fillRect(-0.080 * bu, -0.495 * bu, 0.160 * bu, 0.138 * bu);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.strokeRect(-0.080 * bu, -0.495 * bu, 0.160 * bu, 0.138 * bu);
    for (const bx of [-0.074, 0.038]) {
      ctx.fillStyle = "#e84438"; ctx.beginPath(); ctx.roundRect(bx * bu, -0.068 * bu, 0.074 * bu, 0.068 * bu, 6); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(bx * bu, -0.020 * bu, 0.074 * bu, 0.020 * bu);
    }

    // Striped Hooded Tunic with Hood Collar & Shading
    const btG = ctx.createLinearGradient(-0.11 * bu, -0.84 * bu, 0.11 * bu, -0.48 * bu);
    btG.addColorStop(0, bTopDark); btG.addColorStop(0.5, bTop); btG.addColorStop(1, bTopHi);
    ctx.fillStyle = btG;
    ctx.beginPath();
    ctx.moveTo(-0.044 * bu, -0.840 * bu + bob2); ctx.lineTo(0.044 * bu, -0.840 * bu + bob2);
    ctx.lineTo(0.120 * bu, -0.785 * bu + bob2); ctx.lineTo(0.098 * bu, -0.485 * bu);
    ctx.lineTo(-0.100 * bu, -0.485 * bu); ctx.lineTo(-0.120 * bu, -0.785 * bu + bob2); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.fillStyle = bStripe;
    for (const sy of [-0.73, -0.63, -0.54]) ctx.fillRect(-0.098 * bu, sy * bu + bob2, 0.196 * bu, 0.028 * bu);
    // Hoodie Collar Rim
    ctx.fillStyle = bTopHi; ctx.beginPath(); ctx.ellipse(0, -0.828 * bu + bob2, 0.056 * bu, 0.020 * bu, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Boingo Head + Wild Layered Spiky Mushroom Hair!
    ctx.save(); ctx.translate(0, bob2);
    drawAnimeHead(ctx, bu, {
      skin: bSkin, skinShade: bShade, skinDeep: bDeep,
      eyeColor: "#241d2e", browColor: "#14121c",
      jawStyle: "kid", eyeTilt: -0.10, eyeScale: 1.24, browThick: 0.0052,
      mouthStyle: "nervous", blink: autoBlink(o.t, 4.1), voLevel: o.voLevel * 0.5,
      sweatDrop: true, hatShadow: true,
    });
    const bhG = ctx.createLinearGradient(-0.12 * bu, -1.12 * bu, 0.11 * bu, -0.95 * bu);
    bhG.addColorStop(0, "#0f0f18"); bhG.addColorStop(0.55, "#212133"); bhG.addColorStop(1, "#383852");
    ctx.fillStyle = bhG;
    ctx.beginPath();
    ctx.moveTo(-0.088 * bu, -0.920 * bu); ctx.lineTo(-0.126 * bu, -0.965 * bu); ctx.lineTo(-0.098 * bu, -1.015 * bu);
    ctx.lineTo(-0.116 * bu, -1.072 * bu); ctx.lineTo(-0.045 * bu, -1.085 * bu); ctx.lineTo(-0.010 * bu, -1.128 * bu);
    ctx.lineTo(0.042 * bu, -1.088 * bu); ctx.lineTo(0.100 * bu, -1.096 * bu); ctx.lineTo(0.088 * bu, -1.028 * bu);
    ctx.lineTo(0.114 * bu, -0.985 * bu); ctx.lineTo(0.068 * bu, -0.965 * bu); ctx.lineTo(0.042 * bu, -0.976 * bu);
    ctx.lineTo(0.008 * bu, -0.955 * bu); ctx.lineTo(-0.042 * bu, -0.966 * bu); ctx.lineTo(-0.068 * bu, -0.918 * bu);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    ctx.strokeStyle = "#62668a"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-0.050 * bu, -1.048 * bu); ctx.quadraticCurveTo(0.005 * bu, -1.076 * bu, 0.056 * bu, -1.044 * bu); ctx.stroke();
    ctx.restore();

    // Kid Arms Clutching Crisp OPEN THOTH PROPHECY MANGA BOOK!
    const bkX = 0.048 * bu, bkY = -0.635 * bu + bob2;
    const bNear = solveIK(-0.104 * bu, -0.775 * bu + bob2, bkX - 0.078 * bu, bkY + 0.014 * bu, 0.120 * bu, 0.115 * bu, 1);
    drawLimb(ctx, -0.104 * bu, -0.775 * bu + bob2, bNear.ex, bNear.ey, 0.036 * bu, 0.028 * bu, bTopHi, bTopDark, null);
    drawLimb(ctx, bNear.ex, bNear.ey, bNear.hx, bNear.hy, 0.028 * bu, 0.022 * bu, bSkin, bShade, null);

    ctx.save();
    ctx.translate(bkX, bkY);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#1a1f2e";
    ctx.fillRect(-0.100 * bu, -0.082 * bu, 0.200 * bu, 0.164 * bu);
    ctx.fillStyle = "#fdf9ed"; ctx.strokeStyle = INK; ctx.lineWidth = 2.0;
    ctx.fillRect(-0.092 * bu, -0.074 * bu, 0.090 * bu, 0.148 * bu); ctx.strokeRect(-0.092 * bu, -0.074 * bu, 0.090 * bu, 0.148 * bu);
    ctx.fillRect(0.002 * bu, -0.074 * bu, 0.090 * bu, 0.148 * bu); ctx.strokeRect(0.002 * bu, -0.074 * bu, 0.090 * bu, 0.148 * bu);
    // Authentic Oingo-Boingo-Style Manga Panels on Open Thoth Pages!
    ctx.strokeStyle = "#14121c"; ctx.lineWidth = 1.6;
    ctx.strokeRect(-0.080 * bu, -0.062 * bu, 0.068 * bu, 0.056 * bu);
    ctx.strokeRect(-0.080 * bu, 0.006 * bu, 0.068 * bu, 0.056 * bu);
    ctx.strokeRect(0.012 * bu, -0.062 * bu, 0.068 * bu, 0.124 * bu);
    // Left page mini Jotaro silhouette doodle
    ctx.fillStyle = "#181826"; ctx.fillRect(-0.058 * bu, -0.050 * bu, 0.026 * bu, 0.014 * bu);
    ctx.beginPath(); ctx.arc(-0.045 * bu, -0.024 * bu, 0.012 * bu, 0, Math.PI * 2); ctx.fill();
    // Right page ticking Orange Bomb + Bold 100% Prophetic Stamp!
    ctx.fillStyle = "#ff8a1f"; ctx.beginPath(); ctx.arc(0.046 * bu, -0.010 * bu, 0.023 * bu, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2b9c44"; ctx.beginPath(); ctx.ellipse(0.052 * bu, -0.036 * bu, 0.010 * bu, 0.005 * bu, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e6243c"; ctx.font = `900 ${Math.round(0.024 * bu)}px sans-serif`; ctx.textAlign = "center";
    ctx.fillText("100%", 0.046 * bu, 0.048 * bu);
    ctx.restore();
    drawHand(ctx, bNear.hx, bNear.hy, 0.022 * bu, bSkin, bShade, "fist");
    drawHand(ctx, bkX + 0.090 * bu, bkY + 0.010 * bu, 0.022 * bu, bSkin, bShade, "fist");
    ctx.restore();

    ctx.restore();
  }

  /* =========================================================================
   * 7. ALESSI (阿雷西 — Stand: SETHAN / 赛特神)
   * ========================================================================= */
  function drawAlessiP3(ctx, cx, yFeet, opts) {
    const o = Object.assign({ scale: 1.0, facing: 1, t: 0, shadowWeight: 1.0, voLevel: 0, alpha: 1 }, opts);
    if (o.alpha <= 0.01) return;

    const u = 540 * o.scale;
    const bob = Math.sin(o.t * 2.6 + 0.5) * 0.004 * u;
    const shW = clamp(o.shadowWeight, 0, 1);

    ctx.save();
    ctx.globalAlpha *= o.alpha;
    const baseAlpha = ctx.globalAlpha;
    ctx.translate(cx, yFeet);
    ctx.scale(o.facing >= 0 ? 1 : -1, 1);

    // 1. SETHAN LIVING SHADOW STAND (Creeping Smoky Specter with Violet Rim Aura + Glowing Evil Face!)
    if (shW > 0.08) {
      ctx.save();
      ctx.globalAlpha = baseAlpha * (0.95 * shW);
      const sWave = Math.sin(o.t * 3.6) * 0.018 * u;
      // Eerie violet Stand halo around Sethan
      const sg = ctx.createRadialGradient(0.22 * u, -0.28 * u, 0.02 * u, 0.22 * u, -0.28 * u, 0.28 * u);
      sg.addColorStop(0, "rgba(156, 72, 255, 0.42)"); sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0.22 * u, -0.28 * u, 0.28 * u, 0, Math.PI * 2); ctx.fill();

      const shBody = ctx.createLinearGradient(0.10 * u, -0.60 * u, 0.34 * u, 0.02 * u);
      shBody.addColorStop(0, "#1c0e30"); shBody.addColorStop(0.5, "#0b0714"); shBody.addColorStop(1, "#05030a");
      ctx.fillStyle = shBody;
      ctx.beginPath();
      ctx.moveTo(-0.18 * u, 0.016 * u);
      ctx.quadraticCurveTo(-0.15 * u, -0.055 * u, -0.04 * u, -0.048 * u);
      ctx.bezierCurveTo(0.08 * u, -0.12 * u, 0.12 * u, -0.35 * u, 0.18 * u + sWave, -0.53 * u);
      ctx.lineTo(0.24 * u + sWave, -0.61 * u); ctx.lineTo(0.23 * u + sWave, -0.51 * u);
      ctx.lineTo(0.32 * u + sWave, -0.55 * u); ctx.lineTo(0.26 * u + sWave, -0.45 * u);
      ctx.lineTo(0.36 * u + sWave, -0.43 * u); ctx.lineTo(0.28 * u + sWave, -0.35 * u);
      ctx.bezierCurveTo(0.34 * u, -0.18 * u, 0.32 * u, 0.005 * u, 0.28 * u, 0.022 * u);
      ctx.quadraticCurveTo(0.05 * u, 0.042 * u, -0.18 * u, 0.016 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#a65eff"; ctx.lineWidth = 2.6; ctx.stroke();

      // Sinister Glowing Sethan Eyes & Serrated Yellow Grin
      ctx.save();
      ctx.translate(0.222 * u + sWave * 0.5, -0.285 * u);
      ctx.fillStyle = "#fff678";
      ctx.beginPath(); ctx.ellipse(-0.024 * u, -0.020 * u, 0.017 * u, 0.011 * u, 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0.024 * u, -0.020 * u, 0.017 * u, 0.011 * u, -0.28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#12081c";
      ctx.beginPath(); ctx.arc(-0.021 * u, -0.020 * u, 0.0045 * u, 0, Math.PI * 2); ctx.arc(0.021 * u, -0.020 * u, 0.0045 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff678";
      ctx.beginPath();
      ctx.moveTo(-0.044 * u, 0.012 * u); ctx.quadraticCurveTo(0, 0.048 * u, 0.046 * u, 0.008 * u);
      ctx.quadraticCurveTo(0, 0.020 * u, -0.044 * u, 0.012 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#0b0714"; ctx.lineWidth = 1.4;
      for (const tx of [-0.024, -0.008, 0.008, 0.024]) {
        ctx.beginPath(); ctx.moveTo(tx * u, 0.015 * u); ctx.lineTo(tx * u, 0.032 * u); ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    } else {
      ctx.fillStyle = "rgba(10, 6, 18, 0.48)";
      ctx.beginPath(); ctx.ellipse(0, 0.006 * u, 0.19 * u, 0.025 * u, 0, 0, Math.PI * 2); ctx.fill();
    }

    const skin = "#e6cfc0", skinShade = "#b89c8e", skinDeep = "#7d5f56";
    const purpSpec = "#a654d6", purpHi = "#7e36a8", purpMid = "#541d78", purpDark = "#2a0c40";
    const goldSpec = "#fff6b0", gold = "#f5cb42", rim = "rgba(222, 168, 255, 0.62)";

    // Baggy Pleated Egyptian Trousers + Ornate Curled-Toe Boots with Gold Piping!
    drawLimb(ctx, 0.044 * u, -0.49 * u, 0.078 * u, -0.060 * u, 0.049 * u, 0.032 * u, purpMid, purpDark, null);
    drawLimb(ctx, -0.044 * u, -0.49 * u, -0.068 * u, -0.060 * u, 0.051 * u, 0.033 * u, purpHi, purpMid, rim);
    ctx.strokeStyle = purpDark; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-0.088 * u, -0.32 * u); ctx.quadraticCurveTo(-0.055 * u, -0.305 * u, -0.030 * u, -0.322 * u);
    ctx.moveTo(0.044 * u, -0.31 * u); ctx.quadraticCurveTo(0.068 * u, -0.295 * u, 0.092 * u, -0.315 * u);
    ctx.stroke();
    for (const bx of [-0.088, 0.052]) {
      ctx.fillStyle = "#2b163b";
      ctx.beginPath();
      ctx.moveTo(bx * u, -0.078 * u); ctx.lineTo((bx + 0.054) * u, -0.078 * u);
      ctx.lineTo((bx + 0.088) * u, -0.022 * u);
      ctx.quadraticCurveTo((bx + 0.108) * u, -0.048 * u, (bx + 0.096) * u, -0.006 * u);
      ctx.lineTo((bx - 0.008) * u, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke();
      ctx.strokeStyle = gold; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo((bx + 0.002) * u, -0.072 * u); ctx.lineTo((bx + 0.052) * u, -0.072 * u); ctx.stroke();
    }

    // Far Arm with Gold Upper-Armlet & Wrist Bracer
    const farIK = solveIK(0.110 * u, -0.785 * u + bob, 0.228 * u, -0.740 * u + bob, 0.135 * u, 0.130 * u, 1);
    drawLimb(ctx, 0.110 * u, -0.785 * u + bob, farIK.ex, farIK.ey, 0.037 * u, 0.028 * u, skin, skinShade, null);
    drawLimb(ctx, farIK.ex, farIK.ey, farIK.hx, farIK.hy, 0.029 * u, 0.022 * u, skin, skinShade, rim);
    ctx.fillStyle = gold; ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(farIK.hx - 0.010 * u, farIK.hy, 0.020 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawHand(ctx, farIK.hx + 0.006 * u, farIK.hy, 0.022 * u, skin, skinShade, "point");

    // Torso: Royal-Purple Egyptian Tunic + Multi-Row Jewelled Wesekh Broad Collar + Lotus Belt!
    const tunG = ctx.createLinearGradient(-0.13 * u, -0.84 * u, 0.13 * u, -0.47 * u);
    tunG.addColorStop(0, purpDark); tunG.addColorStop(0.42, purpMid); tunG.addColorStop(0.80, purpHi); tunG.addColorStop(1, purpSpec);
    ctx.fillStyle = tunG;
    ctx.beginPath();
    ctx.moveTo(-0.044 * u, -0.848 * u + bob); ctx.lineTo(0.044 * u, -0.848 * u + bob);
    ctx.lineTo(0.136 * u, -0.796 * u + bob); ctx.lineTo(0.092 * u, -0.466 * u);
    ctx.lineTo(-0.094 * u, -0.466 * u); ctx.lineTo(-0.136 * u, -0.796 * u + bob); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.0; ctx.stroke();
    // Sculpted Araki torso drapery creases
    ctx.strokeStyle = purpDark; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-0.072 * u, -0.66 * u + bob); ctx.quadraticCurveTo(0, -0.64 * u + bob, 0.072 * u, -0.66 * u + bob);
    ctx.moveTo(-0.062 * u, -0.58 * u + bob); ctx.quadraticCurveTo(0, -0.56 * u + bob, 0.062 * u, -0.58 * u + bob);
    ctx.stroke();

    // Ornate Multi-Tier Egyptian Wesekh Broad Collar (Gold + Turquoise + Lapis + Crimson Beads!)
    const colG = ctx.createLinearGradient(-0.12 * u, -0.84 * u, 0.12 * u, -0.72 * u);
    colG.addColorStop(0, "#b88a1c"); colG.addColorStop(0.5, goldSpec); colG.addColorStop(1, gold);
    ctx.fillStyle = colG;
    ctx.beginPath();
    ctx.moveTo(-0.068 * u, -0.844 * u + bob); ctx.quadraticCurveTo(0, -0.768 * u + bob, 0.068 * u, -0.844 * u + bob);
    ctx.lineTo(0.122 * u, -0.800 * u + bob); ctx.quadraticCurveTo(0, -0.712 * u + bob, -0.122 * u, -0.800 * u + bob);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    // Bead tiers
    for (const [gx, gy, gc] of [[-0.068, -0.792, "#22d4c8"], [-0.036, -0.772, "#e63258"], [0, -0.764, "#22d4c8"], [0.036, -0.772, "#e63258"], [0.068, -0.792, "#22d4c8"]]) {
      ctx.fillStyle = gc; ctx.strokeStyle = INK; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(gx * u, gy * u + bob, 0.009 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Wide Gold Waist Sash + Center Gem Buckle
    ctx.fillStyle = colG; ctx.fillRect(-0.094 * u, -0.524 * u, 0.188 * u, 0.038 * u);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(-0.094 * u, -0.524 * u, 0.188 * u, 0.038 * u);
    ctx.fillStyle = "#22d4c8"; ctx.beginPath(); ctx.ellipse(0, -0.505 * u, 0.016 * u, 0.012 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Head + Twin Braided Devil-Horn Hair Spikes with Banded Gold Rings!
    ctx.save(); ctx.translate(0, bob);
    drawAnimeHead(ctx, u, {
      skin, skinShade, skinDeep,
      eyeColor: "#e62c72", browColor: "#14101c",
      jawStyle: "noble", eyeTilt: 0.24, eyeScale: 1.08, browThick: 0.0056,
      mouthStyle: "maniac", blink: autoBlink(o.t, 2.9), voLevel: o.voLevel,
      grinTeeth: true, hollowEyes: true,
    });
    ctx.fillStyle = "#161420";
    ctx.beginPath();
    ctx.moveTo(-0.056 * u, -0.922 * u);
    ctx.bezierCurveTo(-0.064 * u, -1.028 * u, 0.040 * u, -1.036 * u, 0.058 * u, -0.985 * u);
    ctx.lineTo(0.038 * u, -0.976 * u); ctx.lineTo(-0.036 * u, -0.962 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    for (const [bx, tx, bend] of [[-0.036, -0.096, -0.065], [0.026, 0.094, 0.064]]) {
      const hrG = ctx.createLinearGradient(bx * u, -1.00 * u, tx * u, -1.15 * u);
      hrG.addColorStop(0, "#100e18"); hrG.addColorStop(0.55, "#28243a"); hrG.addColorStop(1, "#141220");
      ctx.fillStyle = hrG;
      ctx.beginPath();
      ctx.moveTo((bx - 0.017) * u, -1.002 * u);
      ctx.quadraticCurveTo(bend * u, -1.078 * u, tx * u, -1.148 * u);
      ctx.quadraticCurveTo((bend + 0.013) * u, -1.060 * u, (bx + 0.017) * u, -1.002 * u);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.9; ctx.stroke();
      // Gleaming Gold Banded Hair Rings (3 tiers!)
      ctx.strokeStyle = gold; ctx.lineWidth = 3.6;
      for (const f of [0.25, 0.52, 0.78]) {
        const rx = lerp(bx, tx, f), ry = lerp(-1.008, -1.138, f);
        const rw = (0.014 - f * 0.008) * u;
        ctx.beginPath(); ctx.moveTo(rx * u - rw, ry * u); ctx.lineTo(rx * u + rw, ry * u); ctx.stroke();
      }
    }
    ctx.restore();

    // Near Arm Raising Bevelled Steel Battle-Axe Naturally Over Shoulder!
    const axeGripX = -0.145 * u, axeGripY = -0.735 * u + bob;
    ctx.save();
    ctx.translate(axeGripX, axeGripY);
    ctx.rotate(-0.42);
    // Leather-wrapped hardwood haft + steel pommel
    ctx.fillStyle = "#5c341c"; ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.fillRect(-0.011 * u, -0.22 * u, 0.022 * u, 0.34 * u); ctx.strokeRect(-0.011 * u, -0.22 * u, 0.022 * u, 0.34 * u);
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(0, 0.125 * u, 0.014 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Bevelled Razor Steel Battle-Axe Head with Inner Groove & White Edge Glint
    const axeG = ctx.createLinearGradient(-0.01 * u, -0.22 * u, -0.145 * u, -0.09 * u);
    axeG.addColorStop(0, "#4c566b"); axeG.addColorStop(0.55, "#c4d2e8"); axeG.addColorStop(0.85, "#eef4ff"); axeG.addColorStop(1, "#ffffff");
    ctx.fillStyle = axeG;
    ctx.beginPath();
    ctx.moveTo(-0.008 * u, -0.218 * u);
    ctx.quadraticCurveTo(-0.078 * u, -0.244 * u, -0.138 * u, -0.250 * u);
    ctx.quadraticCurveTo(-0.154 * u, -0.155 * u, -0.124 * u, -0.084 * u);
    ctx.quadraticCurveTo(-0.066 * u, -0.114 * u, -0.008 * u, -0.135 * u); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.1; ctx.stroke();
    // Bevel facet seam + razor white sheen
    ctx.strokeStyle = "#5a667d"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-0.106 * u, -0.228 * u); ctx.quadraticCurveTo(-0.118 * u, -0.158 * u, -0.096 * u, -0.102 * u); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-0.132 * u, -0.240 * u); ctx.quadraticCurveTo(-0.146 * u, -0.155 * u, -0.120 * u, -0.092 * u); ctx.stroke();
    ctx.restore();

    const nearIK = solveIK(-0.116 * u, -0.785 * u + bob, axeGripX, axeGripY, 0.134 * u, 0.128 * u, -1);
    drawLimb(ctx, -0.116 * u, -0.785 * u + bob, nearIK.ex, nearIK.ey, 0.038 * u, 0.029 * u, skin, skinShade, rim);
    drawLimb(ctx, nearIK.ex, nearIK.ey, nearIK.hx, nearIK.hy, 0.030 * u, 0.023 * u, skin, skinShade, rim);
    ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(nearIK.hx, nearIK.hy, 0.020 * u, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawHand(ctx, nearIK.hx, nearIK.hy, 0.023 * u, skin, skinShade, "fist");

    ctx.restore();
  }

  global.Part3VillainsPack = {
    drawHolHorseP3,
    drawNDoulP3,
    drawPetShopP3,
    drawDarbyYoungerP3,
    drawEnyabaP3,
    drawBoingoOingoP3,
    drawAlessiP3,
  };
})(window);
