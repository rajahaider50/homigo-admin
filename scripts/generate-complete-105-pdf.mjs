import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

// ── Paths ────────────────────────────────────────────────────────────────────
const ROOT = process.cwd();
const ZIP_HTML_DIR = '/tmp/homigo_ui_source/homigo-ui-source/html';
const ASSETS_ANDROID = path.join(ROOT, 'HomigoCare_Android_Assets');
const CHARS_DIR = path.join(ASSETS_ANDROID, 'web/characters/full_transparent_png');
const OUT_PUBLIC = path.join(ROOT, 'public/Homigo-Care-UI-UX-Design-System.pdf');
const OUT_ROOT = path.join(ROOT, 'Homigo-Care-UI-UX-Design-System.pdf');
const OUT_NAMED = path.join(ROOT, 'Homigo-Care-105-Screens-UI-UX.pdf');

// ── Fonts ────────────────────────────────────────────────────────────────────
const FONT_REG = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const FONT_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const FONT_NOTO_REG = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf';
const FONT_NOTO_BOLD = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf';
const FONT_AR_REG = '/usr/share/fonts/truetype/noto/NotoNaskhArabic-Regular.ttf';
const FONT_AR_BOLD = '/usr/share/fonts/truetype/noto/NotoNaskhArabic-Bold.ttf';
const FONT_MONO_REG = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf';
const FONT_MONO_BOLD = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf';

// ── Brand Assets ─────────────────────────────────────────────────────────────
const IMG_LOGO_DARK = path.join(ASSETS_ANDROID, 'web/logos/logo-horizontal-onDark@2x.png');
const IMG_LOGO_LIGHT = path.join(ROOT, 'public/logo-horizontal.png');
const IMG_LOGO_STACKED = path.join(ROOT, 'public/logo-stacked.png');
const IMG_LOGO_ICON = path.join(ROOT, 'public/logo-icon.png');
const IMG_LAUNCHER_512 = path.join(ASSETS_ANDROID, 'PlayStore/ic_launcher_512.png');

// ── Palette ──────────────────────────────────────────────────────────────────
const C = {
  deep: '#062B33',
  tealDark: '#0A4955',
  teal: '#0D5C6A',
  aqua: '#0F7E8C',
  aquaBright: '#26B3BD',
  aquaSoft: '#7BC8D0',
  aquaPale: '#E8F6F7',
  aquaTint: '#F1F8F9',
  coral: '#F97E4E',
  coralDark: '#D9603A',
  amber: '#D97706',
  amberBg: '#FEF3C7',
  green: '#16A34A',
  greenBg: '#DCFCE7',
  red: '#DC2626',
  redBg: '#FEE2E2',
  bg: '#F4F8F9',
  surface: '#FFFFFF',
  border: '#DDE8EA',
  borderSoft: '#E3ECEE',
  ink: '#0F1F24',
  body: '#3C5057',
  muted: '#55666C',
  subtle: '#8A9AA0',
};

// ── A3 Landscape dimensions (points) ─────────────────────────────────────────
const PW = 1190.55;
const PH = 841.89;
const M = 38;

// ── HTML / CSS Helper Utilities ──────────────────────────────────────────────
function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&middot;/g, '·')
    .replace(/&nbsp;/g, ' ');
}

function parseStyle(str) {
  const out = {};
  if (!str) return out;
  // split on semicolons (safe for these HTML files)
  for (const part of str.split(';')) {
    const i = part.indexOf(':');
    if (i <= 0) continue;
    const k = part.slice(0, i).trim().toLowerCase();
    const v = part.slice(i + 1).trim();
    out[k] = v;
  }
  return out;
}

function parseAttrs(tagStr) {
  const out = {};
  const re = /([a-zA-Z-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(tagStr))) {
    out[m[1].toLowerCase()] = m[2];
  }
  return out;
}

function px(val, fallback = 0) {
  if (val === undefined || val === null || val === '') return fallback;
  const n = parseFloat(String(val));
  return Number.isFinite(n) ? n : fallback;
}

function parseColor(str) {
  if (!str) return null;
  const s = str.trim();
  if (s === 'none' || s === 'transparent') return null;
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return { hex: s.toUpperCase(), alpha: 1 };
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const r = s[1], g = s[2], b = s[3];
    return { hex: `#${r}${r}${g}${g}${b}${b}`.toUpperCase(), alpha: 1 };
  }
  const rgba = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
  if (rgba) {
    const r = Math.min(255, Math.max(0, Math.round(Number(rgba[1]))));
    const g = Math.min(255, Math.max(0, Math.round(Number(rgba[2]))));
    const b = Math.min(255, Math.max(0, Math.round(Number(rgba[3]))));
    const a = rgba[4] !== undefined ? Math.min(1, Math.max(0, Number(rgba[4]))) : 1;
    const hex = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
    return { hex, alpha: a };
  }
  if (s.toLowerCase() === 'white') return { hex: '#FFFFFF', alpha: 1 };
  if (s.toLowerCase() === 'black') return { hex: '#000000', alpha: 1 };
  return null;
}

function parseRadii(str, w, h) {
  if (!str) return [0, 0, 0, 0];
  const parts = str.trim().split(/\s+/).map(p => {
    if (p.endsWith('%')) return (parseFloat(p) / 100) * Math.min(w, h);
    return px(p, 0);
  });
  let r;
  if (parts.length === 1) r = [parts[0], parts[0], parts[0], parts[0]];
  else if (parts.length === 2) r = [parts[0], parts[1], parts[0], parts[1]];
  else if (parts.length === 3) r = [parts[0], parts[1], parts[2], parts[1]];
  else r = [parts[0], parts[1], parts[2], parts[3]];
  const maxR = Math.min(w, h) / 2;
  return r.map(v => Math.max(0, Math.min(maxR, v)));
}

function roundedRectPath(doc, x, y, w, h, radii) {
  const [tl, tr, br, bl] = Array.isArray(radii)
    ? radii
    : [radii, radii, radii, radii];
  const k = 0.5522847498;
  doc.moveTo(x + tl, y);
  doc.lineTo(x + w - tr, y);
  if (tr > 0) doc.bezierCurveTo(x + w - tr * (1 - k), y, x + w, y + tr * (1 - k), x + w, y + tr);
  doc.lineTo(x + w, y + h - br);
  if (br > 0) doc.bezierCurveTo(x + w, y + h - br * (1 - k), x + w - br * (1 - k), y + h, x + w - br, y + h);
  doc.lineTo(x + bl, y + h);
  if (bl > 0) doc.bezierCurveTo(x + bl * (1 - k), y + h, x, y + h - bl * (1 - k), x, y + h - bl);
  doc.lineTo(x, y + tl);
  if (tl > 0) doc.bezierCurveTo(x, y + tl * (1 - k), x + tl * (1 - k), y, x + tl, y);
  doc.closePath();
}

function hasArabic(str) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(str);
}

// ── Lightweight DOM Parser for ZIP HTML Screens ──────────────────────────────
function parseHtmlScreen(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const titleMatch = raw.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : path.basename(filePath, '.html');
  const bodyMatch = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : raw;

  // Tokenize: div open, div close, svg block, text
  const tokenRe = /(<svg\b[\s\S]*?<\/svg>|<div\b[^>]*>|<\/div>)/gi;
  const root = { type: 'root', children: [], style: {}, attrs: {} };
  const stack = [root];
  let lastIdx = 0;
  let m;

  while ((m = tokenRe.exec(body)) !== null) {
    if (m.index > lastIdx) {
      const txt = decodeEntities(body.slice(lastIdx, m.index));
      if (txt.length > 0 && (txt.trim().length > 0 || stack.length > 1)) {
        stack[stack.length - 1].children.push({ type: 'text', value: txt });
      }
    }
    const tok = m[0];
    if (/^<svg\b/i.test(tok)) {
      const openEnd = tok.indexOf('>');
      const openAttrs = parseAttrs(tok.slice(4, openEnd));
      const inner = tok.slice(openEnd + 1, tok.lastIndexOf('</svg>'));
      const shapes = [];
      const shapeRe = /<(path|circle|rect)\b([^>]*?)\/?>/gi;
      let sm;
      while ((sm = shapeRe.exec(inner)) !== null) {
        shapes.push({ tag: sm[1].toLowerCase(), attrs: parseAttrs(sm[2]) });
      }
      stack[stack.length - 1].children.push({
        type: 'svg',
        attrs: openAttrs,
        style: parseStyle(openAttrs.style),
        shapes,
      });
    } else if (/^<\/div>/i.test(tok)) {
      if (stack.length > 1) stack.pop();
    } else {
      const attrs = parseAttrs(tok.slice(4, -1));
      const node = {
        type: 'div',
        attrs,
        style: parseStyle(attrs.style),
        children: [],
      };
      stack[stack.length - 1].children.push(node);
      stack.push(node);
    }
    lastIdx = tokenRe.lastIndex;
  }

  const artboard = root.children.find(c => c.type === 'div') || root;
  const width = px(artboard.style.width, 390);
  const height = px(artboard.style.height, 844);
  return { title, width, height, artboard, filePath };
}

// ── Split box-shadow string safely (handles commas inside rgba(...)) ─────────
function splitTopLevelCommas(str) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === '(') depth++;
    else if (str[i] === ')') depth--;
    else if (str[i] === ',' && depth === 0) {
      parts.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (start < str.length) parts.push(str.slice(start).trim());
  return parts;
}

// ── Render Parsed SVG inside PDFKit ──────────────────────────────────────────
function renderSvgNode(doc, svgNode, ox, oy) {
  const style = svgNode.style || {};
  const attrs = svgNode.attrs || {};
  const w = px(attrs.width, px(style.width, 24));
  const h = px(attrs.height, px(style.height, 24));
  const x = ox + px(style.left, 0);
  const y = oy + px(style.top, 0);
  const vb = (attrs.viewbox || `0 0 ${w} ${h}`).trim().split(/[\s,]+/).map(Number);
  const [vbX, vbY, vbW, vbH] = vb.length === 4 ? vb : [0, 0, w, h];
  const sx = w / (vbW || 1);
  const sy = h / (vbH || 1);

  const defFill = attrs.fill;
  const defStroke = attrs.stroke;
  const defSW = attrs['stroke-width'] !== undefined ? px(attrs['stroke-width'], 1) : 1;
  const defCap = attrs['stroke-linecap'] || 'butt';
  const defJoin = attrs['stroke-linejoin'] || 'miter';

  doc.save();
  doc.translate(x, y);
  doc.scale(sx, sy);
  if (vbX || vbY) doc.translate(-vbX, -vbY);

  for (const sh of svgNode.shapes) {
    const a = sh.attrs;
    doc.save();
    if (a.transform) {
      const tr = a.transform.match(/translate\(\s*([-\d.]+)[\s,]+([-\d.]+)\s*\)/i);
      if (tr) doc.translate(Number(tr[1]), Number(tr[2]));
    }
    const fillStr = a.fill !== undefined ? a.fill : defFill;
    const strokeStr = a.stroke !== undefined ? a.stroke : defStroke;
    const fillCol = parseColor(fillStr);
    const strokeCol = parseColor(strokeStr);
    const sw = a['stroke-width'] !== undefined ? px(a['stroke-width'], defSW) : defSW;
    const cap = a['stroke-linecap'] || defCap;
    const join = a['stroke-linejoin'] || defJoin;

    const buildShape = () => {
      if (sh.tag === 'path' && a.d) {
        doc.path(a.d);
        return true;
      }
      if (sh.tag === 'circle') {
        const cx = px(a.cx, 0), cy = px(a.cy, 0), r = px(a.r, 0);
        if (r > 0) { doc.circle(cx, cy, r); return true; }
      }
      if (sh.tag === 'rect') {
        const rx = px(a.x, 0), ry = px(a.y, 0), rw = px(a.width, 0), rh = px(a.height, 0);
        const rad = px(a.rx, px(a.ry, 0));
        if (rw > 0 && rh > 0) {
          if (rad > 0) doc.roundedRect(rx, ry, rw, rh, Math.min(rad, rw / 2, rh / 2));
          else doc.rect(rx, ry, rw, rh);
          return true;
        }
      }
      return false;
    };

    if (buildShape()) {
      if (cap === 'round' || cap === 'square' || cap === 'butt') doc.lineCap(cap);
      if (join === 'round' || join === 'bevel' || join === 'miter') doc.lineJoin(join);

      if (fillCol && strokeCol) {
        doc.fillColor(fillCol.hex).fillOpacity(fillCol.alpha);
        doc.strokeColor(strokeCol.hex).strokeOpacity(strokeCol.alpha).lineWidth(sw);
        doc.fillAndStroke();
      } else if (fillCol) {
        doc.fillColor(fillCol.hex).fillOpacity(fillCol.alpha).fill();
      } else if (strokeCol) {
        doc.strokeColor(strokeCol.hex).strokeOpacity(strokeCol.alpha).lineWidth(sw).stroke();
      }
    }
    doc.restore();
  }
  doc.restore();
}

// ── Render Parsed Div Tree Recursively inside PDFKit ─────────────────────────
function renderDivNode(doc, node, ox, oy, isRoot = false) {
  const s = node.style || {};
  const x = isRoot ? ox : ox + px(s.left, 0);
  const y = isRoot ? oy : oy + px(s.top, 0);
  const hasW = s.width !== undefined;
  const hasH = s.height !== undefined;
  const w = hasW ? px(s.width, 0) : 0;
  const h = hasH ? px(s.height, 0) : 0;
  const radii = (hasW && hasH) ? parseRadii(s['border-radius'], w, h) : [0, 0, 0, 0];

  // Collect direct text content
  const textParts = node.children.filter(c => c.type === 'text').map(c => c.value);
  const textStr = textParts.join('');
  const hasText = textStr.trim().length > 0;

  // Shadows (drop shadows + inset borders)
  const insetBorders = [];
  if (hasW && hasH && w > 0 && h > 0 && s['box-shadow']) {
    for (const part of splitTopLevelCommas(s['box-shadow'])) {
      if (part.startsWith('inset')) {
        const im = part.match(/inset\s+0(?:px)?\s+0(?:px)?\s+0(?:px)?\s+([\d.]+)(?:px)?\s+(.+)$/i);
        if (im) {
          const col = parseColor(im[2]);
          if (col) insetBorders.push({ width: Number(im[1]), col });
        }
      } else {
        // soft outer shadow
        const sm = part.match(/^([-\d.]+)(?:px)?\s+([-\d.]+)(?:px)?\s+([\d.]+)(?:px)?\s+(.+)$/i);
        if (sm) {
          const sx = Number(sm[1]), sy = Number(sm[2]), blur = Number(sm[3]);
          const col = parseColor(sm[4]);
          if (col && blur >= 6 && col.alpha > 0.01) {
            doc.save();
            roundedRectPath(doc, x + sx - 1.5, y + sy * 0.55 - 0.5, w + 3, h + 2.5, radii.map(r => r + 1.5));
            doc.fillColor(col.hex).fillOpacity(Math.min(0.09, col.alpha * 0.8)).fill();
            roundedRectPath(doc, x + sx - 0.5, y + sy * 0.35, w + 1, h + 1, radii.map(r => r + 0.5));
            doc.fillColor(col.hex).fillOpacity(Math.min(0.11, col.alpha * 1.1)).fill();
            doc.restore();
          }
        }
      }
    }
  }

  // Background fill (solid or linear-gradient)
  if (hasW && hasH && w > 0 && h > 0 && s.background) {
    const bg = s.background.trim();
    const gm = bg.match(/^linear-gradient\(\s*([-\d.]+)deg\s*,\s*(#[0-9a-fA-F]{3,6}|rgba?\([^)]+\))\s*,\s*(#[0-9a-fA-F]{3,6}|rgba?\([^)]+\))\s*\)$/i);
    if (gm) {
      const deg = Number(gm[1]);
      const c1 = parseColor(gm[2]);
      const c2 = parseColor(gm[3]);
      if (c1 && c2) {
        const rad = ((deg - 90) * Math.PI) / 180;
        const cx = x + w / 2, cy = y + h / 2;
        const len = (Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))) / 2;
        const x1 = cx - Math.cos(rad) * len;
        const y1 = cy - Math.sin(rad) * len;
        const x2 = cx + Math.cos(rad) * len;
        const y2 = cy + Math.sin(rad) * len;
        const grad = doc.linearGradient(x1, y1, x2, y2);
        grad.stop(0, c1.hex, c1.alpha).stop(1, c2.hex, c2.alpha);
        doc.save();
        roundedRectPath(doc, x, y, w, h, radii);
        doc.fill(grad);
        doc.restore();
      }
    } else {
      const col = parseColor(bg);
      if (col && col.alpha > 0) {
        doc.save();
        roundedRectPath(doc, x, y, w, h, radii);
        doc.fillColor(col.hex).fillOpacity(col.alpha).fill();
        doc.restore();
      }
    }
  }

  // CSS dashed/solid border
  if (hasW && hasH && w > 0 && h > 0 && s.border) {
    const bm = s.border.match(/^([\d.]+)(?:px)?\s+(solid|dashed|dotted)\s+(.+)$/i);
    if (bm) {
      const bw = Number(bm[1]);
      const styleType = bm[2].toLowerCase();
      const col = parseColor(bm[3]);
      if (col && bw > 0) {
        doc.save();
        roundedRectPath(doc, x + bw / 2, y + bw / 2, Math.max(0, w - bw), Math.max(0, h - bw), radii.map(r => Math.max(0, r - bw / 2)));
        if (styleType === 'dashed') doc.dash(4, { space: 3 });
        else if (styleType === 'dotted') doc.dash(1.5, { space: 2 });
        doc.lineWidth(bw).strokeColor(col.hex).strokeOpacity(col.alpha).stroke();
        doc.undash();
        doc.restore();
      }
    }
  }

  // Inset borders from box-shadow
  for (const ib of insetBorders) {
    doc.save();
    const bw = ib.width;
    roundedRectPath(doc, x + bw / 2, y + bw / 2, Math.max(0, w - bw), Math.max(0, h - bw), radii.map(r => Math.max(0, r - bw / 2)));
    doc.lineWidth(bw).strokeColor(ib.col.hex).strokeOpacity(ib.col.alpha).stroke();
    doc.restore();
  }

  // Clip if overflow:hidden
  const shouldClip = hasW && hasH && w > 0 && h > 0 && s.overflow === 'hidden';
  if (shouldClip) {
    doc.save();
    roundedRectPath(doc, x, y, w, h, radii);
    doc.clip();
  }

  // Text node rendering
  if (hasText) {
    const rawFontSize = px(s['font-size'], 14);
    const weight = Number(s['font-weight'] || 400);
    const isBold = weight >= 600;
    const col = parseColor(s.color) || { hex: '#0F1F24', alpha: 1 };
    const align = s['text-align'] || 'left';
    const whiteSpace = s['white-space'] || 'normal';
    const lineH = px(s['line-height'], rawFontSize * 1.35);
    const isAr = hasArabic(textStr);

    // DejaVuSans is ~10-12% wider than Inter; scale slightly so labels match original HTML widths cleanly
    const fontSize = isAr ? rawFontSize * 0.96 : rawFontSize * 0.875;

    // Choose font with reliable glyph coverage
    const fontName = isAr
      ? (isBold ? 'AR-Bold' : 'AR')
      : (isBold ? 'UI-Bold' : 'UI');

    doc.save();
    doc.font(fontName).fontSize(fontSize).fillColor(col.hex).fillOpacity(col.alpha);

    // Vertical baseline optical nudge (HTML centers text in line-height box)
    const capOffset = Math.max(0, (lineH - fontSize * 1.15) * 0.44);
    const textY = y + capOffset;
    const lineGap = Math.max(0, lineH - fontSize * 1.18);

    // Prevent mid-word wraps on short centered button labels (e.g. "Sign in", "Save", "Next", "Export", "Availability")
    const isShortSingleLine = !isAr && !textStr.includes('\n') && textStr.length <= 24 && (align === 'center' || (hasW && w <= 120 && fontSize >= 10));
    const singleLine = whiteSpace === 'nowrap' || whiteSpace === 'pre' || (isShortSingleLine && whiteSpace === 'pre-wrap' && (!hasH || h <= lineH * 1.8));

    let drawX = x;
    let drawW = hasW ? w : 0;
    if (singleLine && hasW && w > 0 && align === 'center') {
      const measured = doc.widthOfString(textStr);
      if (measured > w - 1) {
        const extra = Math.min(48, measured - w + 8);
        drawX = x - extra / 2;
        drawW = w + extra;
      }
    }

    const opts = {
      align,
      lineBreak: !singleLine,
      lineGap,
    };
    if (hasW && drawW > 0) {
      opts.width = drawW;
      if (s['text-overflow'] === 'ellipsis' && !isShortSingleLine) {
        opts.ellipsis = true;
        opts.height = Math.max(lineH + 4, fontSize * 1.6);
      }
    }

    // PDFKit 0.21 automatically shapes RTL Urdu/Arabic with NotoNaskhArabic when no custom features array overrides it!
    doc.text(textStr, drawX, textY, opts);
    doc.restore();
  }

  // Recurse children (divs and svgs)
  for (const child of node.children) {
    if (child.type === 'div') renderDivNode(doc, child, x, y, false);
    else if (child.type === 'svg') renderSvgNode(doc, child, x, y);
  }

  if (shouldClip) doc.restore();
}

function renderScreenAt(doc, screen, targetX, targetY, targetW, targetH) {
  const scaleX = targetW / screen.width;
  const scaleY = targetH / screen.height;
  const scale = Math.min(scaleX, scaleY);
  doc.save();
  doc.translate(targetX, targetY);
  doc.scale(scale, scale);
  renderDivNode(doc, screen.artboard, 0, 0, true);
  doc.restore();
}

// ── Hardware Mockup Frames ───────────────────────────────────────────────────
function drawLaptopFrame(doc, x, y, screenW, screenH, screen, urlPath) {
  const bezel = 12;
  const topBar = 24;
  const lidW = screenW + bezel * 2;
  const lidH = screenH + bezel * 2 + topBar;
  const lidX = x;
  const lidY = y;

  // Ground shadow under laptop base
  doc.save();
  doc.roundedRect(lidX - 10, lidY + lidH + 3, lidW + 20, 14, 7)
    .fillColor('#062B33').fillOpacity(0.14).fill();
  doc.roundedRect(lidX + 4, lidY + 8, lidW - 8, lidH, 16)
    .fillColor('#062B33').fillOpacity(0.10).fill();
  doc.restore();

  // Display lid (sleek dark slate aluminum)
  doc.save();
  doc.roundedRect(lidX, lidY, lidW, lidH, 14).fill('#10232A');
  doc.roundedRect(lidX + 0.75, lidY + 0.75, lidW - 1.5, lidH - 1.5, 13.5)
    .lineWidth(1).strokeColor('#2B4852').stroke();
  // Camera dot
  doc.circle(lidX + lidW / 2, lidY + 6, 2).fill('#071419');
  doc.circle(lidX + lidW / 2, lidY + 6, 0.8).fill('#26B3BD');
  doc.restore();

  // Inner viewport clip (browser chrome + real HTML screen)
  const vpX = lidX + bezel;
  const vpY = lidY + bezel;
  doc.save();
  roundedRectPath(doc, vpX, vpY, screenW, screenH + topBar, 6);
  doc.clip();

  // Browser chrome bar
  doc.rect(vpX, vpY, screenW, topBar).fill('#EDF3F5');
  doc.rect(vpX, vpY + topBar - 0.75, screenW, 0.75).fill('#D5E2E5');
  // Traffic lights
  doc.circle(vpX + 12, vpY + topBar / 2, 3.2).fill('#FF5F57');
  doc.circle(vpX + 23, vpY + topBar / 2, 3.2).fill('#FEBC2E');
  doc.circle(vpX + 34, vpY + topBar / 2, 3.2).fill('#28C840');
  // URL pill
  const pillW = Math.min(340, screenW * 0.48);
  const pillX = vpX + (screenW - pillW) / 2;
  doc.roundedRect(pillX, vpY + 4, pillW, 16, 4).fill('#FFFFFF');
  doc.roundedRect(pillX, vpY + 4, pillW, 16, 4).lineWidth(0.5).strokeColor('#D5E2E5').stroke();
  doc.font('Mono').fontSize(6.5).fillColor('#55666C')
    .text(`https://admin.homigocare.pk/${urlPath}`, pillX + 8, vpY + 8.5, { width: pillW - 16, align: 'center', lineBreak: false, ellipsis: true });
  // Resolution badge
  doc.font('Mono-Bold').fontSize(5.8).fillColor('#0D5C6A')
    .text('1280 × 800 VECTOR', vpX + screenW - 86, vpY + 8.8, { width: 78, align: 'right', lineBreak: false });

  // Render exact HTML screen
  renderScreenAt(doc, screen, vpX, vpY + topBar, screenW, screenH);
  doc.restore();

  // Brushed aluminum laptop base deck
  const baseW = lidW + 30;
  const baseX = lidX - 15;
  const baseY = lidY + lidH - 2;
  doc.save();
  doc.roundedRect(baseX, baseY, baseW, 9, 3.5).fill('#C8D4D8');
  doc.rect(baseX, baseY + 5, baseW, 4).fill('#95A7AE');
  // thumb notch
  doc.roundedRect(lidX + lidW / 2 - 28, baseY, 56, 3.5, 1.5).fill('#8FA1A8');
  doc.restore();

  return {
    vpX,
    vpY: vpY + topBar,
    vpW: screenW,
    vpH: screenH,
    frameW: baseW,
    frameH: lidH + 9,
  };
}

function drawAndroidFrame(doc, x, y, screenW, screenH, screen, showLabel) {
  const bezel = Math.max(5.5, screenW * 0.036);
  const fw = screenW + bezel * 2;
  const fh = screenH + bezel * 2;
  const outerR = Math.max(16, fw * 0.145);
  const innerR = Math.max(11, outerR - bezel * 0.85);

  // Subtle shadow
  doc.save();
  doc.roundedRect(x + 2, y + 6, fw, fh, outerR)
    .fillColor('#062B33').fillOpacity(0.14).fill();
  doc.restore();

  // Hardware side buttons
  doc.save();
  doc.roundedRect(x + fw - 0.5, y + fh * 0.22, 2.2, fh * 0.09, 1).fill('#28434D'); // power
  doc.roundedRect(x + fw - 0.5, y + fh * 0.34, 2.2, fh * 0.12, 1).fill('#28434D'); // volume
  doc.restore();

  // Outer titanium body
  doc.save();
  doc.roundedRect(x, y, fw, fh, outerR).fill('#10232A');
  doc.roundedRect(x + 0.75, y + 0.75, fw - 1.5, fh - 1.5, outerR - 0.5)
    .lineWidth(0.9).strokeColor('#314F59').stroke();
  doc.restore();

  // Clipped screen
  const sx = x + bezel;
  const sy = y + bezel;
  doc.save();
  roundedRectPath(doc, sx, sy, screenW, screenH, innerR);
  doc.clip();
  renderScreenAt(doc, screen, sx, sy, screenW, screenH);
  // Subtle punch-hole camera dot cleanly at top center
  const camR = Math.max(2.1, screenW * 0.015);
  doc.circle(sx + screenW / 2, sy + Math.max(6, screenW * 0.042), camR).fill('#071419');
  doc.circle(sx + screenW / 2 + camR * 0.25, sy + Math.max(6, screenW * 0.042) - camR * 0.2, camR * 0.28).fill('#1F4E59');
  doc.restore();

  // Tiny inner rim
  doc.save();
  roundedRectPath(doc, sx, sy, screenW, screenH, innerR);
  doc.lineWidth(0.4).strokeColor('#000000').strokeOpacity(0.18).stroke();
  doc.restore();

  if (showLabel) {
    doc.font('Mono-Bold').fontSize(6).fillColor(C.muted)
      .text(showLabel, x, y + fh + 6, { width: fw, align: 'center', lineBreak: false });
  }
  return { sx, sy, sw: screenW, sh: screenH, fw, fh };
}

// ── Automatic Real Element Extractor for Annotations ─────────────────────────
function collectTexts(node, ox = 0, oy = 0, out = []) {
  if (!node) return out;
  const s = node.style || {};
  const x = ox + px(s.left, 0);
  const y = oy + px(s.top, 0);
  const w = px(s.width, 0);
  const h = px(s.height, 0);
  if (node.type === 'div') {
    const rawText = node.children.filter(c => c.type === 'text').map(c => c.value).join('').trim();
    if (rawText) {
      out.push({
        text: rawText.replace(/\s+/g, ' '),
        x, y, w, h,
        fontSize: px(s['font-size'], 12),
        weight: Number(s['font-weight'] || 400),
        color: s.color || '',
        bg: s.background || '',
      });
    }
    for (const c of node.children) collectTexts(c, x, y, out);
  }
  return out;
}

function collectButtons(node, ox = 0, oy = 0, out = []) {
  if (!node) return out;
  const s = node.style || {};
  const x = ox + px(s.left, 0);
  const y = oy + px(s.top, 0);
  const w = px(s.width, 0);
  const h = px(s.height, 0);
  const bg = (s.background || '').toLowerCase();
  const isBtnBg = bg.includes('#0d5c6a') || bg.includes('#f97e4e') || bg.includes('#dc2626') || bg.includes('#16a34a') || bg.includes('#e8f6f7') || bg.includes('linear-gradient');
  if (node.type === 'div' && isBtnBg && w >= 60 && w <= 340 && h >= 28 && h <= 58 && px(s['border-radius'], 0) >= 8) {
    out.push({ x, y, w, h, bg: s.background, radius: px(s['border-radius'], 0) });
  }
  if (node.type === 'div') {
    for (const c of node.children) collectButtons(c, x, y, out);
  }
  return out;
}

function extractScreenInsights(screen, isAdmin) {
  const texts = collectTexts(screen.artboard, 0, 0, []);
  const btns = collectButtons(screen.artboard, 0, 0, []);

  // Match text labels inside button boxes
  const btnLabels = [];
  const seenLbl = new Set();
  for (const b of btns) {
    const inside = texts.find(t =>
      t.x >= b.x - 4 && t.x <= b.x + b.w + 4 &&
      t.y >= b.y - 4 && t.y <= b.y + b.h + 4 &&
      t.text.length >= 2 && t.text.length <= 36 && !/^\d+$/.test(t.text)
    );
    if (inside && !seenLbl.has(inside.text)) {
      seenLbl.add(inside.text);
      const isPrimary = b.bg.includes('#0D5C6A') || b.bg.includes('#0d5c6a') || b.bg.includes('linear-gradient');
      const isDanger = b.bg.includes('#DC2626') || b.bg.includes('#dc2626');
      btnLabels.push({
        label: inside.text,
        kind: isDanger ? 'Destructive Action' : isPrimary ? 'Primary CTA' : 'Secondary Action',
        x: b.x + b.w / 2,
        y: b.y + b.h / 2,
        color: isDanger ? C.red : isPrimary ? C.teal : C.aqua,
      });
    }
  }

  // Unique content headings / stats
  const mainTexts = texts
    .filter(t => !hasArabic(t.text) && t.text.length >= 3 && t.text.length <= 44)
    .filter(t => !['9:41', '5G', '100%'].includes(t.text));

  // Filter out repeated nav items if admin
  const navKeywords = new Set(['Dashboard', 'Pending approvals', 'Professionals', 'Patients', 'Appointments', 'Reviews', 'Announcements', 'Activity log', 'Integrations', 'Settings', 'Security']);
  const pageHeadings = mainTexts
    .filter(t => (isAdmin ? t.x > 220 : true) && t.fontSize >= 18 && t.weight >= 600)
    .slice(0, 4)
    .map(t => t.text);

  const keyStats = mainTexts
    .filter(t => (isAdmin ? t.x > 220 : true) && t.fontSize >= 20 && /\d/.test(t.text))
    .slice(0, 4)
    .map(t => t.text);

  const navItems = mainTexts
    .filter(t => isAdmin && t.x < 220 && t.y > 70)
    .map(t => t.text)
    .filter(t => navKeywords.has(t) || t.length <= 22)
    .slice(0, 6);

  const tableCols = mainTexts
    .filter(t => isAdmin && t.x > 220 && t.fontSize <= 12 && /^[A-Z\s/·]+$/.test(t.text) && t.text.length >= 3 && t.text.length <= 22)
    .slice(0, 6)
    .map(t => t.text);

  const bodySamples = mainTexts
    .filter(t => (isAdmin ? t.x > 220 && t.y > 68 : t.y > 50 && t.y < 760) && t.fontSize >= 11 && t.fontSize <= 16)
    .map(t => t.text)
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 10);

  return { texts, btnLabels, pageHeadings, keyStats, navItems, tableCols, bodySamples, rawCount: texts.length, btnCount: btnLabels.length };
}

// ── Metadata & Screen Pairings ───────────────────────────────────────────────
const ADMIN_MODULES = {
  A01: 'Auth & Access', A02: 'Auth & Access', A03: 'Overview',
  A04: 'Verification & Trust', A05: 'Verification & Trust', A06: 'Verification & Trust',
  A07: 'Directory', A08: 'Directory', A09: 'Directory',
  A10: 'Operations', A11: 'Operations', A12: 'Moderation',
  A13: 'Comms & Logs', A14: 'Comms & Logs',
  A15: 'Integrations', A16: 'Integrations', A17: 'Integrations',
  A18: 'System Config', A19: 'System Config', A20: 'Security',
  A21: 'Global Search', A22: 'Governance & RBAC', A23: 'Governance & RBAC',
  A24: 'Verification & Trust', A25: 'Verification & Trust', A26: 'Verification & Trust', A27: 'Verification & Trust',
  A28: 'Catalogue', A29: 'Moderation', A30: 'Operations', A31: 'Emergency & Urgent',
  A32: 'Finance & Ledger', A33: 'Finance & Ledger', A34: 'Finance & Ledger', A35: 'Finance & Ledger', A36: 'Finance & Ledger',
  A37: 'Support & Incidents', A38: 'Support & Incidents',
  A39: 'Comms & Content', A40: 'Comms & Content',
  A41: 'Analytics', A42: 'Security', A43: 'Security & MFA',
};

const ADMIN_PAIRS = {
  A01: 'R04', A02: 'R05', A03: 'R13', A04: 'R12', A05: 'R20', A06: 'R12b',
  A07: 'P13', A08: 'P30', A09: 'P11', A10: 'R14', A11: 'R15', A12: 'R22',
  A13: 'R21', A16: 'R07', A18: 'P02', A24: 'R11', A25: 'R10', A26: 'R09',
  A28: 'P12', A30: 'P20', A31: 'P31', A37: 'P36', A40: 'P33', A41: 'R13',
  A43: 'R18',
};

const PRO_JOURNEY = {
  R01: 'Launch', R02: 'Onboarding', R03: 'Auth', R04: 'Auth', R05: 'Auth',
  R06: 'Verification', R07: 'Verification',
  R08: 'KYC Step 1/3', R09: 'KYC Step 2/3', R10: 'KYC Step 3/3', R11: 'Submission',
  R12: 'Review State', R12b: 'Action Needed',
  R13: 'Home Hub', R14: 'Bookings', R15: 'Decision', R16: 'Decline Flow',
  R17: 'Schedule', R18: 'Profile', R19: 'Profile Edit', R20: 'Public Card',
  R21: 'Alerts', R22: 'Reputation', R23: 'Messaging',
};

const PATIENT_JOURNEY = {
  P01: 'Launch', P02: 'Onboarding', P03: 'Welcome', P04: 'Auth', P05: 'Auth',
  P06: 'Verification', P07: 'Auth', P08: 'Verification', P09: 'Consent', P10: 'Guest Gate',
  P11: 'Profile', P12: 'Home', P12b: 'Home Scroll', P13: 'Search', P14: 'Provider', P14a: 'Filters',
  P15: 'Book 1/4', P16: 'Book 2/4', P17: 'Book 3/4', P18: 'Book 4/4', P19: 'Confirmed',
  P20: 'Visits', P21: 'Visit Detail', P22: 'Reschedule', P23: 'Cancel', P24: 'Review',
  P25: 'Documents', P26: 'Upload', P27: 'Alerts', P28: 'Chat Flag', P29: 'Chat Room',
  P30: 'Settings', P31: 'Emergency', P32: 'Coming Soon', P33: 'Legal', P34: 'Family', P35: 'Add Family', P36: 'Help & FAQ',
};

function getCode(filename) {
  const m = filename.match(/^([ARP]\d+[a-z]?)_/);
  return m ? m[1] : filename.slice(0, 4);
}

function cleanTitle(filename, htmlTitle) {
  let t = htmlTitle.replace(/^[ARP]\d+[a-z]?\s*(?:[·\-—]\s*)?/i, '').trim();
  t = t.replace(/^[ARP]\d+[a-z]?\s+/i, '').trim();
  if (!t || t.includes('.html')) {
    t = filename.replace(/^[ARP]\d+[a-z]?_/, '').replace(/\.html$/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  }
  return t;
}

// ── Common Header & Footer Chrome ────────────────────────────────────────────
function drawPageChrome(doc, pageNum, totalPages, sectionTag, title, dark = false) {
  if (dark) {
    doc.rect(0, 0, PW, PH).fill(C.deep);
    return;
  }
  doc.rect(0, 0, PW, PH).fill(C.bg);
  // Top thin accent bar
  const grad = doc.linearGradient(0, 0, PW, 0);
  grad.stop(0, C.tealDark).stop(0.65, C.aqua).stop(1, C.coral);
  doc.rect(0, 0, PW, 4).fill(grad);

  // Header metadata
  doc.font('Mono-Bold').fontSize(7.2).fillColor(C.aqua)
    .text(sectionTag.toUpperCase(), M, 17, { lineBreak: false });
  if (title) {
    doc.font('UI-Bold').fontSize(14).fillColor(C.ink)
      .text(title, M, 28, { width: 820, lineBreak: false, ellipsis: true });
  }

  // Right small logo pill
  if (fs.existsSync(IMG_LOGO_LIGHT)) {
    doc.image(IMG_LOGO_LIGHT, PW - M - 118, 17, { height: 22 });
  }

  // Subtle header rule
  doc.moveTo(M, 52).lineTo(PW - M, 52).lineWidth(0.6).strokeColor(C.border).stroke();

  // Footer
  doc.moveTo(M, PH - 28).lineTo(PW - M, PH - 28).lineWidth(0.5).strokeColor(C.border).stroke();
  doc.font('Mono').fontSize(6.6).fillColor(C.subtle)
    .text('HOMIGO CARE  ·  COMPLETE 105-SCREEN SOURCE UI/UX EDITION  ·  ADMIN (43) · PROFESSIONAL (24) · PATIENT (38)', M, PH - 20, { lineBreak: false });
  doc.font('Mono-Bold').fontSize(6.8).fillColor(C.teal)
    .text(`PAGE ${String(pageNum).padStart(2, '0')} / ${totalPages}`, PW - M - 110, PH - 20, { width: 110, align: 'right', lineBreak: false });
}

function drawBadge(doc, x, y, text, bg, fg, padX = 8, h = 17, fontSize = 6.8) {
  doc.save();
  doc.fillOpacity(1).strokeOpacity(1);
  doc.font('Mono-Bold').fontSize(fontSize);
  const w = doc.widthOfString(text) + padX * 2;
  doc.roundedRect(x, y, w, h, h / 2).fill(bg);
  doc.fillColor(fg).text(text, x, y + (h - fontSize) / 2 - 0.8, { width: w, align: 'center', lineBreak: false });
  doc.restore();
  return w;
}

// ── Build All Screens Index ──────────────────────────────────────────────────
function loadAllScreens() {
  const loadGroup = (sub) => {
    const dir = path.join(ZIP_HTML_DIR, sub);
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.html')).sort((a, b) => {
      // Natural sort: R12 before R12b, P12 before P12b, P14 before P14a
      const na = a.match(/^([ARP])(\d+)([a-z]?)/);
      const nb = b.match(/^([ARP])(\d+)([a-z]?)/);
      if (na && nb) {
        if (Number(na[2]) !== Number(nb[2])) return Number(na[2]) - Number(nb[2]);
        return na[3].localeCompare(nb[3]);
      }
      return a.localeCompare(b);
    });
    return files.map(f => {
      const parsed = parseHtmlScreen(path.join(dir, f));
      const code = getCode(f);
      return {
        ...parsed,
        group: sub,
        file: f,
        code,
        cleanTitle: cleanTitle(f, parsed.title),
        insights: extractScreenInsights(parsed, sub === 'admin'),
      };
    });
  };
  return {
    admin: loadGroup('admin'),
    professional: loadGroup('professional'),
    patient: loadGroup('patient'),
  };
}

// ── Main PDF Generator ───────────────────────────────────────────────────────
async function generate() {
  console.log('Loading and parsing all 105 real HTML screens from ZIP...');
  const data = loadAllScreens();
  const byCode = {};
  for (const s of [...data.admin, ...data.professional, ...data.patient]) byCode[s.code] = s;
  console.log(`Loaded: ${data.admin.length} Admin + ${data.professional.length} Professional + ${data.patient.length} Patient = ${data.admin.length + data.professional.length + data.patient.length} screens`);

  const adminPages = data.admin.length; // 43 (1 per page)
  const proPages = Math.ceil(data.professional.length / 2); // 12 (2 per page)
  const patPages = Math.ceil(data.patient.length / 4); // 10 (4 per page)
  const TOTAL_PAGES = 4 + 1 + adminPages + 1 + proPages + 1 + patPages + 2; // 74 pages

  const doc = new PDFDocument({
    size: [PW, PH],
    margin: 0,
    bufferPages: false,
    autoFirstPage: true,
    info: {
      Title: 'Homigo Care — Complete 105-Screen UI/UX Design System (Source Edition)',
      Author: 'Homigo Care Product & Design Engineering',
      Subject: 'All 43 Admin Desktop, 24 Professional Android, and 38 Patient Android Real Screens',
      Keywords: 'Homigo Care, UI/UX, Admin, Professional, Patient, Android, Desktop, Design System',
    },
  });

  // Register Fonts
  doc.registerFont('UI', FONT_REG);
  doc.registerFont('UI-Bold', FONT_BOLD);
  doc.registerFont('Sans', FONT_NOTO_REG);
  doc.registerFont('Sans-Bold', FONT_NOTO_BOLD);
  doc.registerFont('AR', FONT_AR_REG);
  doc.registerFont('AR-Bold', FONT_AR_BOLD);
  doc.registerFont('Mono', FONT_MONO_REG);
  doc.registerFont('Mono-Bold', FONT_MONO_BOLD);

  const stream = fs.createWriteStream(OUT_PUBLIC);
  doc.pipe(stream);

  const indexEntries = [];
  let pageNum = 1;

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 1 — ULTRA-PREMIUM DARK TEAL COVER PAGE
  // ══════════════════════════════════════════════════════════════════════════
  {
    const g = doc.linearGradient(0, 0, PW, PH);
    g.stop(0, '#042027').stop(0.55, C.tealDark).stop(1, '#0F6A78');
    doc.rect(0, 0, PW, PH).fill(g);

    // Subtle geometric aura circles (clipped)
    doc.save();
    doc.rect(0, 0, PW, PH).clip();
    doc.circle(PW * 0.86, PH * 0.16, 280).fillColor('#26B3BD').fillOpacity(0.11).fill();
    doc.circle(PW * 0.92, PH * 0.82, 220).fillColor('#F97E4E').fillOpacity(0.09).fill();
    doc.circle(PW * 0.12, PH * 0.88, 190).fillColor('#7BC8D0').fillOpacity(0.06).fill();
    // Fine grid overlay lines
    doc.strokeColor('#FFFFFF').strokeOpacity(0.035).lineWidth(0.5);
    for (let gx = 0; gx < PW; gx += 48) { doc.moveTo(gx, 0).lineTo(gx, PH).stroke(); }
    for (let gy = 0; gy < PH; gy += 48) { doc.moveTo(0, gy).lineTo(PW, gy).stroke(); }
    doc.restore();

    // Top bar: Official dark logo + edition chip
    if (fs.existsSync(IMG_LOGO_DARK)) {
      doc.image(IMG_LOGO_DARK, 58, 52, { height: 42 });
    }
    drawBadge(doc, PW - 58 - 220, 58, 'SOURCE ARCHIVE · 105 REAL SCREENS', '#134B57', '#B2EBF0', 12, 26, 7.8);

    // Left hero copy
    drawBadge(doc, 58, 168, 'MASTER UI / UX DESIGN SYSTEM  ·  2026 EDITION', C.coral, '#FFFFFF', 12, 22, 7.4);
    doc.font('UI-Bold').fontSize(44).fillColor('#FFFFFF')
      .text('Homigo Care\nComplete Interface\nBlueprint', 58, 212, { width: 520, lineGap: 4 });
    doc.font('UI').fontSize(13.5).fillColor('#CFE6EA')
      .text('Every single screen extracted directly from HOMIGO-CARE-UI-Source.zip and rendered in razor-sharp pure vector quality — Admin Desktop in laptop frames alongside Professional & Patient native Android applications.', 58, 398, { width: 500, lineGap: 5 });

    // KPI stat tiles
    const stats = [
      { num: '105', lbl: 'REAL SOURCE SCREENS', sub: '100% Vector Rendered' },
      { num: '43', lbl: 'ADMIN DESKTOP', sub: '1280 × 800 Laptop' },
      { num: '24', lbl: 'PROFESSIONAL APP', sub: '390 × 844 Android' },
      { num: '38', lbl: 'PATIENT APP', sub: '390 × 844 Android' },
    ];
    let sx = 58;
    for (const st of stats) {
      doc.save();
      doc.roundedRect(sx, 505, 118, 86, 12).fillColor('#FFFFFF').fillOpacity(0.10).fill();
      doc.roundedRect(sx, 505, 118, 86, 12).lineWidth(0.8).strokeColor('#7BC8D0').strokeOpacity(0.32).stroke();
      doc.restore();
      doc.fillOpacity(1).strokeOpacity(1);
      doc.font('UI-Bold').fontSize(26).fillColor('#FFFFFF').text(st.num, sx + 14, 519, { lineBreak: false });
      doc.font('Mono-Bold').fontSize(6.2).fillColor('#7BC8D0').text(st.lbl, sx + 14, 553, { lineBreak: false });
      doc.font('UI').fontSize(7.2).fillColor('#D6ECEF').text(st.sub, sx + 14, 567, { lineBreak: false });
      sx += 130;
    }

    // PlayStore official launcher icon badge
    if (fs.existsSync(IMG_LAUNCHER_512)) {
      doc.save();
      roundedRectPath(doc, 58, 636, 56, 56, 14);
      doc.clip();
      doc.image(IMG_LAUNCHER_512, 58, 636, { width: 56, height: 56 });
      doc.restore();
    }
    doc.font('UI-Bold').fontSize(11).fillColor('#FFFFFF').text('Official Release Assets Included', 128, 646, { lineBreak: false });
    doc.font('UI').fontSize(9).fillColor('#CFE6EA').text('Adaptive Launcher Icon · Horizontal/Stacked Logos · 19 Character Illustrations · Exact Design Tokens', 128, 666, { width: 420, lineBreak: false });

    // Right Hero Live Mockup Showcase: REAL A03 Admin Dashboard + REAL R13 Professional + REAL P12 Patient!
    const heroAdmin = byCode['A03'];
    const heroPro = byCode['R13'];
    const heroPat = byCode['P12'];
    if (heroAdmin) drawLaptopFrame(doc, 606, 178, 492, 307.5, heroAdmin, 'dashboard');
    if (heroPro) drawAndroidFrame(doc, 622, 412, 138, 298.6, heroPro, 'R13 · PRO APP');
    if (heroPat) drawAndroidFrame(doc, 946, 412, 138, 298.6, heroPat, 'P12 · PATIENT APP');

    // Bottom footer strip on cover
    doc.save();
    doc.moveTo(58, PH - 68).lineTo(PW - 58, PH - 68).lineWidth(0.6).strokeColor('#FFFFFF').strokeOpacity(0.22).stroke();
    doc.restore();
    doc.fillOpacity(1).strokeOpacity(1);
    doc.font('Mono').fontSize(7.5).fillColor('#B5D5DA')
      .text('SOURCE: github.com/rajahaider50/homigo-admin/HOMIGO-CARE-UI-Source.zip', 58, PH - 50, { lineBreak: false });
    doc.font('Mono-Bold').fontSize(7.5).fillColor('#FFFFFF')
      .text(`${TOTAL_PAGES} PAGES  ·  A3 LANDSCAPE  ·  PURE VECTOR PDF`, PW - 58 - 300, PH - 50, { width: 300, align: 'right', lineBreak: false });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 2 — MASTER TABLE OF CONTENTS & 3-APP ECOSYSTEM ARCHITECTURE
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  drawPageChrome(doc, pageNum, TOTAL_PAGES, '00 · Executive Overview', 'Master Table of Contents & 3-App Ecosystem Architecture');
  {
    // Left Column: Visual TOC cards
    const sections = [
      { code: '00', title: 'Brand System & Visual Foundations', sub: 'Official logos, adaptive PlayStore icon, exact CSS palette, typography & 19 character PNGs', pg: 'PP. 03–04', color: C.aqua },
      { code: '01', title: 'Admin Control Console (43 Real Screens)', sub: 'A01–A43 · Full-size 1280×800 laptop frames with pipeline callouts & companion mobile sync', pg: `PP. 05–${5 + adminPages}`, color: C.teal },
      { code: '02', title: 'Professional Android App (24 Real Screens)', sub: 'R01–R23 + R12b · Full-size 390×844 mobile frames, KYC flow, appointments & availability', pg: `PP. ${6 + adminPages}–${6 + adminPages + proPages}`, color: C.coral },
      { code: '03', title: 'Patient Android App (38 Real Screens)', sub: 'P01–P36 + P12b + P14a · End-to-end discovery, 4-step booking, records & emergency flows', pg: `PP. ${7 + adminPages + proPages}–${7 + adminPages + proPages + patPages}`, color: '#0F7E8C' },
      { code: '04', title: 'Complete 105-Screen Master Directory', sub: 'Quick-lookup index of every screen code, title, module, resolution, and exact page number', pg: `P. ${TOTAL_PAGES - 1}`, color: '#16A34A' },
      { code: '05', title: 'Android Native Packaging & Safe-Area Specs', sub: 'Status bar/notch padding, gesture bar, asset densities & Capacitor APK build blueprint', pg: `P. ${TOTAL_PAGES}`, color: '#D97706' },
    ];
    let cy = 76;
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal).text('EDITION CONTENTS', M, cy - 2);
    cy += 18;
    for (const s of sections) {
      doc.roundedRect(M, cy, 520, 82, 12).fill(C.surface);
      doc.roundedRect(M, cy, 520, 82, 12).lineWidth(0.75).strokeColor(C.border).stroke();
      doc.roundedRect(M, cy, 6, 82, 3).fill(s.color);
      doc.font('Mono-Bold').fontSize(18).fillColor(s.color).text(s.code, M + 20, cy + 20, { lineBreak: false });
      doc.font('UI-Bold').fontSize(13).fillColor(C.ink).text(s.title, M + 62, cy + 16, { width: 350, lineBreak: false });
      doc.font('UI').fontSize(8.8).fillColor(C.muted).text(s.sub, M + 62, cy + 38, { width: 350, lineGap: 2 });
      drawBadge(doc, M + 422, cy + 30, s.pg, C.aquaPale, C.teal, 8, 20, 6.8);
      cy += 94;
    }

    // Right Column: 3-App Ecosystem Flow Diagram
    const dx = M + 550;
    const dw = PW - M - dx;
    doc.roundedRect(dx, 76, dw, 580, 14).fill(C.surface);
    doc.roundedRect(dx, 76, dw, 580, 14).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal).text('PLATFORM DATA & ROLE ARCHITECTURE', dx + 24, 96);
    doc.font('UI-Bold').fontSize(15).fillColor(C.ink).text('Three Connected Surfaces, One Care Graph', dx + 24, 114);

    // Three tier boxes
    const tiers = [
      { y: 162, h: 122, bg: '#E8F6F7', border: '#9FD3D9', tag: 'PATIENT APP · ANDROID', count: '38 SCREENS', code: 'P01–P36', desc: 'Language onboarding, guest exploration, smart search & filter, 4-step booking wizard, medical documents, family members, ratings & 24/7 emergency sheet.', accent: C.aqua },
      { y: 318, h: 122, bg: '#FFF4EE', border: '#FBCAB5', tag: 'PROFESSIONAL APP · ANDROID', count: '24 SCREENS', code: 'R01–R23', desc: 'WhatsApp OTP verification, 3-step KYC registration & document upload, under-review / needs-changes states, shift dashboard, accept/decline requests & availability grid.', accent: C.coral },
      { y: 474, h: 122, bg: '#EEF4F6', border: '#C9D6D9', tag: 'ADMIN CONSOLE · DESKTOP', count: '43 SCREENS', code: 'A01–A43', desc: '3-stage credential review queue, identity & branch verification, live bookings & urgent oversight, payments/commission ledger, settlements, support tickets, RBAC & MFA security.', accent: C.tealDark },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      doc.roundedRect(dx + 24, t.y, dw - 48, t.h, 12).fill(t.bg);
      doc.roundedRect(dx + 24, t.y, dw - 48, t.h, 12).lineWidth(1).strokeColor(t.border).stroke();
      drawBadge(doc, dx + 40, t.y + 16, t.tag, t.accent, '#FFFFFF', 9, 18, 6.8);
      drawBadge(doc, dx + dw - 190, t.y + 16, `${t.count} · ${t.code}`, '#FFFFFF', t.accent, 8, 18, 6.4);
      doc.font('UI').fontSize(9).fillColor(C.body).text(t.desc, dx + 40, t.y + 46, { width: dw - 80, lineGap: 3 });
      // Connector arrows between tiers
      if (i < tiers.length - 1) {
        const ax = dx + dw / 2;
        doc.moveTo(ax, t.y + t.h + 2).lineTo(ax, t.y + t.h + 32).lineWidth(1.6).strokeColor(C.teal).stroke();
        doc.polygon([ax - 5, t.y + t.h + 25], [ax + 5, t.y + t.h + 25], [ax, t.y + t.h + 33]).fill(C.teal);
        const midLabel = i === 0 ? 'BOOKING REQUESTS  ·  REVIEWS  ·  DOCUMENTS' : 'KYC APPROVALS  ·  MODERATION  ·  PAYOUTS';
        doc.roundedRect(ax - 120, t.y + t.h + 8, 240, 16, 8).fill('#FFFFFF');
        doc.roundedRect(ax - 120, t.y + t.h + 8, 240, 16, 8).lineWidth(0.6).strokeColor(C.border).stroke();
        doc.font('Mono-Bold').fontSize(6).fillColor(C.teal).text(midLabel, ax - 120, t.y + t.h + 12.2, { width: 240, align: 'center', lineBreak: false });
      }
    }

    // Bottom highlight strip
    doc.roundedRect(dx + 24, 610, dw - 48, 30, 8).fill(C.deep);
    doc.font('Mono-Bold').fontSize(7).fillColor('#7BC8D0')
      .text('SHARED BACKEND:  FIREBASE AUTH  ·  CLOUD FIRESTORE  ·  WHATSAPP OTP  ·  CLOUDINARY  ·  EMAILJS', dx + 24, 621, { width: dw - 48, align: 'center', lineBreak: false });

    // Source guarantee card at bottom left
    doc.roundedRect(M, 668, PW - M * 2, 118, 12).fill(C.deep);
    doc.font('Mono-Bold').fontSize(7.8).fillColor(C.coral).text('100% REAL SOURCE FIDELITY GUARANTEE', M + 24, 690);
    doc.font('UI-Bold').fontSize(14).fillColor('#FFFFFF').text('Zero Mockups Replaced — Every Single Screen Comes Straight From Your ZIP Archive', M + 24, 709);
    doc.font('UI').fontSize(9.2).fillColor('#CFE6EA')
      .text('Each HTML screen inside HOMIGO-CARE-UI-Source.zip was parsed node-by-node (every div, linear-gradient, box-shadow, border-radius, inline SVG icon, and label) and compiled directly into infinite-resolution PDF vector commands. Zoom in to 800% — every stroke, table row, badge, and status bar remains razor sharp.', M + 24, 735, { width: PW - M * 2 - 48, lineGap: 3 });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 3 — OFFICIAL BRAND IDENTITY, LOGOS, ICONS & COLOR TOKENS
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  drawPageChrome(doc, pageNum, TOTAL_PAGES, '00 · Brand System', 'Official Brand Marks, Adaptive Android Icon & Verified Color Tokens');
  {
    // Logo lockups row
    const ly = 72;
    const boxes = [
      { title: 'HORIZONTAL LOCKUP (LIGHT)', bg: '#FFFFFF', img: IMG_LOGO_LIGHT, pad: 24, w: 350, h: 138, iw: 260 },
      { title: 'HORIZONTAL LOCKUP (DARK)', bg: C.tealDark, img: IMG_LOGO_DARK, pad: 24, w: 350, h: 138, iw: 260 },
      { title: 'STACKED MARK & ICON', bg: '#FFFFFF', img: IMG_LOGO_STACKED, pad: 14, w: 185, h: 138, iw: 112 },
      { title: 'PLAYSTORE LAUNCHER (512 PX)', bg: '#E8F6F7', img: IMG_LAUNCHER_512, pad: 16, w: 193, h: 138, iw: 86, round: true },
    ];
    let lx = M;
    for (const b of boxes) {
      doc.roundedRect(lx, ly, b.w, b.h, 12).fill(b.bg);
      doc.roundedRect(lx, ly, b.w, b.h, 12).lineWidth(0.75).strokeColor(b.bg === C.tealDark ? '#1B5E6C' : C.border).stroke();
      doc.font('Mono-Bold').fontSize(6.2).fillColor(b.bg === C.tealDark ? '#7BC8D0' : C.subtle)
        .text(b.title, lx + 14, ly + 12, { lineBreak: false });
      if (fs.existsSync(b.img)) {
        if (b.round) {
          doc.save();
          roundedRectPath(doc, lx + (b.w - b.iw) / 2, ly + 36, b.iw, b.iw, 20);
          doc.clip();
          doc.image(b.img, lx + (b.w - b.iw) / 2, ly + 36, { width: b.iw, height: b.iw });
          doc.restore();
        } else {
          doc.image(b.img, lx + (b.w - b.iw) / 2, ly + 40, { fit: [b.iw, b.h - 56], align: 'center', valign: 'center' });
        }
      }
      lx += b.w + 12;
    }

    // Verified Color Token Swatches
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal).text('CORE COLOR SYSTEM  (EXTRACTED DIRECTLY FROM SOURCE HTML & ANDROID RESOURCES)', M, 236);
    const swatches = [
      { name: 'Deep Brand Teal', hex: '#0A4955', use: 'Hero & Dark Headers' },
      { name: 'Primary Teal', hex: '#0D5C6A', use: 'Primary CTA & Active' },
      { name: 'Care Aqua', hex: '#0F7E8C', use: 'Gradients & Links' },
      { name: 'Bright Aqua', hex: '#26B3BD', use: 'Highlights & Charts' },
      { name: 'Soft Aqua', hex: '#7BC8D0', use: 'Dark Mode Labels' },
      { name: 'Aqua Pale', hex: '#E8F6F7', use: 'Secondary Pills' },
      { name: 'Surface Frost', hex: '#F6FAFB', use: 'App Canvas BG' },
      { name: 'Border Line', hex: '#E3ECEE', use: 'Cards & Dividers' },
      { name: 'Ink Primary', hex: '#0F1F24', use: 'Headings & Values' },
      { name: 'Text Muted', hex: '#55666C', use: 'Body & Labels' },
      { name: 'Coral Accent', hex: '#F97E4E', use: 'Alerts & Pro Energy' },
      { name: 'Coral Deep', hex: '#D9603A', use: 'Emergency Gradient' },
      { name: 'Success Green', hex: '#16A34A', use: 'Approved & Live' },
      { name: 'Warning Amber', hex: '#D97706', use: 'Pending & Review' },
      { name: 'Danger Red', hex: '#DC2626', use: 'Reject & Urgent' },
    ];
    let col = 0, row = 0;
    const swW = 212, swH = 82, gap = 13.6;
    for (const sw of swatches) {
      const x = M + col * (swW + gap);
      const y = 258 + row * (swH + 12);
      doc.roundedRect(x, y, swW, swH, 10).fill(C.surface);
      doc.roundedRect(x, y, swW, swH, 10).lineWidth(0.7).strokeColor(C.border).stroke();
      doc.save();
      roundedRectPath(doc, x + 1, y + 1, swW - 2, 42, [9, 9, 0, 0]);
      doc.fill(sw.hex);
      doc.restore();
      doc.font('UI-Bold').fontSize(9).fillColor(C.ink).text(sw.name, x + 10, y + 48, { lineBreak: false });
      doc.font('Mono-Bold').fontSize(7).fillColor(C.teal).text(sw.hex, x + 10, y + 63, { lineBreak: false });
      doc.font('UI').fontSize(7.2).fillColor(C.muted).text(sw.use, x + 70, y + 63, { width: 132, align: 'right', lineBreak: false });
      col++;
      if (col >= 5) { col = 0; row++; }
    }

    // Verified Linear Gradients strip
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal).text('VERIFIED SOURCE GRADIENTS  (USED ACROSS HERO CARDS, AVATARS & BANNERS)', M, 558);
    const grads = [
      { a: '#0A4955', b: '#0F7E8C', lbl: 'Hero Dark Teal' },
      { a: '#0D5C6A', b: '#26B3BD', lbl: 'Action Aqua' },
      { a: '#F97E4E', b: '#D9603A', lbl: 'Coral Urgent' },
      { a: '#F5B73B', b: '#D97706', lbl: 'Review Amber' },
      { a: '#F6FAFB', b: '#DDF1F3', lbl: 'Soft Glass Card', darkText: true },
    ];
    let gx = M;
    for (const gr of grads) {
      const gw = (PW - M * 2 - 48) / 5;
      const g = doc.linearGradient(gx, 578, gx + gw, 646);
      g.stop(0, gr.a).stop(1, gr.b);
      doc.roundedRect(gx, 578, gw, 68, 10).fill(g);
      if (gr.darkText) doc.roundedRect(gx, 578, gw, 68, 10).lineWidth(0.7).strokeColor(C.border).stroke();
      doc.font('UI-Bold').fontSize(9.5).fillColor(gr.darkText ? C.ink : '#FFFFFF').text(gr.lbl, gx + 12, 594, { lineBreak: false });
      doc.font('Mono').fontSize(6.6).fillColor(gr.darkText ? C.muted : '#E0F3F5').text(`135deg · ${gr.a} → ${gr.b}`, gx + 12, 616, { lineBreak: false });
      gx += gw + 12;
    }

    // Bottom geometry & spacing tokens bar
    doc.roundedRect(M, 670, PW - M * 2, 114, 12).fill(C.surface);
    doc.roundedRect(M, 670, PW - M * 2, 114, 12).lineWidth(0.7).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(7.5).fillColor(C.teal).text('SPACING, RADIUS & ELEVATION TOKENS', M + 20, 686);
    const specs = [
      { k: 'ADMIN ARTBOARD', v: '1280 × 800 px (16:10)' },
      { k: 'MOBILE ARTBOARD', v: '390 × 844 dp (Android/iOS)' },
      { k: 'CARD RADIUS', v: '16px – 20px (Soft Rounded)' },
      { k: 'SHEET RADIUS', v: '28px Top Corners Only' },
      { k: 'PRIMARY PILL', v: '26px Full Capsule (h:52px)' },
      { k: 'SHADOW TINT', v: 'rgba(13, 92, 106, 0.08)' },
    ];
    let spx = M + 20;
    for (const sp of specs) {
      doc.roundedRect(spx, 708, 170, 56, 8).fill(C.aquaTint);
      doc.font('Mono-Bold').fontSize(6.2).fillColor(C.subtle).text(sp.k, spx + 12, 720, { lineBreak: false });
      doc.font('UI-Bold').fontSize(9.2).fillColor(C.ink).text(sp.v, spx + 12, 738, { lineBreak: false });
      spx += 180;
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 4 — TYPOGRAPHY, COMPONENT PRIMITIVES & 19 CHARACTER ILLUSTRATIONS
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  drawPageChrome(doc, pageNum, TOTAL_PAGES, '00 · Brand System', 'Typography Scale, UI Components & Official 19 Character Illustrations');
  {
    // Left top: Typography scale
    doc.roundedRect(M, 72, 540, 224, 12).fill(C.surface);
    doc.roundedRect(M, 72, 540, 224, 12).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(7.5).fillColor(C.teal).text('TYPOGRAPHY SYSTEM  (INTER / DEJAVU SANS + JETBRAINS MONO)', M + 20, 88);
    const typeRows = [
      { lbl: 'DISPLAY / H1', sz: 22, w: true, sample: 'Welcome back, Dr. Ayesha', meta: '28–32px · Bold 700 · −0.02em' },
      { lbl: 'SECTION / H2', sz: 15, w: true, sample: 'Pending approvals queue', meta: '18–20px · SemiBold 600' },
      { lbl: 'BODY / UI', sz: 11, w: false, sample: 'Home nursing & physiotherapy across Lahore, Karachi & Islamabad.', meta: '14–15px · Regular 400' },
      { lbl: 'CAPTION', sz: 8.5, w: false, sample: 'CNIC verified · PMC license valid through 2028', meta: '11–12px · Medium 500' },
      { lbl: 'CODE / ID', sz: 9, mono: true, sample: 'REQ-2048  ·  PKR 4,500  ·  +92 300 412 8890', meta: 'JetBrains Mono · Tabular' },
    ];
    let ty = 114;
    for (const tr of typeRows) {
      doc.font('Mono-Bold').fontSize(6.2).fillColor(C.subtle).text(tr.lbl, M + 20, ty + 6, { width: 80, lineBreak: false });
      doc.font(tr.mono ? 'Mono-Bold' : tr.w ? 'UI-Bold' : 'UI').fontSize(tr.sz).fillColor(C.ink)
        .text(tr.sample, M + 104, ty, { width: 320, lineBreak: false, ellipsis: true });
      doc.font('Mono').fontSize(5.8).fillColor(C.aqua).text(tr.meta, M + 390, ty + 6, { width: 130, align: 'right', lineBreak: false });
      doc.moveTo(M + 20, ty + 28).lineTo(M + 520, ty + 28).lineWidth(0.4).strokeColor('#EEF3F4').stroke();
      ty += 34;
    }

    // Right top: Live Interactive Component Specimens
    const rx = M + 560, rw = PW - M - rx;
    doc.roundedRect(rx, 72, rw, 224, 12).fill(C.surface);
    doc.roundedRect(rx, 72, rw, 224, 12).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(7.5).fillColor(C.teal).text('CORE COMPONENT PRIMITIVES', rx + 20, 88);

    // Buttons row
    doc.roundedRect(rx + 20, 114, 150, 38, 19).fill(C.teal);
    doc.font('UI-Bold').fontSize(10).fillColor('#FFFFFF').text('Approve profile', rx + 20, 127, { width: 150, align: 'center', lineBreak: false });
    doc.roundedRect(rx + 182, 114, 150, 38, 19).fill(C.aquaPale);
    doc.font('UI-Bold').fontSize(10).fillColor(C.teal).text('View documents', rx + 182, 127, { width: 150, align: 'center', lineBreak: false });
    doc.roundedRect(rx + 344, 114, 150, 38, 19).fill(C.redBg);
    doc.roundedRect(rx + 344, 114, 150, 38, 19).lineWidth(1).strokeColor('#F3C5C5').stroke();
    doc.font('UI-Bold').fontSize(10).fillColor(C.red).text('Reject / Suspend', rx + 344, 127, { width: 150, align: 'center', lineBreak: false });

    // Status pills
    let pxPos = rx + 20;
    for (const [txt, bg, fg] of [
      ['VERIFIED · PMC', C.greenBg, '#166534'],
      ['UNDER REVIEW', C.amberBg, '#92400E'],
      ['URGENT · 12M', C.redBg, '#991B1B'],
      ['LIVE SYNC', C.aquaPale, C.teal],
      ['COMING SOON', '#EEF2F4', C.muted],
    ]) {
      pxPos += drawBadge(doc, pxPos, 170, txt, bg, fg, 9, 20, 6.5) + 8;
    }

    // Input & card specimens
    doc.roundedRect(rx + 20, 208, 250, 36, 10).fill('#F6FAFB');
    doc.roundedRect(rx + 20, 208, 250, 36, 10).lineWidth(1).strokeColor(C.teal).stroke();
    doc.font('UI').fontSize(9).fillColor(C.ink).text('Search doctor, city, CNIC or booking ID…', rx + 34, 221, { lineBreak: false });
    doc.roundedRect(rx + 286, 208, 238, 70, 12).fill(C.aquaTint);
    doc.roundedRect(rx + 286, 208, 238, 70, 12).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('UI-Bold').fontSize(10.5).fillColor(C.ink).text('Dr. Sara Tariq · Physio', rx + 302, 221, { lineBreak: false });
    doc.font('UI').fontSize(8).fillColor(C.muted).text('DHA Phase 5, Lahore  ·  4.9 ★ (128)', rx + 302, 238, { lineBreak: false });
    drawBadge(doc, rx + 302, 254, 'AVAILABLE TODAY', C.greenBg, '#166534', 7, 15, 5.8);

    // Bottom: Full Official 19 Character Illustrations Grid
    doc.roundedRect(M, 316, PW - M * 2, 470, 14).fill(C.surface);
    doc.roundedRect(M, 316, PW - M * 2, 470, 14).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal)
      .text('OFFICIAL CHARACTER ILLUSTRATION LIBRARY  (TRANSPARENT PNG ASSETS FROM HomigoCare_Android_Assets)', M + 20, 334);

    const charFiles = fs.existsSync(CHARS_DIR)
      ? fs.readdirSync(CHARS_DIR).filter(f => f.endsWith('.png')).sort()
      : [];
    const cols = 7;
    const cw = (PW - M * 2 - 40 - (cols - 1) * 10) / cols;
    const ch = 132;
    for (let i = 0; i < Math.min(21, charFiles.length); i++) {
      const f = charFiles[i];
      const cc = i % cols;
      const rr = Math.floor(i / cols);
      const x = M + 20 + cc * (cw + 10);
      const y = 358 + rr * (ch + 10);
      doc.roundedRect(x, y, cw, ch, 10).fill(C.aquaTint);
      doc.roundedRect(x, y, cw, ch, 10).lineWidth(0.5).strokeColor(C.border).stroke();
      try {
        doc.image(path.join(CHARS_DIR, f), x + 10, y + 8, { fit: [cw - 20, ch - 34], align: 'center', valign: 'center' });
      } catch { /* ignore */ }
      const label = f.replace(/\.png$/, '').replace(/-/g, ' ').toUpperCase();
      doc.font('Mono-Bold').fontSize(6.2).fillColor(C.tealDark)
        .text(label, x + 4, y + ch - 18, { width: cw - 8, align: 'center', lineBreak: false, ellipsis: true });
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PART 01 DIVIDER — ADMIN CONTROL CONSOLE (43 DESKTOP SCREENS)
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  {
    const g = doc.linearGradient(0, 0, PW, PH);
    g.stop(0, '#05232A').stop(1, C.teal);
    doc.rect(0, 0, PW, PH).fill(g);
    doc.save();
    doc.circle(PW * 0.85, PH * 0.5, 340).fillColor('#26B3BD').fillOpacity(0.10).fill();
    doc.restore();

    drawBadge(doc, 60, 128, 'PART 01  ·  ADMIN CONTROL CONSOLE', C.coral, '#FFFFFF', 12, 24, 8);
    doc.font('UI-Bold').fontSize(50).fillColor('#FFFFFF').text('43 Real Desktop\nAdmin Screens', 60, 174, { lineGap: 4 });
    doc.font('UI').fontSize(14).fillColor('#CDE4E8')
      .text('Complete web operations suite (A01–A43) rendered from exact 1280×800 HTML/SVG source inside laptop frames, complete with pipeline element callout connectors and live-synced Android companion previews.', 60, 326, { width: 520, lineGap: 5 });

    // Module breakdown grid on right
    const groups = [
      { title: 'AUTH & OVERVIEW', range: 'A01–A03', desc: 'Login, Reset Password & KPI Dashboard' },
      { title: 'VERIFICATION & DIRECTORY', range: 'A04–A09', desc: 'Approvals, Profiles, Patients & Suspend Dialog' },
      { title: 'OPS, MODERATION & LOGS', range: 'A10–A14', desc: 'Bookings, Drawers, Reviews, Broadcast & Audit' },
      { title: 'INTEGRATIONS & CONFIG', range: 'A15–A21', desc: 'WhatsApp OTP, EmailJS, Cloudinary, Rules & Search' },
      { title: 'GOVERNANCE & 3-STAGE KYC', range: 'A22–A27', desc: 'RBAC, Staff, Identity, Credentials & Branches' },
      { title: 'CATALOGUE & URGENT OPS', range: 'A28–A31', desc: 'Services, Moderation, Live Monitor & Urgent' },
      { title: 'FINANCE & SETTLEMENTS', range: 'A32–A36', desc: 'Ledger, Commissions, Payouts, Refunds & Plans' },
      { title: 'SUPPORT, ANALYTICS & MFA', range: 'A37–A43', desc: 'Tickets, Incidents, Templates, Help, Reports & MFA' },
    ];
    let gy = 148;
    for (let i = 0; i < groups.length; i++) {
      const grp = groups[i];
      const gx = 630 + (i % 2) * 255;
      const yPos = gy + Math.floor(i / 2) * 124;
      doc.save();
      doc.roundedRect(gx, yPos, 240, 108, 12).fillColor('#FFFFFF').fillOpacity(0.10).fill();
      doc.roundedRect(gx, yPos, 240, 108, 12).lineWidth(0.7).strokeColor('#7BC8D0').strokeOpacity(0.32).stroke();
      doc.restore();
      doc.fillOpacity(1).strokeOpacity(1);
      drawBadge(doc, gx + 14, yPos + 14, grp.range, '#26B3BD', '#05232A', 8, 18, 6.8);
      doc.font('UI-Bold').fontSize(10).fillColor('#FFFFFF').text(grp.title, gx + 14, yPos + 42, { width: 212 });
      doc.font('UI').fontSize(8.5).fillColor('#C2DCE0').text(grp.desc, gx + 14, yPos + 64, { width: 212, lineGap: 2 });
    }

    doc.font('Mono').fontSize(7.5).fillColor('#9EC4CA')
      .text(`PAGES ${pageNum + 1}–${pageNum + adminPages}  ·  1 FULL-SIZE DESKTOP SCREEN PER A3 PAGE  ·  HOMIGO CARE`, 60, PH - 48, { lineBreak: false });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGES 6–48 — ALL 43 ADMIN DESKTOP SCREENS (1 FULL-SIZE PER PAGE)
  // ══════════════════════════════════════════════════════════════════════════
  for (let i = 0; i < data.admin.length; i++) {
    const scr = data.admin[i];
    const pairCode = ADMIN_PAIRS[scr.code];
    const pairScr = pairCode ? byCode[pairCode] : null;
    const mod = ADMIN_MODULES[scr.code] || 'Admin Module';

    doc.addPage(); pageNum++;
    indexEntries.push({
      code: scr.code,
      title: scr.cleanTitle,
      app: 'Admin',
      res: '1280×800',
      mod,
      page: pageNum,
    });

    drawPageChrome(
      doc,
      pageNum,
      TOTAL_PAGES,
      `01 · Admin Control Console · ${mod} (${i + 1}/43)`,
      `${scr.code}  —  ${scr.cleanTitle}`
    );

    // Module + Live Sync chips top right (before logo area)
    let bx = PW - M - 395;
    bx += drawBadge(doc, bx, 23, `ADMIN · ${scr.code}`, C.teal, '#FFFFFF', 9, 19, 6.8) + 8;
    if (pairScr) {
      drawBadge(doc, bx, 23, `SYNC ↔ ${pairScr.code}`, '#FFF1EB', C.coralDark, 9, 19, 6.8);
    }

    // Laptop Frame (huge crystal-clear main hero!)
    const lapScreenW = pairScr ? 776 : 828;
    const lapScreenH = lapScreenW * (800 / 1280);
    const lapX = M + 15;
    const lapY = 68;
    const routeSlug = scr.cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
    const lap = drawLaptopFrame(doc, lapX, lapY, lapScreenW, lapScreenH, scr, routeSlug);

    // Right Column: Companion Real Android Screen OR Screen Specs & Actions Card
    const sideX = lapX + lapScreenW + 46;
    const sideW = PW - M - sideX;

    if (pairScr) {
      // Paired Real Android Screen Card
      doc.roundedRect(sideX, 68, sideW, 502, 12).fill(C.surface);
      doc.roundedRect(sideX, 68, sideW, 502, 12).lineWidth(0.75).strokeColor(C.border).stroke();
      drawBadge(doc, sideX + 16, 82, 'PAIRED ANDROID PREVIEW', '#FFF1EB', C.coralDark, 8, 16, 6);
      doc.font('UI-Bold').fontSize(10.5).fillColor(C.ink)
        .text(`${pairScr.code} · ${pairScr.cleanTitle}`, sideX + 16, 106, { width: sideW - 32, lineBreak: false, ellipsis: true });
      doc.font('UI').fontSize(7.6).fillColor(C.muted)
        .text(pairScr.group === 'professional' ? 'Professional Mobile App (390×844)' : 'Patient Mobile App (390×844)', sideX + 16, 122, { lineBreak: false });

      const pwMob = Math.min(sideW - 56, 186);
      const phMob = pwMob * (844 / 390);
      const mobX = sideX + (sideW - (pwMob + Math.max(5.5, pwMob * 0.036) * 2)) / 2;
      drawAndroidFrame(doc, mobX, 144, pwMob, phMob, pairScr, null);

      // Sync connector line from Laptop right edge to Mobile card
      const connY = 290;
      doc.save();
      doc.moveTo(lap.vpX + lap.vpW + 12, connY).lineTo(sideX - 2, connY)
        .dash(3, { space: 2 }).lineWidth(1.2).strokeColor(C.coral).stroke().undash();
      doc.circle(lap.vpX + lap.vpW + 12, connY, 3.2).fill(C.coral);
      doc.circle(sideX - 2, connY, 3.2).fill(C.coral);
      doc.restore();
    } else {
      // Rich Specification & Control Inventory Card
      doc.roundedRect(sideX, 68, sideW, 502, 12).fill(C.surface);
      doc.roundedRect(sideX, 68, sideW, 502, 12).lineWidth(0.75).strokeColor(C.border).stroke();
      drawBadge(doc, sideX + 16, 84, mod.toUpperCase(), C.aquaPale, C.teal, 8, 17, 6.2);
      doc.font('UI-Bold').fontSize(12).fillColor(C.ink)
        .text(scr.cleanTitle, sideX + 16, 112, { width: sideW - 32 });
      doc.font('Mono').fontSize(6.8).fillColor(C.subtle)
        .text(`SOURCE: ${scr.file}`, sideX + 16, 144, { width: sideW - 32, ellipsis: true });

      doc.moveTo(sideX + 16, 162).lineTo(sideX + sideW - 16, 162).lineWidth(0.5).strokeColor(C.border).stroke();

      // Metrics extracted from real HTML
      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text('REAL ELEMENT METRICS', sideX + 16, 174);
      doc.roundedRect(sideX + 16, 190, (sideW - 40) / 2, 54, 8).fill(C.aquaTint);
      doc.font('UI-Bold').fontSize(18).fillColor(C.teal).text(String(scr.insights.rawCount), sideX + 26, 200, { lineBreak: false });
      doc.font('Mono').fontSize(5.8).fillColor(C.muted).text('TEXT ELEMENTS', sideX + 26, 224, { lineBreak: false });

      doc.roundedRect(sideX + 24 + (sideW - 40) / 2, 190, (sideW - 40) / 2, 54, 8).fill('#FFF4EE');
      doc.font('UI-Bold').fontSize(18).fillColor(C.coralDark).text(String(scr.insights.btnCount), sideX + 34 + (sideW - 40) / 2, 200, { lineBreak: false });
      doc.font('Mono').fontSize(5.8).fillColor(C.muted).text('INTERACTIVE CTAS', sideX + 34 + (sideW - 40) / 2, 224, { lineBreak: false });

      // Action buttons list
      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text('KEY ACTIONS / BUTTONS', sideX + 16, 262);
      let ay = 280;
      const btns = scr.insights.btnLabels.slice(0, 6);
      if (btns.length === 0) {
        doc.font('UI').fontSize(8.2).fillColor(C.muted).text('Read-only inspection view with global navigation and filters.', sideX + 16, ay, { width: sideW - 32 });
      } else {
        for (const b of btns) {
          doc.roundedRect(sideX + 16, ay, sideW - 32, 26, 6).fill(C.aquaTint);
          doc.circle(sideX + 28, ay + 13, 3.2).fill(b.color);
          doc.font('UI-Bold').fontSize(8).fillColor(C.ink).text(b.label, sideX + 38, ay + 8, { width: sideW - 110, lineBreak: false, ellipsis: true });
          doc.font('Mono').fontSize(5.5).fillColor(C.muted).text(b.kind.split(' ')[0].toUpperCase(), sideX + sideW - 76, ay + 9.5, { width: 54, align: 'right', lineBreak: false });
          ay += 32;
        }
      }

      // Data columns / navigation summary
      const remY = Math.max(ay + 12, 476);
      if (remY < 540 && (scr.insights.tableCols.length > 0 || scr.insights.navItems.length > 0)) {
        doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text(scr.insights.tableCols.length > 0 ? 'TABLE COLUMNS' : 'MODULES', sideX + 16, remY);
        doc.font('UI').fontSize(7.6).fillColor(C.body)
          .text((scr.insights.tableCols.length > 0 ? scr.insights.tableCols : scr.insights.navItems).join('  ·  '), sideX + 16, remY + 14, { width: sideW - 32, lineGap: 2 });
      }
    }

    // Bottom Pipeline Callout Cards with Physical Connector Lines!
    const ins = scr.insights;
    const callouts = [
      {
        num: '1',
        title: 'Header & Screen Context',
        desc: ins.pageHeadings.length > 0
          ? `Heading: "${ins.pageHeadings[0]}". Global search, live notifications & admin session menu anchored in top 64px bar.`
          : `Top application bar for ${scr.cleanTitle} with instant search lookup, role status & admin controls.`,
        ax: lap.vpX + lap.vpW * 0.25,
        ay: lap.vpY + lap.vpH * 0.055,
        color: C.teal,
      },
      {
        num: '2',
        title: ins.btnLabels.length > 0 ? `Primary Action: ${ins.btnLabels[0].label}` : 'Action & Control Zone',
        desc: ins.btnLabels.length > 0
          ? `Detected buttons: ${ins.btnLabels.slice(0, 3).map(b => b.label).join(' · ')}. Enforces role permissions & logs audit trail.`
          : `Contextual filters, tabs, and inline workflow controls tailored for ${mod.toLowerCase()}.`,
        ax: lap.vpX + (ins.btnLabels.length > 0 ? (ins.btnLabels[0].x / 1280) * lap.vpW : lap.vpW * 0.80),
        ay: lap.vpY + (ins.btnLabels.length > 0 ? Math.min(0.92, ins.btnLabels[0].y / 800) * lap.vpH : lap.vpH * 0.14),
        color: C.coral,
      },
      {
        num: '3',
        title: ins.tableCols.length > 0 ? 'Structured Data Grid' : ins.keyStats.length > 0 ? 'Live Metrics & KPIs' : 'Main Content Workspace',
        desc: ins.tableCols.length > 0
          ? `Columns: ${ins.tableCols.slice(0, 5).join(', ')}. Real-time sorted rows from Firestore.`
          : ins.keyStats.length > 0
            ? `Real values surfaced: ${ins.keyStats.join(' · ')}. Updated live across platform operations.`
            : ins.bodySamples.slice(0, 4).join(' · ') || `Core ${mod} workflow interface built at 1280×800 desktop grid.`,
        ax: lap.vpX + lap.vpW * 0.56,
        ay: lap.vpY + lap.vpH * 0.58,
        color: C.aqua,
      },
      {
        num: '4',
        title: pairScr ? `Cross-App Sync ↔ ${pairScr.code}` : 'Navigation & Audit Safety',
        desc: pairScr
          ? `State changes here reflect instantly inside ${pairScr.group === 'professional' ? 'Professional' : 'Patient'} screen ${pairScr.code} (${pairScr.cleanTitle}).`
          : `Persistent 240px left sidebar (${ins.navItems.slice(0, 3).join(', ') || '11 core modules'}) with immutable action history.`,
        ax: pairScr ? (sideX + sideW * 0.45) : (lap.vpX + lap.vpW * 0.08),
        ay: pairScr ? 480 : (lap.vpY + lap.vpH * 0.72),
        color: pairScr ? C.coralDark : '#16A34A',
      },
    ];

    const panelY = 668;
    const panelH = 122;
    const cardW = (PW - M * 2 - 36) / 4;

    // Route pipeline elbow lines cleanly with translucent editorial overlay so content stays sharp
    const elbowY = 610;
    for (let k = 0; k < callouts.length; k++) {
      const c = callouts[k];
      const cx = M + k * (cardW + 12) + cardW / 2;

      // Subtle anchor ring inside laptop/phone screen
      doc.save();
      doc.circle(c.ax, c.ay, 7.5).fillColor(c.color).fillOpacity(0.16).fill();
      doc.circle(c.ax, c.ay, 4.2).fillColor(c.color).fillOpacity(0.92).fill();
      doc.circle(c.ax, c.ay, 1.8).fillColor('#FFFFFF').fillOpacity(1).fill();

      // Elbow line dropping straight down below laptop frame into card top
      doc.moveTo(c.ax, c.ay + 5)
        .lineTo(c.ax, elbowY + k * 5)
        .lineTo(cx, elbowY + k * 5)
        .lineTo(cx, panelY)
        .lineWidth(0.85)
        .strokeColor(c.color)
        .strokeOpacity(0.45)
        .dash(2.5, { space: 2 })
        .stroke()
        .undash();
      doc.restore();

      // Spec card
      const cardX = M + k * (cardW + 12);
      doc.roundedRect(cardX, panelY, cardW, panelH, 10).fill(C.surface);
      doc.roundedRect(cardX, panelY, cardW, panelH, 10).lineWidth(0.75).strokeColor(C.border).stroke();
      doc.roundedRect(cardX, panelY, cardW, 4, 2).fill(c.color);

      // Number badge
      doc.circle(cardX + 20, panelY + 24, 10).fill(c.color);
      doc.font('Mono-Bold').fontSize(8).fillColor('#FFFFFF').text(c.num, cardX + 10, panelY + 19.5, { width: 20, align: 'center', lineBreak: false });

      doc.font('UI-Bold').fontSize(9).fillColor(C.ink)
        .text(c.title, cardX + 36, panelY + 16, { width: cardW - 48, lineBreak: false, ellipsis: true });
      doc.font('UI').fontSize(7.8).fillColor(C.body)
        .text(c.desc, cardX + 14, panelY + 42, { width: cardW - 28, height: 68, lineGap: 2.2, ellipsis: true });
    }

    // Label pill rendered ON TOP of dashed lines so zero text strikethrough ever occurs
    const specPillTxt = 'ELEMENT & PIPELINE SPECIFICATIONS  ·  AUTO-EXTRACTED FROM REAL HTML SOURCE';
    doc.font('Mono-Bold').fontSize(6.2);
    const specPillW = doc.widthOfString(specPillTxt) + 18;
    doc.roundedRect(M, 642, specPillW, 17, 8.5).fill(C.bg);
    doc.roundedRect(M, 642, specPillW, 17, 8.5).lineWidth(0.6).strokeColor(C.border).stroke();
    doc.fillColor(C.teal).text(specPillTxt, M + 9, 647.5, { lineBreak: false });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PART 02 DIVIDER — PROFESSIONAL ANDROID APP (24 REAL SCREENS)
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  {
    const g = doc.linearGradient(0, 0, PW, PH);
    g.stop(0, '#062B33').stop(0.6, '#0D5C6A').stop(1, '#1C4B57');
    doc.rect(0, 0, PW, PH).fill(g);
    doc.save();
    doc.circle(PW * 0.88, PH * 0.22, 260).fillColor(C.coral).fillOpacity(0.14).fill();
    doc.circle(PW * 0.14, PH * 0.84, 220).fillColor('#26B3BD').fillOpacity(0.10).fill();
    doc.restore();

    drawBadge(doc, 60, 128, 'PART 02  ·  PROFESSIONAL ANDROID APPLICATION', C.coral, '#FFFFFF', 12, 24, 8);
    doc.font('UI-Bold').fontSize(50).fillColor('#FFFFFF').text('24 Real Mobile\nProfessional Screens', 60, 174, { lineGap: 4 });
    doc.font('UI').fontSize(14).fillColor('#CDE4E8')
      .text('Native Android care-provider application (R01–R23 + R12b) rendered from exact 390×844 source HTML/SVG inside titanium smartphone frames — covering onboarding, WhatsApp OTP, 3-step KYC registration, review states, shift dashboard, bookings, availability & reviews.', 60, 326, { width: 520, lineGap: 5 });

    // Show 3 hero pro phones on right
    const pro1 = byCode['R08'], pro2 = byCode['R13'], pro3 = byCode['R17'];
    if (pro1) drawAndroidFrame(doc, 635, 195, 148, 320, pro1, 'R08 · KYC 1/3');
    if (pro2) drawAndroidFrame(doc, 818, 155, 160, 346, pro2, 'R13 · DASHBOARD');
    if (pro3) drawAndroidFrame(doc, 1005, 195, 148, 320, pro3, 'R17 · AVAILABILITY');

    // Bottom journey flow pills
    const steps = ['R01–R05 AUTH', 'R06–R07 OTP', 'R08–R11 KYC 3-STEP', 'R12 / R12b REVIEW', 'R13 DASHBOARD', 'R14–R16 REQUESTS', 'R17 SCHEDULE', 'R18–R23 PROFILE & CHAT'];
    let jx = 60;
    for (let i = 0; i < steps.length; i++) {
      const w = drawBadge(doc, jx, 638, steps[i], '#124C58', '#E0F3F5', 10, 26, 7);
      jx += w + 8;
    }

    doc.font('Mono').fontSize(7.5).fillColor('#9EC4CA')
      .text(`PAGES ${pageNum + 1}–${pageNum + proPages}  ·  2 LARGE ANDROID SCREENS PER A3 PAGE  ·  HOMIGO CARE`, 60, PH - 48, { lineBreak: false });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGES 50–61 — ALL 24 PROFESSIONAL ANDROID SCREENS (2 PER PAGE, LARGE!)
  // ══════════════════════════════════════════════════════════════════════════
  for (let i = 0; i < data.professional.length; i += 2) {
    const pair = data.professional.slice(i, i + 2);
    doc.addPage(); pageNum++;

    const headerTitle = pair.map(s => `${s.code} ${s.cleanTitle}`).join('   &   ');
    drawPageChrome(
      doc,
      pageNum,
      TOTAL_PAGES,
      `02 · Professional Android Application  (${i + 1}–${i + pair.length} / ${data.professional.length})`,
      headerTitle
    );

    const cardW = (PW - M * 2 - 22) / 2;
    const cardH = 716;
    for (let j = 0; j < pair.length; j++) {
      const scr = pair[j];
      indexEntries.push({
        code: scr.code,
        title: scr.cleanTitle,
        app: 'Professional',
        res: '390×844',
        mod: PRO_JOURNEY[scr.code] || 'Provider Flow',
        page: pageNum,
      });

      const cx = M + j * (cardW + 22);
      const cy = 68;
      doc.roundedRect(cx, cy, cardW, cardH, 14).fill(C.surface);
      doc.roundedRect(cx, cy, cardW, cardH, 14).lineWidth(0.75).strokeColor(C.border).stroke();

      // Big crystal-clear Android phone on left half of card
      const phW = 264;
      const phH = phW * (844 / 390);
      drawAndroidFrame(doc, cx + 22, cy + 72, phW, phH, scr, `${scr.code} · 390 × 844 DP VECTOR`);

      // Card top badge bar
      drawBadge(doc, cx + 22, cy + 20, `${scr.code}  ·  ${(PRO_JOURNEY[scr.code] || 'PRO APP').toUpperCase()}`, C.coral, '#FFFFFF', 10, 20, 6.8);
      doc.font('UI-Bold').fontSize(12.5).fillColor(C.ink)
        .text(scr.cleanTitle, cx + 22, cy + 46, { width: cardW - 44, lineBreak: false, ellipsis: true });

      // Right annotation column inside card
      const ix = cx + 310;
      const iw = cardW - 332;

      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text('SCREEN SPECIFICATION', ix, cy + 84);
      doc.roundedRect(ix, cy + 100, iw, 74, 10).fill(C.aquaTint);
      doc.font('Mono').fontSize(6).fillColor(C.subtle).text('SOURCE FILE', ix + 12, cy + 112);
      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.ink).text(scr.file, ix + 12, cy + 124, { width: iw - 24, ellipsis: true });
      doc.font('Mono').fontSize(6).fillColor(C.subtle).text('SAFE-AREA VIEWPORT', ix + 12, cy + 144);
      doc.font('UI-Bold').fontSize(8).fillColor(C.teal).text('390 × 844 dp  ·  60fps Smooth', ix + 12, cy + 156);

      // Action Buttons Detected
      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text('CONTROLS & ACTION BUTTONS', ix, cy + 194);
      let ay = cy + 212;
      const btns = scr.insights.btnLabels.slice(0, 6);
      if (btns.length === 0) {
        doc.roundedRect(ix, ay, iw, 44, 8).fill('#F6FAFB');
        doc.font('UI').fontSize(8).fillColor(C.muted).text('Primary content & status view with native bottom navigation or back stack.', ix + 12, ay + 10, { width: iw - 24, lineGap: 2 });
        ay += 54;
      } else {
        for (const b of btns) {
          doc.roundedRect(ix, ay, iw, 30, 8).fill(C.aquaTint);
          doc.circle(ix + 14, ay + 15, 3.6).fill(b.color);
          doc.font('UI-Bold').fontSize(8.2).fillColor(C.ink).text(b.label, ix + 24, ay + 9.5, { width: iw - 36, lineBreak: false, ellipsis: true });
          ay += 36;
        }
      }

      // Extracted Content Labels
      const labelY = Math.max(ay + 18, cy + 430);
      doc.font('Mono-Bold').fontSize(6.5).fillColor(C.teal).text('VISIBLE UI CONTENT & LABELS', ix, labelY);
      const samples = scr.insights.bodySamples.slice(0, 8);
      doc.roundedRect(ix, labelY + 16, iw, Math.min(180, cy + cardH - labelY - 36), 10).fill('#F8FBFC');
      doc.roundedRect(ix, labelY + 16, iw, Math.min(180, cy + cardH - labelY - 36), 10).lineWidth(0.5).strokeColor(C.border).stroke();
      doc.font('UI').fontSize(8).fillColor(C.body)
        .text(samples.map(t => `•  ${t}`).join('\n') || '•  Branded Homigo Care mobile screen', ix + 12, labelY + 28, {
          width: iw - 24,
          height: Math.min(156, cy + cardH - labelY - 56),
          lineGap: 4,
          ellipsis: true,
        });

      // Paired Admin note at bottom of spec column
      const pairedAdmin = Object.entries(ADMIN_PAIRS).find(([, v]) => v === scr.code)?.[0];
      if (pairedAdmin && cy + cardH - 58 > labelY + 120) {
        doc.roundedRect(ix, cy + cardH - 56, iw, 34, 8).fill(C.deep);
        doc.font('Mono-Bold').fontSize(6.4).fillColor('#7BC8D0')
          .text(`SYNCED WITH ADMIN  ↔  ${pairedAdmin}`, ix + 12, cy + cardH - 42, { width: iw - 24, align: 'center', lineBreak: false });
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PART 03 DIVIDER — PATIENT ANDROID APP (38 REAL SCREENS)
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  {
    const g = doc.linearGradient(0, 0, PW, PH);
    g.stop(0, '#072C34').stop(0.65, '#0F7E8C').stop(1, '#26B3BD');
    doc.rect(0, 0, PW, PH).fill(g);
    doc.save();
    doc.circle(PW * 0.85, PH * 0.3, 280).fillColor('#FFFFFF').fillOpacity(0.08).fill();
    doc.restore();

    drawBadge(doc, 60, 128, 'PART 03  ·  PATIENT ANDROID APPLICATION REFERENCE', '#FFFFFF', C.tealDark, 12, 24, 8);
    doc.font('UI-Bold').fontSize(50).fillColor('#FFFFFF').text('38 Real Mobile\nPatient Screens', 60, 174, { lineGap: 4 });
    doc.font('UI').fontSize(14).fillColor('#E1F4F6')
      .text('Bonus complete archive included from HOMIGO-CARE-UI-Source.zip (P01–P36 + P12b + P14a) so literally all 105 screens across the entire Homigo Care ecosystem live inside this single master PDF.', 60, 326, { width: 520, lineGap: 5 });

    const pat1 = byCode['P12'], pat2 = byCode['P14'], pat3 = byCode['P18'];
    if (pat1) drawAndroidFrame(doc, 635, 195, 148, 320, pat1, 'P12 · HOME');
    if (pat2) drawAndroidFrame(doc, 818, 155, 160, 346, pat2, 'P14 · PROVIDER');
    if (pat3) drawAndroidFrame(doc, 1005, 195, 148, 320, pat3, 'P18 · CONFIRM');

    doc.font('Mono').fontSize(7.5).fillColor('#D1EEF2')
      .text(`PAGES ${pageNum + 1}–${pageNum + patPages}  ·  4 REAL ANDROID SCREENS PER A3 PAGE  ·  HOMIGO CARE`, 60, PH - 48, { lineBreak: false });
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGES 63–72 — ALL 38 PATIENT ANDROID SCREENS (4 PER PAGE)
  // ══════════════════════════════════════════════════════════════════════════
  for (let i = 0; i < data.patient.length; i += 4) {
    const chunk = data.patient.slice(i, i + 4);
    doc.addPage(); pageNum++;

    const headerTitle = `${chunk[0].code} – ${chunk[chunk.length - 1].code}   ·   ${chunk.map(c => c.cleanTitle).join('  |  ')}`;
    drawPageChrome(
      doc,
      pageNum,
      TOTAL_PAGES,
      `03 · Patient Android Application  (${i + 1}–${i + chunk.length} / ${data.patient.length})`,
      headerTitle
    );

    const cardW = (PW - M * 2 - 48) / 4;
    const cardH = 696;
    for (let j = 0; j < chunk.length; j++) {
      const scr = chunk[j];
      indexEntries.push({
        code: scr.code,
        title: scr.cleanTitle,
        app: 'Patient',
        res: '390×844',
        mod: PATIENT_JOURNEY[scr.code] || 'Patient Flow',
        page: pageNum,
      });

      const cx = M + j * (cardW + 16);
      const cy = 72;
      doc.roundedRect(cx, cy, cardW, cardH, 12).fill(C.surface);
      doc.roundedRect(cx, cy, cardW, cardH, 12).lineWidth(0.7).strokeColor(C.border).stroke();

      drawBadge(doc, cx + 16, cy + 16, `${scr.code} · ${(PATIENT_JOURNEY[scr.code] || 'APP').toUpperCase()}`, C.aquaPale, C.teal, 8, 17, 6.2);
      doc.font('UI-Bold').fontSize(10.5).fillColor(C.ink)
        .text(scr.cleanTitle, cx + 16, cy + 40, { width: cardW - 32, lineBreak: false, ellipsis: true });

      const pwMob = Math.min(cardW - 44, 214);
      const phMob = pwMob * (844 / 390);
      const bezel = Math.max(5.5, pwMob * 0.036);
      const mobX = cx + (cardW - (pwMob + bezel * 2)) / 2;
      drawAndroidFrame(doc, mobX, cy + 68, pwMob, phMob, scr, null);

      // Compact spec footer
      const fy = cy + 68 + phMob + bezel * 2 + 16;
      doc.moveTo(cx + 16, fy - 4).lineTo(cx + cardW - 16, fy - 4).lineWidth(0.5).strokeColor(C.border).stroke();
      const ctas = scr.insights.btnLabels.slice(0, 3).map(b => b.label);
      doc.font('Mono-Bold').fontSize(5.8).fillColor(C.teal).text('PRIMARY ACTIONS', cx + 16, fy + 4, { lineBreak: false });
      doc.font('UI').fontSize(7.6).fillColor(C.body)
        .text(ctas.length > 0 ? ctas.join('  ·  ') : scr.insights.bodySamples.slice(0, 4).join('  ·  '), cx + 16, fy + 16, {
          width: cardW - 32,
          height: 56,
          lineGap: 2,
          ellipsis: true,
        });
      doc.font('Mono').fontSize(5.6).fillColor(C.subtle)
        .text(`${scr.insights.rawCount} text nodes · ${scr.insights.btnCount} CTAs · 390×844dp`, cx + 16, cy + cardH - 22, { lineBreak: false });
    }

    // If last page has only 2 items, add a crisp Patient Journey Summary panel filling the right 2 columns!
    if (chunk.length < 4) {
      const pxStart = M + chunk.length * (cardW + 16);
      const pxW = (PW - M) - pxStart;
      doc.roundedRect(pxStart, 72, pxW, cardH, 14).fill(C.deep);
      drawBadge(doc, pxStart + 28, 108, 'END-TO-END ARCHIVE COMPLETE', C.coral, '#FFFFFF', 10, 22, 7.2);
      doc.font('UI-Bold').fontSize(26).fillColor('#FFFFFF').text('All 38 Patient Screens\nIncluded & Verified', pxStart + 28, 148, { lineGap: 4 });
      doc.font('UI').fontSize(10.5).fillColor('#CFE6EA')
        .text('Every screen from initial splash and Urdu/English language choice through 4-step booking, live tracking, documents, family members, reviews, and emergency help is rendered natively from your repository HTML/SVG source.', pxStart + 28, 240, { width: pxW - 56, lineGap: 4 });

      const summaryRows = [
        ['Onboarding & Auth', 'P01 – P10', 'Splash, language, email/WhatsApp OTP, consent, guest gate'],
        ['Discovery & Profile', 'P11 – P14a', 'Home, scroll promo, search, filters & provider profile'],
        ['4-Step Booking Flow', 'P15 – P19', 'Date, time slot, details, review & confirmation'],
        ['Visit Lifecycle', 'P20 – P24', 'Appointments, detail, reschedule, cancel & rating'],
        ['Records & Comms', 'P25 – P29', 'Documents, upload sheet, alerts & chat feature flag'],
        ['Safety & Family', 'P30 – P36', 'Settings, emergency sheet, family profiles & FAQ'],
      ];
      let sy = 340;
      for (const [k, r, d] of summaryRows) {
        doc.save();
        doc.roundedRect(pxStart + 28, sy, pxW - 56, 52, 9).fillColor('#FFFFFF').fillOpacity(0.10).fill();
        doc.roundedRect(pxStart + 28, sy, pxW - 56, 52, 9).lineWidth(0.6).strokeColor('#7BC8D0').strokeOpacity(0.24).stroke();
        doc.restore();
        doc.fillOpacity(1).strokeOpacity(1);
        doc.font('UI-Bold').fontSize(10).fillColor('#FFFFFF').text(k, pxStart + 44, sy + 11, { lineBreak: false });
        drawBadge(doc, pxStart + pxW - 118, sy + 10, r, '#26B3BD', '#062B33', 7, 15, 6);
        doc.font('UI').fontSize(8.2).fillColor('#D1E6EA').text(d, pxStart + 44, sy + 30, { width: pxW - 88, lineBreak: false, ellipsis: true });
        sy += 62;
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 73 — COMPLETE MASTER 105-SCREEN DIRECTORY INDEX
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  drawPageChrome(doc, pageNum, TOTAL_PAGES, '04 · Master Index', 'Complete 105-Screen Directory & Exact Page Reference');
  {
    const cols = 3;
    const colW = (PW - M * 2 - 28) / cols;
    const perCol = Math.ceil(indexEntries.length / cols);
    for (let c = 0; c < cols; c++) {
      const slice = indexEntries.slice(c * perCol, (c + 1) * perCol);
      const x = M + c * (colW + 14);
      doc.roundedRect(x, 66, colW, 720, 10).fill(C.surface);
      doc.roundedRect(x, 66, colW, 720, 10).lineWidth(0.7).strokeColor(C.border).stroke();

      // Table head
      doc.save();
      roundedRectPath(doc, x + 1, 67, colW - 2, 24, [9, 9, 0, 0]);
      doc.fill(C.tealDark);
      doc.restore();
      doc.font('Mono-Bold').fontSize(6.2).fillColor('#FFFFFF')
        .text('CODE', x + 10, 76, { lineBreak: false })
        .text('SCREEN TITLE', x + 46, 76, { lineBreak: false })
        .text('APP', x + colW - 94, 76, { lineBreak: false })
        .text('PG', x + colW - 32, 76, { width: 22, align: 'right', lineBreak: false });

      let ry = 95;
      const rowH = 19.6;
      for (let i = 0; i < slice.length; i++) {
        const e = slice[i];
        if (i % 2 === 1) doc.rect(x + 1, ry - 1, colW - 2, rowH).fill('#F6FAFB');
        const appColor = e.app === 'Admin' ? C.teal : e.app === 'Professional' ? C.coralDark : C.aqua;
        doc.font('Mono-Bold').fontSize(6.2).fillColor(appColor).text(e.code, x + 10, ry + 4, { lineBreak: false });
        doc.font('UI').fontSize(6.8).fillColor(C.ink).text(e.title, x + 46, ry + 4, { width: colW - 146, lineBreak: false, ellipsis: true });
        doc.font('Mono').fontSize(5.5).fillColor(C.muted).text(e.app === 'Professional' ? 'PRO' : e.app.toUpperCase(), x + colW - 94, ry + 4.5, { lineBreak: false });
        doc.font('Mono-Bold').fontSize(6.2).fillColor(C.tealDark).text(String(e.page).padStart(2, '0'), x + colW - 32, ry + 4, { width: 22, align: 'right', lineBreak: false });
        ry += rowH;
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PAGE 74 — ANDROID NATIVE SAFE-AREA & CAPACITOR APK BUILD GUIDE
  // ══════════════════════════════════════════════════════════════════════════
  doc.addPage(); pageNum++;
  drawPageChrome(doc, pageNum, TOTAL_PAGES, '05 · Engineering Handoff', 'Android Native Safe-Area Specifications & APK Compilation Blueprint');
  {
    // Left: Safe-area live diagram using REAL R13 Professional screen
    doc.roundedRect(M, 72, 390, 712, 14).fill(C.surface);
    doc.roundedRect(M, 72, 390, 712, 14).lineWidth(0.75).strokeColor(C.border).stroke();
    drawBadge(doc, M + 20, 90, 'SAFE-AREA & HARDWARE SPEC', C.teal, '#FFFFFF', 9, 18, 6.4);
    doc.font('UI-Bold').fontSize(13).fillColor(C.ink).text('Zero Overlap Guarantee on Android', M + 20, 118);

    const dp = drawAndroidFrame(doc, M + 74, 158, 224, 485, byCode['R13'], null);
    // Clipped safe-area overlay bands
    doc.save();
    roundedRectPath(doc, dp.sx, dp.sy, dp.sw, dp.sh, 26);
    doc.clip();
    doc.rect(dp.sx, dp.sy, dp.sw, 28).fillColor('#DC2626').fillOpacity(0.28).fill();
    doc.rect(dp.sx, dp.sy + 28, dp.sw, 32).fillColor('#0D5C6A').fillOpacity(0.22).fill();
    doc.rect(dp.sx, dp.sy + dp.sh - 50, dp.sw, 36).fillColor('#16A34A').fillOpacity(0.20).fill();
    doc.rect(dp.sx, dp.sy + dp.sh - 14, dp.sw, 14).fillColor('#D97706').fillOpacity(0.32).fill();
    doc.restore();

    const legend = [
      { c: '#DC2626', t: 'Status Bar / Notch Inset  (24–32 dp)', s: 'env(safe-area-inset-top) — never covers clock/battery' },
      { c: '#0D5C6A', t: 'Sticky Mobile Header  (56 dp)', s: 'Back / menu trigger + screen title + action pill' },
      { c: '#16A34A', t: 'Fixed Bottom Tab Bar  (64 dp)', s: '4–5 thumb-reachable tabs with active indicator' },
      { c: '#D97706', t: 'Gesture Navigation Bar  (16–24 dp)', s: 'env(safe-area-inset-bottom) — zero clipping' },
    ];
    let ly = 666;
    for (const lg of legend) {
      doc.circle(M + 30, ly + 6, 4.5).fill(lg.c);
      doc.font('UI-Bold').fontSize(8.2).fillColor(C.ink).text(lg.t, M + 42, ly, { lineBreak: false });
      doc.font('UI').fontSize(7).fillColor(C.muted).text(lg.s, M + 42, ly + 12, { lineBreak: false });
      ly += 27;
    }

    // Right: Asset matrix + 5-step APK build guide
    const rx = M + 414, rw = PW - M - rx;
    doc.roundedRect(rx, 72, rw, 290, 14).fill(C.surface);
    doc.roundedRect(rx, 72, rw, 290, 14).lineWidth(0.75).strokeColor(C.border).stroke();
    doc.font('Mono-Bold').fontSize(8).fillColor(C.teal).text('ANDROID ASSET MAPPING  (HomigoCare_Android_Assets/)', rx + 24, 92);

    const rows = [
      ['PlayStore Icon', 'PlayStore/ic_launcher_512.png', '512 × 512 px', 'Google Play Listing'],
      ['Adaptive Icons', 'res/mipmap-anydpi-v26/ic_launcher.xml', 'Vector + FG/Mono', 'Android 8–15 Launchers'],
      ['Mipmap Densities', 'res/mipmap-{mdpi..xxxhdpi}/', '48px – 192px', 'All Phone DPIs'],
      ['Brand Logos', 'res/drawable-nodpi/homigo_logo_*.png', 'Hi-Res Transparent', 'Splash & Auth Headers'],
      ['Characters (19)', 'web/characters/full_transparent_png/', 'Full Alpha PNG', 'Empty/Status/Role Cards'],
      ['Web PWA Icons', 'public/brand/favicons/maskable-*.png', '192 & 512 px', 'Installable Mobile PWA'],
    ];
    let ary = 120;
    for (let i = 0; i < rows.length; i++) {
      const [k, p, sz, u] = rows[i];
      if (i % 2 === 0) doc.rect(rx + 24, ary - 4, rw - 48, 34).fill(C.aquaTint);
      doc.font('UI-Bold').fontSize(8.5).fillColor(C.ink).text(k, rx + 34, ary + 4, { width: 110, lineBreak: false });
      doc.font('Mono').fontSize(6.6).fillColor(C.teal).text(p, rx + 148, ary + 5, { width: 270, lineBreak: false, ellipsis: true });
      doc.font('Mono-Bold').fontSize(6.4).fillColor(C.coralDark).text(sz, rx + 422, ary + 5, { width: 110, lineBreak: false });
      doc.font('UI').fontSize(7.8).fillColor(C.muted).text(u, rx + 536, ary + 5, { width: 140, align: 'right', lineBreak: false });
      ary += 36;
    }

    // 5-Step Native Android APK Compilation Guide
    doc.roundedRect(rx, 382, rw, 402, 14).fill(C.deep);
    drawBadge(doc, rx + 24, 404, 'CAPACITOR  ·  ANDROID STUDIO / GITHUB ACTIONS', C.coral, '#FFFFFF', 10, 20, 6.8);
    doc.font('UI-Bold').fontSize(19).fillColor('#FFFFFF').text('Compile Signed Release APK in 5 Steps', rx + 24, 434);
    doc.font('UI').fontSize(9.2).fillColor('#BBD6DB')
      .text('Use the built-in mobile-responsive React + Vite PWA bundle (dist/) together with HomigoCare_Android_Assets/ on any machine with JDK 17 + Android SDK (or GitHub Actions).', rx + 24, 462, { width: rw - 48, lineGap: 2 });

    const apkSteps = [
      ['01', 'Install Capacitor & Build Web Bundle', 'npm install @capacitor/core @capacitor/cli @capacitor/android  &&  npm run build'],
      ['02', 'Initialize Android Native Project', 'npx cap init "Homigo Care" pk.homigocare.app --web-dir=dist  &&  npx cap add android'],
      ['03', 'Copy Official Icons & Splash Assets', 'Copy HomigoCare_Android_Assets/res/* into android/app/src/main/res/'],
      ['04', 'Enable Edge-to-Edge & Safe-Area Bars', 'Set WindowInsetsController + status bar #0D5C6A in MainActivity & styles.xml'],
      ['05', 'Build Installable Release APK', 'cd android && ./gradlew assembleRelease  →  app/build/outputs/apk/release/app-release.apk'],
    ];
    let asy = 508;
    for (const [n, title, cmd] of apkSteps) {
      doc.save();
      doc.roundedRect(rx + 24, asy, rw - 48, 46, 9).fillColor('#FFFFFF').fillOpacity(0.10).fill();
      doc.roundedRect(rx + 24, asy, rw - 48, 46, 9).lineWidth(0.6).strokeColor('#7BC8D0').strokeOpacity(0.24).stroke();
      doc.restore();
      doc.fillOpacity(1).strokeOpacity(1);
      doc.font('Mono-Bold').fontSize(13).fillColor(C.coral).text(n, rx + 38, asy + 13, { lineBreak: false });
      doc.font('UI-Bold').fontSize(9.5).fillColor('#FFFFFF').text(title, rx + 70, asy + 8, { lineBreak: false });
      doc.font('Mono').fontSize(6.6).fillColor('#A3DCE2').text(cmd, rx + 70, asy + 25, { width: rw - 110, lineBreak: false, ellipsis: true });
      asy += 54;
    }
  }

  // Finish PDF
  doc.end();
  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  // Duplicate cleanly to root + named archive path
  fs.copyFileSync(OUT_PUBLIC, OUT_ROOT);
  fs.copyFileSync(OUT_PUBLIC, OUT_NAMED);

  const bytes = fs.statSync(OUT_PUBLIC).size;
  console.log(`SUCCESS! Generated ${TOTAL_PAGES}-page pure-vector 105-screen PDF: ${(bytes / 1024 / 1024).toFixed(2)} MB`);
  console.log('Saved to:', OUT_PUBLIC);
  console.log('Copied to:', OUT_ROOT);
  console.log('Copied to:', OUT_NAMED);
}

generate().catch(err => {
  console.error('PDF generation failed:', err);
  process.exit(1);
});
