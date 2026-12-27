import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const ROOT = process.cwd();
const OUT_PUBLIC = path.join(ROOT, 'public', 'Homigo-Care-UI-UX-Design-System.pdf');
const OUT_ROOT = path.join(ROOT, 'Homigo-Care-UI-UX-Design-System.pdf');

// Exact Homigo Care Design Tokens
const C = {
  p: '#0D5C6A',
  pp: '#0A4955',
  dark: '#041F25',
  dark2: '#072D36',
  aqua: '#26B3BD',
  tint: '#E8F6F7',
  acc: '#F97E4E',
  accTint: '#FFF1EA',
  star: '#F5B73B',
  bg: '#F4F8F9',
  card: '#FFFFFF',
  ink: '#0F1F24',
  slate: '#55666C',
  muted: '#7B8F95',
  line: '#DCE7EA',
  ok: '#16A34A',
  okt: '#E7F6EC',
  warn: '#D97706',
  warnt: '#FEF3C7',
  bad: '#DC2626',
  badt: '#FDECEC',
  pipe: '#188894',
};

const ASSETS = {
  logoHoriz: path.join(ROOT, 'public', 'logo-horizontal.png'),
  logoHorizDark: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'logos', 'logo-horizontal-onDark@2x.png'),
  logoStacked: path.join(ROOT, 'public', 'logo-stacked.png'),
  logoIcon: path.join(ROOT, 'public', 'logo-icon.png'),
  appIcon: path.join(ROOT, 'HomigoCare_Android_Assets', 'PlayStore', 'ic_launcher_512.png'),
  wordmarkDark: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'logos', 'wordmark-onDark@2x.png'),
  taglineDark: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'logos', 'tagline-onDark@2x.png'),
  doctor: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'doctor.png'),
  nurse: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'nurse.png'),
  physio: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'physio.png'),
  midwife: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'midwife.png'),
  family: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'family.png'),
  approved: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'approved.png'),
  pending: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'pending.png'),
  fatherApp: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'father-app.png'),
  motherPause: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'mother-pause.png'),
  grandfatherSecure: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'grandfather-secure.png'),
  empty: path.join(ROOT, 'HomigoCare_Android_Assets', 'web', 'characters', 'full_transparent_png', 'empty.png'),
};

function safeImage(doc, file, x, y, opts) {
  if (fs.existsSync(file)) {
    try {
      doc.image(file, x, y, opts);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

const W = 1190.55; // A3 landscape width in pt
const H = 841.89;  // A3 landscape height in pt
const M = 40;

const doc = new PDFDocument({
  size: [W, H],
  margin: 0,
  bufferPages: true,
  info: {
    Title: 'Homigo Care — Ultra UI/UX Design System & Screen Blueprint',
    Author: 'Homigo Care Engineering',
    Subject: 'Desktop + Native Android UI/UX Specification, Pipeline Annotations, Brand Identity & Motion Guide',
    Keywords: 'Homigo Care, UI/UX, Design System, Android, Desktop, Healthcare, Blueprint',
  },
});

const stream = fs.createWriteStream(OUT_PUBLIC);
doc.pipe(stream);

// Register real embedded TTF fonts so symbols (arrows, stars, checkmarks) render crisply everywhere
doc.registerFont('Sans', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf');
doc.registerFont('SansBold', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf');
doc.registerFont('Mono', '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Regular.ttf');
doc.registerFont('MonoBold', '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf');

// Helper drawing primitives
function rr(x, y, w, h, r = 8) {
  return doc.roundedRect(x, y, w, h, r);
}

function pageBg(color = C.bg) {
  doc.rect(0, 0, W, H).fill(color);
}

function headerBar(num, section, title, subtitle, isNew = false) {
  doc.rect(0, 0, W, 74).fill(C.card);
  doc.moveTo(0, 74).lineTo(W, 74).lineWidth(1).strokeColor(C.line).stroke();

  // Left logo chip
  safeImage(doc, ASSETS.logoIcon, M, 19, {fit: [34, 34]});
  doc.font('SansBold').fontSize(10).fillColor(C.pipe).text(`${num}  ·  ${section.toUpperCase()}`, M + 46, 18);
  doc.font('SansBold').fontSize(20).fillColor(C.ink).text(title, M + 46, 33, {width: 680, lineBreak: false});

  if (isNew) {
    rr(780, 24, 152, 24, 12).fill(C.accTint);
    doc.font('SansBold').fontSize(8.5).fillColor(C.acc).text('PROPOSED ULTRA SCREEN', 780, 32, {width: 152, align: 'center'});
  }

  doc.font('Sans').fontSize(10).fillColor(C.slate).text(subtitle, W - M - 240, 24, {width: 240, align: 'right'});
}

function footerBar(pageNum, totalPages) {
  doc.moveTo(M, H - 34).lineTo(W - M, H - 34).lineWidth(0.75).strokeColor(C.line).stroke();
  doc.font('Sans').fontSize(8.5).fillColor(C.muted)
    .text('Homigo Care  ·  Because Care Begins at Home  ·  Ultra UI/UX Blueprint & Component Spec', M, H - 24);
  doc.font('SansBold').fontSize(8.5).fillColor(C.p)
    .text(`Page ${pageNum} of ${totalPages}`, W - M - 120, H - 24, {width: 120, align: 'right'});
}

// Draw a realistic desktop browser frame
function desktopFrame(x, y, w, h, url = 'https://admin.homigocare.pk') {
  // Subtle drop shadow
  rr(x + 2, y + 4, w, h, 12).fill('#DCE6E9');
  rr(x, y, w, h, 12).fillAndStroke('#FFFFFF', '#C9D8DC');
  // Browser chrome
  doc.save();
  rr(x, y, w, 28, 12).clip();
  doc.rect(x, y, w, 28).fill('#EEF4F5');
  doc.restore();
  doc.moveTo(x, y + 28).lineTo(x + w, y + 28).lineWidth(0.75).strokeColor(C.line).stroke();
  // Traffic dots
  ['#EF4444', '#F59E0B', '#22C55E'].forEach((col, i) => {
    doc.circle(x + 16 + i * 14, y + 14, 4).fill(col);
  });
  // URL bar
  rr(x + 70, y + 6, w - 160, 16, 8).fill('#FFFFFF');
  doc.font('Sans').fontSize(7.5).fillColor(C.slate).text(url, x + 80, y + 10, {width: w - 180, lineBreak: false});
  // Desktop badge
  doc.font('SansBold').fontSize(6.5).fillColor(C.p).text('1440 x 900 DESKTOP', x + w - 82, y + 11, {width: 74, align: 'right'});
  return {cx: x, cy: y + 28, cw: w, ch: h - 28};
}

// Draw a realistic desktop sidebar inside browser content area
function drawSidebar(cx, cy, ch, activeIdx = 0) {
  const sw = 122;
  doc.rect(cx, cy, sw, ch).fill(C.p);
  doc.rect(cx, cy + ch - 40, sw, 40).fill(C.pp);
  // White logo chip
  rr(cx + 10, cy + 12, sw - 20, 26, 7).fill('#FFFFFF');
  safeImage(doc, ASSETS.logoHoriz, cx + 18, cy + 16, {fit: [sw - 36, 18], align: 'center', valign: 'center'});
  const nav = ['Dashboard', 'Professionals', 'Patients', 'Appointments', 'Media Library', 'Activity Log', 'Setup', 'Settings'];
  nav.forEach((label, i) => {
    const ny = cy + 52 + i * 26;
    if (i === activeIdx) {
      rr(cx + 8, ny, sw - 16, 22, 6).fill('#FFFFFF');
      doc.font('SansBold').fontSize(8).fillColor(C.p).text(label, cx + 22, ny + 7, {lineBreak: false});
      doc.circle(cx + 15, ny + 11, 2.5).fill(C.acc);
    } else {
      doc.font('Sans').fontSize(8).fillColor('#D6ECEF').text(label, cx + 22, ny + 7, {lineBreak: false});
      doc.circle(cx + 15, ny + 11, 2).fill('#6AA9B2');
    }
    if (i === 1) {
      rr(cx + sw - 28, ny + 5, 16, 12, 6).fill(C.acc);
      doc.font('SansBold').fontSize(6.5).fillColor('#2B1100').text('6', cx + sw - 28, ny + 8, {width: 16, align: 'center'});
    }
  });
  return {mx: cx + sw, mw: undefined};
}

function drawTopbar(mx, my, mw, title) {
  doc.rect(mx, my, mw, 32).fill('#FFFFFF');
  doc.moveTo(mx, my + 32).lineTo(mx + mw, my + 32).lineWidth(0.75).strokeColor(C.line).stroke();
  doc.font('Sans').fontSize(6.5).fillColor(C.muted).text('Admin', mx + 14, my + 6);
  doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text(title, mx + 14, my + 15);
  // Global search bar
  rr(mx + 140, my + 7, Math.min(220, mw - 280), 18, 9).fillAndStroke('#F4F8F9', C.line);
  doc.font('Sans').fontSize(6.5).fillColor(C.muted).text('Search professionals, patients...   Ctrl K', mx + 150, my + 13);
  // Bell & avatar
  doc.circle(mx + mw - 66, my + 16, 9).fillAndStroke('#FFFFFF', C.line);
  doc.circle(mx + mw - 61, my + 11, 2.5).fill(C.acc);
  rr(mx + mw - 50, my + 7, 38, 18, 9).fillAndStroke('#FFFFFF', C.line);
  doc.circle(mx + mw - 41, my + 16, 6.5).fill(C.p);
  doc.font('SansBold').fontSize(6.5).fillColor('#FFFFFF').text('A', mx + mw - 44, my + 13);
  doc.font('Sans').fontSize(6).fillColor(C.slate).text('Admin', mx + mw - 32, my + 13);
}

// Draw an Android phone mockup on the right corner
function phoneFrame(x, y, w, h, label = 'ANDROID NATIVE PREVIEW') {
  // Phone outer bezel
  rr(x + 3, y + 5, w, h, 26).fill('#CFDCE0');
  rr(x, y, w, h, 26).fill('#0F1F24');
  // Inner screen
  const p = 7;
  const sx = x + p, sy = y + p, sw = w - p * 2, sh = h - p * 2;
  doc.save();
  rr(sx, sy, sw, sh, 20).clip();
  doc.rect(sx, sy, sw, sh).fill(C.bg);
  // Android Status bar (safe area top)
  doc.rect(sx, sy, sw, 20).fill(C.p);
  doc.font('SansBold').fontSize(7).fillColor('#FFFFFF').text('9:41', sx + 12, sy + 6);
  // Punch hole camera
  doc.circle(sx + sw / 2, sy + 10, 4).fill('#000000');
  // Signal / Battery icons
  doc.rect(sx + sw - 26, sy + 7, 13, 6).lineWidth(0.7).strokeColor('#FFFFFF').stroke();
  doc.rect(sx + sw - 25, sy + 8, 9, 4).fill('#FFFFFF');
  doc.restore();
  // Caption below phone
  doc.font('SansBold').fontSize(7.5).fillColor(C.p).text(label, x - 6, y + h + 8, {width: w + 12, align: 'center'});
  doc.font('Sans').fontSize(6.5).fillColor(C.slate).text('390 x 844dp  ·  Safe-Area Ready  ·  60fps', x - 6, y + h + 19, {width: w + 12, align: 'center'});
  // Home gesture bar
  rr(sx + sw / 2 - 28, sy + sh - 7, 56, 3, 1.5).fill('#90A4AE');
  return {sx, sy: sy + 20, sw, sh: sh - 32};
}

function phoneBottomNav(sx, sy, sw, sh, activeIdx = 0) {
  const bh = 42;
  const by = sy + sh - bh;
  doc.rect(sx, by, sw, bh).fill('#FFFFFF');
  doc.moveTo(sx, by).lineTo(sx + sw, by).lineWidth(0.75).strokeColor(C.line).stroke();
  const tabs = ['Home', 'Pros', 'Patients', 'Book', 'More'];
  const tw = sw / tabs.length;
  tabs.forEach((t, i) => {
    const tx = sx + i * tw + tw / 2;
    if (i === activeIdx) {
      rr(tx - 16, by + 5, 32, 16, 8).fill(C.tint);
      doc.circle(tx, by + 13, 3.5).fill(C.p);
      doc.font('SansBold').fontSize(6.2).fillColor(C.p).text(t, sx + i * tw, by + 24, {width: tw, align: 'center'});
    } else {
      doc.circle(tx, by + 13, 3).fill('#B0C2C6');
      doc.font('Sans').fontSize(6.2).fillColor(C.slate).text(t, sx + i * tw, by + 24, {width: tw, align: 'center'});
    }
  });
}

// Pipeline callout connector line: draws dot on element -> vertical/elbow line -> numbered badge
function drawCallout(num, ax, ay, bx, by, color = C.pipe) {
  doc.save();
  doc.lineWidth(1.15).strokeColor(color);
  // Route elbow cleanly right below the desktop frame (y=546) so badges never touch section text
  const midY = 547;
  doc.moveTo(ax, ay).lineTo(ax, midY).lineTo(bx, midY).lineTo(bx, by).stroke();
  // Anchor dot on UI element
  doc.circle(ax, ay, 4).fill('#FFFFFF');
  doc.circle(ax, ay, 4).lineWidth(1.5).strokeColor(color).stroke();
  doc.circle(ax, ay, 1.8).fill(color);
  // Numbered badge cleanly in the gutter below desktop frame
  doc.circle(bx, by, 9.5).fill(color);
  doc.font('SansBold').fontSize(8).fillColor('#FFFFFF').text(String(num), bx - 9.5, by - 4, {width: 19, align: 'center'});
  doc.restore();
}

// Bottom annotation spec cards strip (3x2 grid = 6 detailed cards)
function annotationPanel(items, startY = 594) {
  const cols = 3;
  const gapX = 16;
  const gapY = 12;
  const cardW = (W - M * 2 - gapX * (cols - 1)) / cols;
  const cardH = 92;

  // Section label line (cleanly left-aligned between connector badges and cards)
  doc.font('SansBold').fontSize(8.2).fillColor(C.p).text('ELEMENT & PIPELINE SPECIFICATIONS  ·  COMPONENT ANATOMY, INTERACTION & DATA CONTRACT', M, startY - 16);
  doc.moveTo(M + 475, startY - 11.5).lineTo(W - M, startY - 11.5).lineWidth(0.75).strokeColor(C.line).stroke();

  items.forEach((it, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = M + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    rr(x, y, cardW, cardH, 10).fillAndStroke('#FFFFFF', C.line);
    // Number badge
    doc.circle(x + 20, y + 19, 9.5).fill(it.color || C.p);
    doc.font('SansBold').fontSize(8).fillColor('#FFFFFF').text(String(it.n), x + 10.5, y + 15, {width: 19, align: 'center'});
    // Title & role
    doc.font('SansBold').fontSize(10).fillColor(C.ink).text(it.title, x + 36, y + 12, {width: cardW - 120, lineBreak: false});
    rr(x + cardW - 78, y + 11, 66, 15, 7.5).fill(it.badgeBg || C.tint);
    doc.font('SansBold').fontSize(6.1).fillColor(it.color || C.p).text(it.kind, x + cardW - 78, y + 15.5, {width: 66, align: 'center'});
    // Description
    doc.font('Sans').fontSize(7.9).fillColor(C.slate).text(it.desc, x + 14, y + 34, {width: cardW - 28, lineGap: 1.8});
    // Bottom spec bar
    doc.moveTo(x + 14, y + 68).lineTo(x + cardW - 14, y + 68).lineWidth(0.5).strokeColor(C.line).stroke();
    doc.font('SansBold').fontSize(6.6).fillColor(C.muted).text('ACTION:', x + 14, y + 75);
    doc.font('Sans').fontSize(6.8).fillColor(C.ink).text(it.action, x + 50, y + 75, {width: cardW - 64, lineBreak: false});
  });
}

function pill(x, y, text, fg, bg, w = 54) {
  rr(x, y, w, 13, 6.5).fill(bg);
  doc.font('SansBold').fontSize(6).fillColor(fg).text(text, x, y + 4, {width: w, align: 'center'});
}

function miniBarChart(x, y, w, h, vals, labels) {
  const mx = Math.max(...vals, 1);
  const bw = (w - (vals.length - 1) * 8) / vals.length;
  vals.forEach((v, i) => {
    const bh = Math.max(6, (v / mx) * (h - 24));
    const bx = x + i * (bw + 8);
    const by = y + h - 14 - bh;
    rr(bx, by, bw, bh, 4).fill(i === vals.length - 2 ? C.acc : C.p);
    doc.font('SansBold').fontSize(6).fillColor(C.ink).text(String(v), bx, by - 9, {width: bw, align: 'center'});
    doc.font('Sans').fontSize(5.5).fillColor(C.muted).text(labels[i], bx, y + h - 10, {width: bw, align: 'center'});
  });
}

function donut(cx, cy, r, segments) {
  doc.save();
  doc.circle(cx, cy, r).lineWidth(12).strokeColor('#E6EFF1').stroke();
  let start = -Math.PI / 2;
  segments.forEach(([pct, col]) => {
    const end = start + pct * Math.PI * 2;
    const steps = Math.max(6, Math.ceil(pct * 36));
    doc.moveTo(cx + Math.cos(start) * r, cy + Math.sin(start) * r);
    for (let s = 1; s <= steps; s++) {
      const a = start + (end - start) * (s / steps);
      doc.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    doc.lineWidth(12).strokeColor(col).stroke();
    start = end;
  });
  doc.restore();
}

const TOTAL_PAGES = 16;

// =====================================================================
// PAGE 1 — ULTRA COVER PAGE
// =====================================================================
pageBg(C.dark);
// Subtle layered geometric aura
doc.save();
doc.circle(960, 320, 340).fill('#0A4955');
doc.circle(1020, 260, 210).fill('#0E5E6D');
doc.circle(160, 740, 260).fill('#073038');
// Faint diagonal grid lines
for (let gx = -200; gx < W + 200; gx += 70) {
  doc.moveTo(gx, 0).lineTo(gx + 220, H).lineWidth(0.5).strokeColor('#10404A').stroke();
}
doc.restore();

// Official Brand Lockup
safeImage(doc, ASSETS.logoHorizDark, 64, 58, {fit: [250, 70]});
rr(W - 220, 62, 156, 30, 15).fill('#0D5C6A');
doc.font('SansBold').fontSize(8.5).fillColor('#FFFFFF').text('DESIGN SYSTEM EDITION', W - 220, 73, {width: 156, align: 'center'});

// Hero typography
doc.font('SansBold').fontSize(12).fillColor(C.aqua).text('HOMIGO CARE  ·  DESKTOP & NATIVE ANDROID BLUEPRINT', 64, 190);
doc.font('SansBold').fontSize(52).fillColor('#FFFFFF')
  .text('Ultra UI/UX', 64, 218)
  .text('Design System', 64, 274)
  .text('& Screen Spec', 64, 330);

doc.font('Sans').fontSize(15).fillColor('#C2DEE2')
  .text('Complete high-resolution architectural blueprint covering every Desktop Admin screen, side-by-side Android Mobile views, 6-layer logo animations, scroll-story odometer counters, pipeline callouts, brand icons, color tokens, and proposed next-gen screens.', 64, 412, {width: 590, lineGap: 5});

// Key metrics strip
const coverStats = [
  ['12', 'Annotated Screens', '8 Live + 4 Ultra Proposed'],
  ['16', 'Blueprint Pages', 'A3 Landscape High-Res'],
  ['14+', 'Official Brand Assets', 'Logos, Icons & Characters'],
  ['60 fps', 'Motion Standard', 'GPU Compositor Only'],
];
coverStats.forEach(([val, lbl, sub], i) => {
  const sx = 64 + i * 165;
  rr(sx, 535, 150, 92, 14).fill('#0A343D');
  doc.moveTo(sx + 18, 535).lineTo(sx + 64, 535).lineWidth(3).strokeColor(i % 2 === 0 ? C.aqua : C.acc).stroke();
  doc.font('SansBold').fontSize(26).fillColor('#FFFFFF').text(val, sx + 18, 554);
  doc.font('SansBold').fontSize(9.5).fillColor('#D6ECEF').text(lbl, sx + 18, 588);
  doc.font('Sans').fontSize(7.5).fillColor('#8CB2B8').text(sub, sx + 18, 603);
});

// Right visual showcase: Official Launcher Icon + Real Doctor & Family Art + Mini Android Frame
rr(740, 185, 390, 445, 24).fill('#083038');
rr(740, 185, 390, 445, 24).lineWidth(1).strokeColor('#1A5B66').stroke();
safeImage(doc, ASSETS.family, 760, 290, {fit: [200, 310], align: 'center', valign: 'bottom'});
safeImage(doc, ASSETS.doctor, 915, 245, {fit: [205, 355], align: 'center', valign: 'bottom'});
// Floating app icon badge
rr(768, 210, 74, 74, 18).fill('#FFFFFF');
safeImage(doc, ASSETS.appIcon, 774, 216, {fit: [62, 62]});
doc.font('SansBold').fontSize(11).fillColor('#FFFFFF').text('Official App Icon', 854, 224);
doc.font('Sans').fontSize(8.5).fillColor('#A9CFD4').text('512 x 512 Adaptive · PlayStore Ready', 854, 241);
doc.font('Sans').fontSize(7.5).fillColor(C.aqua).text('Because Care Begins at Home', 854, 256);

// Bottom index bar
doc.rect(0, 685, W, H - 685).fill('#06272E');
doc.moveTo(0, 685).lineTo(W, 685).lineWidth(1).strokeColor('#154C56').stroke();
const toc = [
  ['01', 'Brand Identity & Colors', 'Page 2'],
  ['02', 'Motion & Count-Up Story', 'Page 3'],
  ['03', 'Core Admin Screens (01–08)', 'Pages 4–11'],
  ['04', 'Proposed Mobile & Live Care', 'Pages 12–15'],
  ['05', 'Safe-Area & APK Guide', 'Page 16'],
];
toc.forEach(([n, t, p], i) => {
  const tx = 64 + i * 218;
  doc.font('SansBold').fontSize(9.5).fillColor(C.acc).text(n, tx, 718);
  doc.font('SansBold').fontSize(11).fillColor('#FFFFFF').text(t, tx, 736, {width: 200});
  doc.font('Sans').fontSize(9).fillColor('#8CB2B8').text(p, tx, 760);
});
doc.font('Sans').fontSize(8).fillColor('#6E979E').text('Source: Homigo Care Admin Repository (rajahaider50/homigo-admin)  ·  Generated with Real Repository Brand Assets', 64, 804);

// =====================================================================
// PAGE 2 — BRAND IDENTITY, COLOR TOKENS, TYPOGRAPHY & LAUNCHER ICONS
// =====================================================================
doc.addPage();
pageBg(C.bg);
headerBar('02', 'Design Foundations', 'Brand Identity, Colors, Typography & Icons', 'Official tokens from tokens.css & Android res/');

// Brand logo gallery card
rr(M, 94, 540, 290, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Official Logo Variants', M + 22, 112);
doc.font('Sans').fontSize(8.5).fillColor(C.slate).text('Pulled directly from public/ and HomigoCare_Android_Assets/', M + 22, 128);

// Light chip
rr(M + 22, 152, 236, 98, 12).fillAndStroke('#F9FCFC', C.line);
safeImage(doc, ASSETS.logoHoriz, M + 38, 174, {fit: [204, 52], align: 'center', valign: 'center'});
doc.font('SansBold').fontSize(7.5).fillColor(C.slate).text('Horizontal · On Light Surface', M + 22, 257, {width: 236, align: 'center'});

// Dark chip
rr(M + 278, 152, 236, 98, 12).fill(C.p);
safeImage(doc, ASSETS.logoHorizDark, M + 294, 174, {fit: [204, 52], align: 'center', valign: 'center'});
doc.font('SansBold').fontSize(7.5).fillColor(C.slate).text('Horizontal · On Brand Teal', M + 278, 257, {width: 236, align: 'center'});

// Stacked, Icon, Wordmark
rr(M + 22, 282, 150, 82, 12).fillAndStroke('#FFFFFF', C.line);
safeImage(doc, ASSETS.logoStacked, M + 52, 290, {fit: [90, 66], align: 'center', valign: 'center'});

rr(M + 190, 282, 150, 82, 12).fillAndStroke('#FFFFFF', C.line);
safeImage(doc, ASSETS.logoIcon, M + 225, 290, {fit: [80, 66], align: 'center', valign: 'center'});

rr(M + 358, 282, 156, 82, 12).fill(C.dark);
safeImage(doc, ASSETS.wordmarkDark, M + 370, 304, {fit: [132, 36], align: 'center', valign: 'center'});

// Android Launcher Icons card
rr(M + 558, 94, W - M * 2 - 558, 290, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Android Adaptive & PlayStore Icons', M + 580, 112);
doc.font('Sans').fontSize(8.5).fillColor(C.slate).text('Safe-zone padded icons (108dp base, 66dp keyline)', M + 580, 128);

// 512px PlayStore
rr(M + 580, 154, 140, 140, 28).fillAndStroke('#FFFFFF', C.line);
safeImage(doc, ASSETS.appIcon, M + 588, 162, {fit: [124, 124]});
doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text('PlayStore 512x512', M + 580, 302, {width: 140, align: 'center'});

// Adaptive Circle safe zone diagram
const acx = M + 805, acy = 224;
doc.circle(acx, acy, 64).fillAndStroke('#F2F7F8', C.line);
doc.circle(acx, acy, 45).lineWidth(1).dash(3, {space: 2}).strokeColor(C.aqua).stroke();
doc.undash();
safeImage(doc, ASSETS.logoIcon, acx - 32, acy - 32, {fit: [64, 64]});
doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text('Adaptive Safe Zone', acx - 70, 302, {width: 140, align: 'center'});
doc.font('Sans').fontSize(6.5).fillColor(C.slate).text('10–15% Margin · No Clipping', acx - 70, 314, {width: 140, align: 'center'});

// Size ladder
const sizes = [
  ['xxxhdpi', '192 px', 48],
  ['xxhdpi', '144 px', 38],
  ['xhdpi', '96 px', 30],
  ['hdpi', '72 px', 24],
  ['mdpi', '48 px', 18],
];
doc.font('SansBold').fontSize(8).fillColor(C.p).text('MIPMAP DENSITY LADDER', M + 912, 160);
sizes.forEach(([d, px, sz], i) => {
  const sy = 180 + i * 32;
  safeImage(doc, ASSETS.logoIcon, M + 912, sy, {fit: [sz * 0.52, sz * 0.52]});
  doc.font('SansBold').fontSize(8).fillColor(C.ink).text(d, M + 946, sy + 4);
  doc.font('Sans').fontSize(7.5).fillColor(C.slate).text(px, M + 1005, sy + 4);
});

// Color System (60-30-10)
rr(M, 402, W - M * 2, 198, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Color Token System  ·  60-30-10 Distribution Rule', M + 22, 420);
doc.font('Sans').fontSize(8.5).fillColor(C.slate).text('60% Neutral Canvas (#F6FAFB / #FFFFFF)  ·  30% Brand Teal Structure (#0D5C6A / #0A4955)  ·  10% High-Intent Accents (#F97E4E / #26B3BD)', M + 22, 436);

const palette = [
  ['Primary Teal', '#0D5C6A', 'Sidebar, Primary CTA'],
  ['Pressed Teal', '#0A4955', 'Hover / Active Rail'],
  ['Aqua', '#26B3BD', 'Charts, Highlights'],
  ['Teal Tint', '#E8F6F7', 'Active Surface Fill'],
  ['Coral Accent', '#F97E4E', 'Hero CTA, Alerts'],
  ['Amber Star', '#F5B73B', 'Ratings, Pending'],
  ['Success Green', '#16A34A', 'Approved / Active'],
  ['Warning Amber', '#D97706', 'Pending Review'],
  ['Danger Red', '#DC2626', 'Reject / Suspend'],
  ['Canvas BG', '#F6FAFB', 'App Backdrop'],
  ['Ink Primary', '#0F1F24', 'Headings / Body'],
  ['Slate Text', '#55666C', 'Secondary Copy'],
];
palette.forEach(([name, hex, use], i) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  const px = M + 22 + col * 179;
  const py = 462 + row * 64;
  rr(px, py, 165, 52, 8).fillAndStroke('#FAFCFD', C.line);
  rr(px + 8, py + 8, 36, 36, 6).fillAndStroke(hex, C.line);
  doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text(name, px + 52, py + 11, {width: 108, lineBreak: false});
  doc.font('MonoBold').fontSize(8).fillColor(C.p).text(hex, px + 52, py + 24);
  doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(use, px + 52, py + 36, {width: 108, lineBreak: false});
});

// Typography & Character Cast
rr(M, 618, 530, 174, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Typography Scale & Tabular Numerals', M + 22, 636);
const typeRows = [
  ['Display Hero', 'Plus Jakarta Sans · 40–76px · 800', 'Because Care Begins'],
  ['Page Heading', 'Inter / Jakarta · 28px · 700', 'Professionals Directory'],
  ['Card Section', 'Inter · 16px · 600', 'Appointments, last 7 days'],
  ['Body & Table', 'Inter · 14px · 400 / 500', 'Dr. Ayesha Khan · Lahore'],
  ['KPI / Monospace', 'JetBrains Mono · tabular-nums', 'HC-261227-A9F2 · 1,420'],
  ['Urdu RTL Support', 'dir="rtl" · Line-height 1.85', 'Disclaimer & Localization Ready'],
];
typeRows.forEach(([role, spec, sample], i) => {
  const ty = 662 + i * 20;
  doc.font('SansBold').fontSize(8).fillColor(C.p).text(role, M + 22, ty);
  doc.font('Sans').fontSize(7.5).fillColor(C.slate).text(spec, M + 125, ty);
  doc.font('SansBold').fontSize(8).fillColor(C.ink).text(sample, M + 325, ty, {width: 185, align: 'right'});
  if (i < typeRows.length - 1) doc.moveTo(M + 22, ty + 14).lineTo(M + 508, ty + 14).lineWidth(0.5).strokeColor(C.line).stroke();
});

// Official Character Illustrations showcase
rr(M + 548, 618, W - M * 2 - 548, 174, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Official Care Team Characters (Transparent PNGs)', M + 570, 636);
const chars = [
  ['Doctor', ASSETS.doctor],
  ['Nurse', ASSETS.nurse],
  ['Physio', ASSETS.physio],
  ['Midwife', ASSETS.midwife],
  ['Family', ASSETS.family],
  ['Approved', ASSETS.approved],
];
chars.forEach(([label, file], i) => {
  const cx = M + 570 + i * 87;
  rr(cx, 662, 78, 98, 10).fill(C.bg);
  safeImage(doc, file, cx + 6, 668, {fit: [66, 86], align: 'center', valign: 'bottom'});
  doc.font('SansBold').fontSize(7).fillColor(C.slate).text(label, cx, 766, {width: 78, align: 'center'});
});

footerBar(2, TOTAL_PAGES);

// =====================================================================
// PAGE 3 — MOTION, 6-LAYER ANIMATED LOGO & SCROLL-STORY CHOREOGRAPHY
// =====================================================================
doc.addPage();
pageBg(C.bg);
headerBar('03', 'Motion Architecture', 'Animations, Scroll-Story & Counter Choreography', 'GSAP 3.12 + Lenis · GPU Compositor Only');

// Top band: 6-Layer AnimatedLogo Assembly
rr(M, 94, W - M * 2, 232, 14).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(13).fillColor(C.ink).text('1. AnimatedLogo — 6-Layer Cut-Out Assembly Sequence', M + 22, 112);
doc.font('Sans').fontSize(8.5).fillColor(C.slate).text('File: src/brand/AnimatedLogo.tsx  ·  Modes: assemble (splash), live (infinite loop with viewport pause), loader, static (reduced-motion)', M + 22, 129);

const layers = [
  ['01', 'hands_left & right', 'Cradle Motion', 'Sweeps in from edges & rocks gently (±2°)'],
  ['02', 'heart', 'Heartbeat Pulse', 'Scale 1.0 → 1.06 dual-beat every 1.6s'],
  ['03', 'roof_left & right', 'Roof Breathe', 'Drops softly to crown & breathes vertically'],
  ['04', 'flame', 'Warm Flicker', 'Micro scale/rotate warm glow inside roof'],
  ['05', 'Parallax Layer', 'Mouse / Tilt Follow', 'quickTo GPU translate driven by cursor/gyro'],
  ['06', 'Reduced Motion', 'WCAG Compliance', 'Falls back instantly to static crisp mark'],
];
layers.forEach(([num, name, anim, detail], i) => {
  const lx = M + 22 + i * 179;
  rr(lx, 158, 166, 146, 10).fill(i === 1 ? C.accTint : i === 3 ? '#FEF3C7' : C.tint);
  doc.font('SansBold').fontSize(10).fillColor(i === 1 ? C.acc : C.p).text(num, lx + 12, 172);
  doc.circle(lx + 144, 177, 11).fill('#FFFFFF');
  doc.font('SansBold').fontSize(7.5).fillColor(C.p).text('GPU', lx + 133, 174, {width: 22, align: 'center'});
  doc.font('SansBold').fontSize(10).fillColor(C.ink).text(name, lx + 12, 200, {width: 142});
  doc.font('SansBold').fontSize(8).fillColor(C.pipe).text(anim, lx + 12, 224);
  doc.font('Sans').fontSize(7.8).fillColor(C.slate).text(detail, lx + 12, 244, {width: 142, lineGap: 2.5});
  if (i < layers.length - 1) {
    doc.moveTo(lx + 166, 231).lineTo(lx + 179, 231).lineWidth(1.5).strokeColor(C.pipe).stroke();
    doc.polygon([lx + 179, 231], [lx + 173, 227], [lx + 173, 235]).fill(C.pipe);
  }
});

// Middle band: User-requested Pinned Scroll Story (Patients -> Explore -> Professionals -> Appointments -> Completed)
rr(M, 344, W - M * 2, 250, 14).fill(C.dark);
doc.font('SansBold').fontSize(13).fillColor('#FFFFFF').text('2. Live Count-Up Scroll Story (Odometer Sequence on Explore)', M + 22, 362);
doc.font('Sans').fontSize(8.5).fillColor('#9EC7CD').text('Uses CSS position:sticky + GSAP ScrollTrigger — smoothly rolls digits as the user scrolls from Patients → Verified Professionals → Appointments → Completed Visits', M + 22, 379);

const stages = [
  ['01 / 04', '1,248', 'Patients in your care', 'Odometer rolls 0 → 1,248 with cubic-bezier(.16,1,.3,1). Aqua ambient glow activates.', C.aqua],
  ['02 / 04', '184', 'Verified professionals', 'Explore reveals live approved doctors, nurses & physios. Glow shifts to warm Coral.', C.acc],
  ['03 / 04', '3,920', 'Appointments tracked', 'Bookings counter updates in real time via Firestore snapshot. Glow shifts to Gold.', C.star],
  ['04 / 04', '3,412', 'Visits completed', 'Delivered home-care visits lock into summary strip. Glow settles to Success Green.', C.ok],
];
stages.forEach(([step, num, label, desc, glow], i) => {
  const sx = M + 22 + i * 268;
  rr(sx, 408, 248, 160, 14).fill('#0A2F37');
  rr(sx, 408, 248, 160, 14).lineWidth(1).strokeColor(glow).stroke();
  doc.font('SansBold').fontSize(7.5).fillColor(glow).text(step, sx + 16, 424);
  doc.font('SansBold').fontSize(38).fillColor('#FFFFFF').text(num, sx + 16, 444);
  doc.font('SansBold').fontSize(11).fillColor('#FFFFFF').text(label, sx + 16, 492);
  doc.font('Sans').fontSize(8).fillColor('#B6D6DA').text(desc, sx + 16, 512, {width: 216, lineGap: 2});
  if (i < stages.length - 1) {
    // Arrow connector between stages
    doc.moveTo(sx + 248, 488).lineTo(sx + 268, 488).lineWidth(2).strokeColor(glow).stroke();
    doc.polygon([sx + 268, 488], [sx + 261, 483], [sx + 261, 493]).fill(glow);
  }
});
// Progress bar visual
rr(M + 22, 578, W - M * 2 - 44, 4, 2).fill('#1A4E57');
rr(M + 22, 578, (W - M * 2 - 44) * 0.62, 4, 2).fill(C.aqua);

// Bottom band: Micro-interactions & Smooth Performance Budget
const micro = [
  ['Magnetic CTA Buttons', '180ms Elastic Spring', 'Primary buttons subtly track pointer offset on desktop hover, settling instantly on tap for mobile.'],
  ['Click Ripple Feedback', '520ms Radial Wave', 'Hardware-accelerated CSS transform scale(.25→1) opacity fade on every button, row, and nav tab.'],
  ['Celebrate Approval Toast', '1.8s Particle Burst', 'On approving a doctor, approved.png hops in with 16 sparkle & heart sprites radiating outward.'],
  ['Sidebar Sliding Indicator', '450ms Spring Rail', 'Single white indicator pill glides via translateY(index × 52px) between active admin tabs.'],
  ['Card Cursor Spotlight', 'Radial Teal Sheen', 'Soft 260px radial gradient follows cursor over desktop cards without causing layout repaint.'],
  ['Mobile 60fps Guarantee', 'Compositor Only', 'Animates ONLY transform, opacity, and filter — zero width/height/top/left layout thrashing.'],
];
annotationPanel(micro.map((m, i) => ({
  n: i + 1,
  title: m[0],
  kind: m[1],
  desc: m[2],
  action: 'Smooth GPU Layer · Reduced-Motion Safe',
  color: i === 2 ? C.acc : C.p,
  badgeBg: i === 2 ? C.accTint : C.tint,
})), 626);

footerBar(3, TOTAL_PAGES);

// =====================================================================
// SCREEN BLUEPRINT BUILDER (REUSABLE FOR PAGES 4–15)
// =====================================================================
function buildScreenPage(cfg) {
  doc.addPage();
  pageBg(C.bg);
  headerBar(cfg.num, cfg.section, cfg.title, cfg.subtitle, cfg.isNew);

  // Desktop Canvas (left)
  const dx = M, dy = 96, dw = 825, dh = 440;
  const dc = desktopFrame(dx, dy, dw, dh, cfg.url);

  // Mobile Phone Canvas (right corner)
  const px = M + 855, py = 96, pw = 250, ph = 426;
  const pc = phoneFrame(px, py, pw, ph, cfg.phoneLabel || 'NATIVE ANDROID PREVIEW');

  // Render screen-specific desktop & phone contents
  cfg.renderDesktop(dc);
  cfg.renderPhone(pc);

  // Draw numbered pipeline callouts cleanly between desktop frame and cards
  const panelStartY = 596;
  const cols = 3;
  const gapX = 16;
  const cardW = (W - M * 2 - gapX * (cols - 1)) / cols;
  cfg.callouts.forEach((co, idx) => {
    const col = idx % cols;
    const badgeX = M + col * (cardW + gapX) + 20;
    if (co.showLine) {
      drawCallout(co.n, co.ax, co.ay, badgeX, 562, co.color || C.pipe);
    }
  });

  annotationPanel(cfg.callouts, panelStartY);
  footerBar(cfg.pageNum, TOTAL_PAGES);
}

// ---------- PAGE 4: SCREEN 01 — SPLASH & ADMIN LOGIN ----------
buildScreenPage({
  pageNum: 4,
  num: '04',
  section: 'Screen 01 · Auth Entry',
  title: 'Admin Login & Animated Splash Entry',
  subtitle: 'Firebase Auth + Role Guard + 6-Layer Logo',
  url: 'https://admin.homigocare.pk/login',
  renderDesktop: ({cx, cy, cw, ch}) => {
    // Left dark brand split
    doc.rect(cx, cy, cw * 0.54, ch).fill(C.dark);
    doc.circle(cx + 340, cy + 200, 170).fill('#0A4955');
    rr(cx + 28, cy + 24, 150, 36, 10).fill('#FFFFFF');
    safeImage(doc, ASSETS.logoHoriz, cx + 38, cy + 31, {fit: [130, 22], align: 'center', valign: 'center'});
    safeImage(doc, ASSETS.logoIcon, cx + 275, cy + 95, {fit: [135, 135]});
    doc.font('SansBold').fontSize(22).fillColor('#FFFFFF').text('Because Care Begins', cx + 28, cy + 168);
    doc.font('SansBold').fontSize(22).fillColor(C.aqua).text('at Home|', cx + 28, cy + 195);
    doc.font('Sans').fontSize(9).fillColor('#B6D6DA').text('Control room for verified home healthcare professionals, patients and appointments.', cx + 28, cy + 232, {width: 245, lineGap: 2});
    ['Approve & verify professionals', 'Monitor every appointment live', 'Full audit trail of admin actions'].forEach((t, i) => {
      doc.circle(cx + 34, cy + 292 + i * 22, 4).fill(C.acc);
      doc.font('Sans').fontSize(8.5).fillColor('#E0F2F4').text(t, cx + 46, cy + 288 + i * 22);
    });
    doc.font('Sans').fontSize(7).fillColor('#7DA7AE').text('Powered by Firebase Authentication & Firestore', cx + 28, cy + ch - 26);

    // Right login card
    doc.rect(cx + cw * 0.54, cy, cw * 0.46, ch).fill(C.bg);
    const fx = cx + cw * 0.54 + 54, fy = cy + 36, fw = 270, fh = 340;
    rr(fx, fy, fw, fh, 16).fillAndStroke('#FFFFFF', C.line);
    safeImage(doc, ASSETS.logoStacked, fx + fw / 2 - 42, fy + 16, {fit: [84, 58]});
    doc.font('SansBold').fontSize(15).fillColor(C.ink).text('Admin sign in', fx + 24, fy + 86);
    doc.font('Sans').fontSize(8).fillColor(C.slate).text('Authorised administrators only.', fx + 24, fy + 106);
    // Inputs
    doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text('Email', fx + 24, fy + 132);
    rr(fx + 24, fy + 145, fw - 48, 30, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(8).fillColor(C.muted).text('admin@homigocare.pk', fx + 34, fy + 156);
    doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text('Password', fx + 24, fy + 186);
    rr(fx + 24, fy + 199, fw - 48, 30, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(8).fillColor(C.muted).text('••••••••••••', fx + 34, fy + 210);
    // Sign in button
    rr(fx + 24, fy + 248, fw - 48, 34, 17).fill(C.p);
    doc.font('SansBold').fontSize(9.5).fillColor('#FFFFFF').text('Sign in', fx + 24, fy + 260, {width: fw - 48, align: 'center'});
    // Blueprint button
    rr(fx + 24, fy + 292, fw - 48, 26, 13).fillAndStroke(C.tint, C.aqua);
    doc.font('SansBold').fontSize(7.5).fillColor(C.p).text('Open UI/UX Blueprint & PDF Studio', fx + 24, fy + 301, {width: fw - 48, align: 'center'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 118).fill(C.p);
    safeImage(doc, ASSETS.logoHorizDark, sx + 48, sy + 20, {fit: [140, 44]});
    doc.font('SansBold').fontSize(10).fillColor('#FFFFFF').text('Because Care Begins at Home', sx + 16, sy + 76, {width: sw - 32, align: 'center'});
    // Mobile login card
    rr(sx + 14, sy + 100, sw - 28, 250, 16).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(13).fillColor(C.ink).text('Admin sign in', sx + 28, sy + 120);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Authorised administrators only.', sx + 28, sy + 138);
    rr(sx + 28, sy + 160, sw - 56, 30, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.5).fillColor(C.muted).text('Email address', sx + 38, sy + 171);
    rr(sx + 28, sy + 200, sw - 56, 30, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.5).fillColor(C.muted).text('Password', sx + 38, sy + 211);
    rr(sx + 28, sy + 246, sw - 56, 34, 17).fill(C.p);
    doc.font('SansBold').fontSize(9).fillColor('#FFFFFF').text('Sign in', sx + 28, sy + 259, {width: sw - 56, align: 'center'});
    rr(sx + 28, sy + 290, sw - 56, 26, 13).fillAndStroke(C.tint, C.aqua);
    doc.font('SansBold').fontSize(7).fillColor(C.p).text('UI/UX Blueprint & PDF', sx + 28, sy + 300, {width: sw - 56, align: 'center'});
    doc.font('Sans').fontSize(6.8).fillColor(C.slate).text('5-Attempt Lockout · 30s Cooldown', sx + 16, sy + sh - 22, {width: sw - 32, align: 'center'});
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 340, ay: 270, title: 'AnimatedLogo Stage', kind: 'MOTION', desc: '6-layer PNG emblem assembles on splash (1.5s) then runs infinite heartbeat, flame flicker, and cursor parallax.', action: 'Respects prefers-reduced-motion'},
    {n: 2, showLine: true, ax: M + 150, ay: 325, title: 'Typewriter Hero Headline', kind: 'BRAND COPY', desc: 'Character-by-character typing intro with Coral caret highlighting core promise alongside 3 security highlights.', action: 'Instant DOM text for screen readers'},
    {n: 3, showLine: true, ax: M + 635, ay: 405, title: 'Role-Gated Sign In Button', kind: 'PRIMARY CTA', desc: 'Authenticates via Firebase Auth, checks ADMIN_EMAIL or role=admin custom claim, signs out unauthorised accounts.', action: '5 wrong tries trigger 30s lock'},
    {n: 4, showLine: false, title: 'Password Visibility Toggle', kind: 'ACCESSIBILITY', desc: 'Inline eye icon switches input type text/password without losing focus or clearing typed credentials.', action: '44x44px touch target on Android'},
    {n: 5, showLine: false, title: 'Forgot Password Helper', kind: 'SUPPORT', desc: 'Expands quiet guidance pointing admins to Firebase Console Authentication or system developer contact.', action: 'Inline alert banner, no popup'},
    {n: 6, showLine: false, title: 'Blueprint & PDF Shortcut', kind: 'DOCUMENTATION', desc: 'Direct entry to the interactive UI/UX Blueprint Studio and downloadable A3 PDF without requiring credentials.', action: 'Opens live preview + PDF export'},
  ],
});

// ---------- PAGE 5: SCREEN 02 — DASHBOARD HERO & LIVE COUNT STORY ----------
buildScreenPage({
  pageNum: 5,
  num: '05',
  section: 'Screen 02 · Overview',
  title: 'Dashboard Hero, Scroll-Story Counter & KPIs',
  subtitle: 'Live Firestore Snapshots · Odometer Roll-Up',
  url: 'https://admin.homigocare.pk/dashboard',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 0);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Dashboard');

    // Hero Banner with Live AnimatedLogo (clipped cleanly to card radius)
    doc.save();
    rr(mx + 16, cy + 44, mw - 32, 118, 16).clip();
    doc.rect(mx + 16, cy + 44, mw - 32, 118).fill(C.dark);
    doc.circle(mx + mw - 120, cy + 100, 72).fill('#0E525F');
    doc.restore();
    safeImage(doc, ASSETS.logoIcon, mx + mw - 150, cy + 62, {fit: [86, 86]});
    doc.font('SansBold').fontSize(6.5).fillColor(C.aqua).text('SUNDAY, 27 DECEMBER', mx + 34, cy + 60);
    doc.font('SansBold').fontSize(20).fillColor('#FFFFFF').text('Good morning, Admin.', mx + 34, cy + 74);
    doc.font('Sans').fontSize(8).fillColor('#B6D6DA').text('Your care network at a glance. Every number below is live from Firestore.', mx + 34, cy + 100);
    rr(mx + 34, cy + 120, 118, 24, 12).fill(C.acc);
    doc.font('SansBold').fontSize(7.5).fillColor('#2B1100').text('Review 6 pending', mx + 34, cy + 129, {width: 118, align: 'center'});
    doc.font('Sans').fontSize(7).fillColor('#8CB2B8').text('↓ Scroll to explore counts', mx + 164, cy + 129);

    // 4-Stage Pinned Count Strip (previewing user's patient->pro explore counter!)
    rr(mx + 16, cy + 172, mw - 32, 60, 12).fill('#073038');
    [['1,248', 'PATIENTS', C.aqua], ['184', 'VERIFIED PROS', C.acc], ['3,920', 'APPOINTMENTS', C.star], ['3,412', 'COMPLETED', C.ok]].forEach(([v, l, c], i) => {
      const sx = mx + 30 + i * 164;
      doc.font('SansBold').fontSize(20).fillColor('#FFFFFF').text(v, sx, cy + 186);
      doc.font('SansBold').fontSize(6.5).fillColor(c).text(l, sx, cy + 211);
      if (i < 3) doc.moveTo(sx + 144, cy + 184).lineTo(sx + 144, cy + 220).lineWidth(0.6).strokeColor('#1D5560').stroke();
    });

    // 6 KPI Cards row
    const kpis = [['1,248', 'Patients'], ['184', 'Approved'], ['6', 'Pending'], ['3,920', 'Bookings'], ['42', 'Today'], ['3,412', 'Completed']];
    const kw = (mw - 32 - 5 * 8) / 6;
    kpis.forEach(([v, l], i) => {
      const kx = mx + 16 + i * (kw + 8);
      rr(kx, cy + 242, kw, 48, 10).fillAndStroke('#FFFFFF', i === 2 ? C.warn : C.line);
      doc.font('SansBold').fontSize(14).fillColor(i === 2 ? C.warn : C.ink).text(v, kx + 10, cy + 252);
      doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(l, kx + 10, cy + 271);
    });

    // Bottom 3 Analytics Cards
    const by = cy + 300, bh = 100;
    rr(mx + 16, by, 260, bh, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Appointments · Last 7 Days', mx + 28, by + 10);
    miniBarChart(mx + 28, by + 26, 236, 66, [18, 24, 21, 35, 29, 42, 31], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

    rr(mx + 286, by, 198, bh, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Professionals by Specialty', mx + 298, by + 10);
    donut(mx + 340, by + 58, 26, [[0.38, C.p], [0.27, C.aqua], [0.2, C.acc], [0.15, C.star]]);
    [['Doctor', C.p], ['Nurse', C.aqua], ['Physio', C.acc], ['Midwife', C.star]].forEach(([t, c], i) => {
      doc.rect(mx + 382, by + 36 + i * 14, 7, 7).fill(c);
      doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(t, mx + 394, by + 36 + i * 14);
    });

    rr(mx + 494, by, mw - 510, bh, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Pending Approvals', mx + 506, by + 10);
    ['Dr. Sana Tariq', 'Nurse Bilal Ahmed', 'Physio Hina Malik'].forEach((n, i) => {
      doc.circle(mx + 516, by + 36 + i * 20, 7).fill(C.tint);
      doc.font('SansBold').fontSize(6.5).fillColor(C.ink).text(n, mx + 528, by + 33 + i * 20);
      pill(mx + mw - 72, by + 30 + i * 20, 'PENDING', '#92400E', C.warnt, 44);
    });
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 42).fill('#FFFFFF');
    doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Overview', sx + 14, sy + 14);
    doc.circle(sx + sw - 24, sy + 21, 10).fill(C.tint);
    // Compact dark hero
    rr(sx + 12, sy + 52, sw - 24, 96, 14).fill(C.dark);
    doc.font('SansBold').fontSize(12).fillColor('#FFFFFF').text('Good morning, Admin', sx + 24, sy + 68);
    doc.font('Sans').fontSize(7).fillColor('#A9CFD4').text('6 pending applications waiting.', sx + 24, sy + 86);
    rr(sx + 24, sy + 106, 102, 24, 12).fill(C.acc);
    doc.font('SansBold').fontSize(7).fillColor('#2B1100').text('Review Pending', sx + 24, sy + 115, {width: 102, align: 'center'});
    // Odometer 2x2 grid
    [['1,248', 'Patients'], ['184', 'Verified Pros'], ['42', 'Today Visits'], ['6', 'Pending']].forEach(([v, l], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const kx = sx + 12 + col * ((sw - 32) / 2 + 8);
      const ky = sy + 160 + row * 60;
      rr(kx, ky, (sw - 32) / 2, 52, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('SansBold').fontSize(16).fillColor(i === 3 ? C.warn : C.p).text(v, kx + 12, ky + 11);
      doc.font('Sans').fontSize(7).fillColor(C.slate).text(l, kx + 12, ky + 32);
    });
    // Mini chart card
    rr(sx + 12, sy + 286, sw - 24, 58, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text('Last 7 Days Visits', sx + 22, sy + 295);
    miniBarChart(sx + 22, sy + 305, sw - 44, 34, [18, 24, 21, 35, 29, 42, 31], ['M', 'T', 'W', 'T', 'F', 'S', 'S']);
    phoneBottomNav(sx, sy, sw, sh, 0);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 215, ay: 256, title: 'Review Pending CTA', kind: 'PRIMARY ACTION', desc: 'Coral accent button jumps straight to Professionals filtered on pending applications; badge shows live count.', action: 'Navigates to /professionals'},
    {n: 2, showLine: true, ax: M + 400, ay: 325, title: 'Odometer Scroll Story', kind: 'ANIMATION', desc: 'Rolling digit strip transitions from Patients → Verified Professionals → Appointments → Completed as user explores.', action: 'GSAP ScrollTrigger + CSS sticky'},
    {n: 3, showLine: true, ax: M + 690, ay: 455, title: 'Pending Approvals Queue', kind: 'LIVE LIST', desc: 'Real-time snapshot of waiting doctors, nurses, and therapists. Tapping a row opens the verification drawer directly.', action: 'Focuses drawer on target UID'},
    {n: 4, showLine: false, title: 'Global Search (Ctrl + K)', kind: 'KEYBOARD CMD', desc: 'Searches professionals, patients, and booking IDs simultaneously with avatar preview dropdown.', action: 'Instant keyboard shortcut'},
    {n: 5, showLine: false, title: '7-Day Bar Chart & Donut', kind: 'ANALYTICS', desc: 'Compares weekly appointment volume and breaks down approved professionals by specialty using SVG arcs.', action: 'Auto-recalculates from Firestore'},
    {n: 6, showLine: false, title: 'Bottom Thumb Tab Bar', kind: 'MOBILE NAV', desc: 'Android view collapses the 272px sidebar into a smooth 5-tab fixed bottom bar with safe-area padding.', action: '44x44px hitboxes · Zero overflow'},
  ],
});

// ---------- PAGE 6: SCREEN 03 — PROFESSIONALS & APPROVAL DRAWER ----------
buildScreenPage({
  pageNum: 6,
  num: '06',
  section: 'Screen 03 · Care Team',
  title: 'Professionals Directory & Verification Drawer',
  subtitle: 'Status Tabs · Document Preview · Approve / Celebrate',
  url: 'https://admin.homigocare.pk/professionals',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 1);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Professionals');

    // ProBanner with real doctor character
    rr(mx + 16, cy + 44, mw - 270, 96, 14).fillAndStroke(C.tint, '#CFE9EC');
    doc.font('SansBold').fontSize(6.5).fillColor(C.p).text('NEEDS YOUR REVIEW', mx + 30, cy + 60);
    doc.font('SansBold').fontSize(15).fillColor(C.ink).text('6 applications are waiting', mx + 30, cy + 74);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Open a row, inspect licenses & photos, then approve or reject with a reason.', mx + 30, cy + 98, {width: 280});
    safeImage(doc, ASSETS.doctor, mx + mw - 365, cy + 46, {fit: [96, 94], align: 'center', valign: 'bottom'});

    // Status tabs + table
    const tx = mx + 16, ty = cy + 152, tw = mw - 270;
    rr(tx, ty, tw, 240, 12).fillAndStroke('#FFFFFF', C.line);
    ['All (198)', 'Pending (6)', 'Approved (184)', 'Rejected (5)', 'Suspended (3)'].forEach((t, i) => {
      doc.font(i === 1 ? 'SansBold' : 'Sans').fontSize(7.2).fillColor(i === 1 ? C.p : C.slate).text(t, tx + 14 + i * 82, ty + 14);
      if (i === 1) doc.rect(tx + 96, ty + 27, 56, 2).fill(C.p);
    });
    doc.moveTo(tx, ty + 29).lineTo(tx + tw, ty + 29).lineWidth(0.7).strokeColor(C.line).stroke();
    // Table rows
    const rows = [
      ['Dr. Ayesha Khan', 'Cardiologist · Lahore', '8 yrs', 'PENDING', '#92400E', C.warnt],
      ['Nurse Bilal Ahmed', 'ICU Nurse · Karachi', '5 yrs', 'PENDING', '#92400E', C.warnt],
      ['Dr. Omar Siddiqui', 'Pediatrician · Islamabad', '12 yrs', 'APPROVED', C.ok, C.okt],
      ['Physio Hina Malik', 'Ortho Physio · Lahore', '6 yrs', 'APPROVED', C.ok, C.okt],
      ['Midwife Sadia Noor', 'Midwife · Rawalpindi', '9 yrs', 'REJECTED', C.bad, C.badt],
    ];
    rows.forEach(([n, s, e, st, fg, bg], i) => {
      const ry = ty + 44 + i * 38;
      doc.circle(tx + 24, ry + 11, 10).fill(C.tint);
      doc.font('SansBold').fontSize(8).fillColor(C.ink).text(n, tx + 42, ry + 4);
      doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(s, tx + 42, ry + 15);
      doc.font('Sans').fontSize(7.5).fillColor(C.slate).text(e, tx + 246, ry + 9);
      pill(tx + tw - 76, ry + 6, st, fg, bg, 62);
      if (i < rows.length - 1) doc.moveTo(tx + 12, ry + 30).lineTo(tx + tw - 12, ry + 30).lineWidth(0.5).strokeColor(C.line).stroke();
    });

    // Slide-Over Verification Drawer on Right
    const rx = mx + mw - 242, ry = cy + 32, rw = 242, rh = ch - 32;
    doc.rect(rx, ry, rw, rh).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Dr. Ayesha Khan', rx + 16, ry + 16);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Cardiologist · Lahore', rx + 16, ry + 32);
    pill(rx + 16, ry + 48, 'PENDING', '#92400E', C.warnt, 56);
    safeImage(doc, ASSETS.approved, rx + 158, ry + 40, {fit: [68, 72]});
    // KV details
    [['Phone', '+92 300 4412890'], ['License No.', 'PMDC-88412-P'], ['Experience', '8 Years'], ['Visit Fee', 'PKR 3,500']].forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      doc.font('Sans').fontSize(6.2).fillColor(C.muted).text(k, rx + 16 + col * 108, ry + 122 + row * 30);
      doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text(v, rx + 16 + col * 108, ry + 132 + row * 30);
    });
    // Documents
    doc.font('SansBold').fontSize(7).fillColor(C.slate).text('DOCUMENTS', rx + 16, ry + 196);
    ['PMDC License.pdf', 'CNIC Front & Back.jpg'].forEach((d, i) => {
      rr(rx + 16, ry + 210 + i * 28, rw - 32, 22, 6).fillAndStroke(C.bg, C.line);
      doc.font('Sans').fontSize(7).fillColor(C.ink).text(d, rx + 26, ry + 218 + i * 28);
      doc.font('SansBold').fontSize(7).fillColor(C.p).text('View', rx + rw - 48, ry + 218 + i * 28);
    });
    // Footer actions
    doc.moveTo(rx, ry + rh - 52).lineTo(rx + rw, ry + rh - 52).lineWidth(0.7).strokeColor(C.line).stroke();
    rr(rx + 14, ry + rh - 40, 102, 28, 14).fill(C.p);
    doc.font('SansBold').fontSize(8).fillColor('#FFFFFF').text('Approve', rx + 14, ry + rh - 30, {width: 102, align: 'center'});
    rr(rx + 124, ry + rh - 40, 102, 28, 14).fillAndStroke('#FFFFFF', C.bad);
    doc.font('SansBold').fontSize(8).fillColor(C.bad).text('Reject', rx + 124, ry + rh - 30, {width: 102, align: 'center'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Professionals', sx + 14, sy + 13);
    rr(sx + sw - 54, sy + 10, 42, 20, 10).fill(C.p);
    doc.font('SansBold').fontSize(7).fillColor('#FFFFFF').text('+ Add', sx + sw - 54, sy + 17, {width: 42, align: 'center'});
    // Status pill chips
    ['All', 'Pending 6', 'Approved'].forEach((t, i) => {
      rr(sx + 12 + i * 71, sy + 48, 65, 22, 11).fill(i === 1 ? C.p : '#FFFFFF');
      doc.font('SansBold').fontSize(6.5).fillColor(i === 1 ? '#FFFFFF' : C.slate).text(t, sx + 12 + i * 71, sy + 56, {width: 65, align: 'center'});
    });
    // Compact mobile pro cards
    [['Dr. Ayesha Khan', 'Cardiologist · Lahore', 'PENDING'], ['Nurse Bilal Ahmed', 'ICU Nurse · Karachi', 'PENDING'], ['Dr. Omar Siddiqui', 'Pediatrician · Isb', 'APPROVED']].forEach(([n, s, st], i) => {
      const cy = sy + 82 + i * 82;
      rr(sx + 12, cy, sw - 24, 72, 12).fillAndStroke('#FFFFFF', C.line);
      doc.circle(sx + 38, cy + 32, 16).fill(C.tint);
      doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text(n, sx + 62, cy + 16);
      doc.font('Sans').fontSize(6.8).fillColor(C.slate).text(s, sx + 62, cy + 30);
      pill(sx + 62, cy + 46, st, st === 'APPROVED' ? C.ok : '#92400E', st === 'APPROVED' ? C.okt : C.warnt, 52);
    });
    phoneBottomNav(sx, sy, sw, sh, 1);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 465, ay: 205, title: 'Dynamic ProBanner', kind: 'CHARACTER ART', desc: 'Illustration and copy swap automatically per active tab (Pending, Approved, Rejected, Suspended).', action: 'GSAP pop-in & breathing idle loop'},
    {n: 2, showLine: true, ax: M + 310, ay: 290, title: 'Status Segmented Tabs', kind: 'FILTER BAR', desc: 'Real-time counters for every lifecycle stage. Switching tabs filters the DataTable instantaneously.', action: 'Zero extra network round-trips'},
    {n: 3, showLine: true, ax: M + 740, ay: 495, title: 'Approve / Reject Footer', kind: 'VERIFICATION CTA', desc: 'Calls /api/admin/professional-status; Approve triggers Celebrate confetti toast; Reject requires a reason dialog.', action: 'Sends push & email notification'},
    {n: 4, showLine: false, title: 'Signed Document Viewer', kind: 'SECURITY', desc: 'Private PMDC licenses & CNIC photos are fetched using short-lived signed Cloudinary URLs from the server.', action: 'Prevents public file exposure'},
    {n: 5, showLine: false, title: 'Export Filtered CSV', kind: 'DATA ACTION', desc: 'One-click CSV export respecting active tab, city, and search filters for offline compliance reviews.', action: 'Generates dated .csv download'},
    {n: 6, showLine: false, title: 'Add / Edit FormModal', kind: 'CRUD MODAL', desc: 'Validates phone (+92), specialty cascade per profession, experience years, fee in PKR, and photo upload.', action: 'Writes directly to Firestore'},
  ],
});

// ---------- PAGE 7: SCREEN 04 — PATIENTS & FAMILY RECORDS ----------
buildScreenPage({
  pageNum: 7,
  num: '07',
  section: 'Screen 04 · Families',
  title: 'Patients Directory & Family Care Drawer',
  subtitle: 'Family Member Matching · Admin-Only Medical Notes',
  url: 'https://admin.homigocare.pk/patients',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 2);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Patients');
    // PatBanner with family art
    rr(mx + 16, cy + 44, mw - 270, 92, 14).fillAndStroke(C.accTint, '#F8D6C7');
    doc.font('SansBold').fontSize(6.5).fillColor(C.acc).text('FAMILIES WE LOOK AFTER', mx + 30, cy + 60);
    doc.font('SansBold').fontSize(15).fillColor(C.ink).text('1,248 patients registered', mx + 30, cy + 74);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Open any row to view family members, admin-only medical notes & bookings.', mx + 30, cy + 98, {width: 280});
    safeImage(doc, ASSETS.family, mx + mw - 355, cy + 46, {fit: [96, 88], align: 'center', valign: 'bottom'});
    // Table
    const tx = mx + 16, ty = cy + 148, tw = mw - 270;
    rr(tx, ty, tw, 240, 12).fillAndStroke('#FFFFFF', C.line);
    [['Usman Raza', '+92 321 7788991 · Lahore', '38 yrs', 'ACTIVE'], ['Fatima Zahra', '+92 333 1122334 · Karachi', '64 yrs', 'ACTIVE'], ['Kamran Ali', '+92 301 5544332 · Islamabad', '45 yrs', 'SUSPENDED'], ['Amina Bibi', '+92 345 9988776 · Rawalpindi', '71 yrs', 'ACTIVE']].forEach(([n, s, a, st], i) => {
      const ry = ty + 24 + i * 48;
      doc.circle(tx + 24, ry + 13, 11).fill(C.tint);
      doc.font('SansBold').fontSize(8.2).fillColor(C.ink).text(n, tx + 42, ry + 4);
      doc.font('Sans').fontSize(6.8).fillColor(C.slate).text(s, tx + 42, ry + 16);
      doc.font('Sans').fontSize(7.5).fillColor(C.slate).text(a, tx + 245, ry + 10);
      pill(tx + tw - 76, ry + 8, st, st === 'ACTIVE' ? C.ok : C.bad, st === 'ACTIVE' ? C.okt : C.badt, 60);
      if (i < 3) doc.moveTo(tx + 14, ry + 36).lineTo(tx + tw - 14, ry + 36).lineWidth(0.5).strokeColor(C.line).stroke();
    });
    // Drawer
    const rx = mx + mw - 242, ry = cy + 32, rw = 242, rh = ch - 32;
    doc.rect(rx, ry, rw, rh).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Fatima Zahra', rx + 16, ry + 16);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Karachi · +92 333 1122334', rx + 16, ry + 32);
    pill(rx + 16, ry + 48, 'ACTIVE', C.ok, C.okt, 52);
    safeImage(doc, ASSETS.fatherApp, rx + 164, ry + 36, {fit: [62, 74]});
    doc.font('SansBold').fontSize(7).fillColor(C.slate).text('MEDICAL NOTES (ADMIN ONLY)', rx + 16, ry + 120);
    rr(rx + 16, ry + 132, rw - 32, 42, 8).fill(C.bg);
    doc.font('Sans').fontSize(7).fillColor(C.ink).text('Prefers female nurse for morning BP & sugar monitoring visits.', rx + 24, ry + 142, {width: rw - 48});
    doc.font('SansBold').fontSize(7).fillColor(C.slate).text('FAMILY MEMBERS', rx + 16, ry + 188);
    ['Hamza Zahra · Son · 34 yrs', 'Zainab · Granddaughter · 8 yrs'].forEach((m, i) => {
      rr(rx + 16, ry + 202 + i * 26, rw - 32, 20, 6).fillAndStroke('#FFFFFF', C.line);
      doc.font('Sans').fontSize(7).fillColor(C.ink).text(m, rx + 24, ry + 209 + i * 26);
    });
    doc.font('SansBold').fontSize(7).fillColor(C.slate).text('APPOINTMENT HISTORY', rx + 16, ry + 264);
    rr(rx + 16, ry + 278, rw - 32, 24, 6).fill(C.tint);
    doc.font('Sans').fontSize(7).fillColor(C.p).text('2026-12-26 10:00 · Nurse Sara', rx + 24, ry + 286);
    rr(rx + 14, ry + rh - 40, 102, 28, 14).fillAndStroke('#FFFFFF', C.bad);
    doc.font('SansBold').fontSize(8).fillColor(C.bad).text('Suspend', rx + 14, ry + rh - 30, {width: 102, align: 'center'});
    rr(rx + 124, ry + rh - 40, 102, 28, 14).fill(C.p);
    doc.font('SansBold').fontSize(8).fillColor('#FFFFFF').text('Edit', rx + 124, ry + rh - 30, {width: 102, align: 'center'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Patients', sx + 14, sy + 13);
    rr(sx + 12, sy + 50, sw - 24, 30, 10).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.5).fillColor(C.muted).text('Search name, phone, city...', sx + 22, sy + 61);
    [['Usman Raza', 'Lahore · 4 Bookings', 'ACTIVE'], ['Fatima Zahra', 'Karachi · 9 Bookings', 'ACTIVE'], ['Kamran Ali', 'Islamabad · 2 Bookings', 'SUSPENDED']].forEach(([n, s, st], i) => {
      const cy = sy + 92 + i * 78;
      rr(sx + 12, cy, sw - 24, 68, 12).fillAndStroke('#FFFFFF', C.line);
      doc.circle(sx + 38, cy + 32, 16).fill(C.accTint);
      doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text(n, sx + 62, cy + 15);
      doc.font('Sans').fontSize(6.8).fillColor(C.slate).text(s, sx + 62, cy + 29);
      pill(sx + 62, cy + 44, st, st === 'ACTIVE' ? C.ok : C.bad, st === 'ACTIVE' ? C.okt : C.badt, 52);
    });
    phoneBottomNav(sx, sy, sw, sh, 2);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 455, ay: 205, title: 'Smart Family Avatars', kind: 'CHARACTER LOGIC', desc: 'Automatically matches relation text (Dada, Ammi, Son) or age/gender to boy, girl, father, mother, or grandparent art.', action: 'characters.tsx familyChar()'},
    {n: 2, showLine: true, ax: M + 690, ay: 300, title: 'Admin-Only Medical Notes', kind: 'PRIVACY', desc: 'Sensitive medical preferences and visit instructions are strictly isolated inside the admin drawer.', action: 'Protected by Firestore rules'},
    {n: 3, showLine: true, ax: M + 690, ay: 380, title: 'Linked Family Members', kind: 'RELATIONAL VIEW', desc: 'Displays dependents attached to a primary account holder so bookings for family stay organized.', action: 'Reads nested familyMembers map'},
    {n: 4, showLine: false, title: 'Soft Delete Safety', kind: 'DATA INTEGRITY', desc: 'Requires typing "DELETE" in TypedConfirm modal; marks status DELETED while preserving full booking history.', action: 'Zero orphaned appointment rows'},
    {n: 5, showLine: false, title: 'Suspend Account Control', kind: 'SECURITY CTA', desc: 'Blocks sign-in instantly via /api/admin/patient-status while keeping historical records readable.', action: 'Reversible with Unsuspend'},
    {n: 6, showLine: false, title: 'Mobile Touch Search', kind: 'RESPONSIVE UX', desc: 'Full-width 44px touch search bar with instant client-side filtering across name, phone, and city.', action: 'Debounced smooth re-render'},
  ],
});

// ---------- PAGE 8: SCREEN 05 — APPOINTMENTS & BOOKING TIMELINE ----------
buildScreenPage({
  pageNum: 8,
  num: '08',
  section: 'Screen 05 · Bookings',
  title: 'Appointments & Real-Time Status Timeline',
  subtitle: 'Slot-Lock Verification · Cancel Reason · Dual Alerts',
  url: 'https://admin.homigocare.pk/appointments',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 3);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Appointments');
    // Filter toolbar
    rr(mx + 16, cy + 44, mw - 270, 44, 10).fillAndStroke('#FFFFFF', C.line);
    ['Search ID...', 'All Statuses', 'All Pros', 'From Date', 'To Date'].forEach((f, i) => {
      rr(mx + 26 + i * 80, cy + 54, 72, 24, 6).fillAndStroke(C.bg, C.line);
      doc.font('Sans').fontSize(6.5).fillColor(C.muted).text(f, mx + 32 + i * 80, cy + 63);
    });
    // Table
    const tx = mx + 16, ty = cy + 98, tw = mw - 270;
    rr(tx, ty, tw, 290, 12).fillAndStroke('#FFFFFF', C.line);
    const rows = [
      ['HC-261227-A9F2', 'Fatima Zahra', 'Nurse Sara', 'PKR 2,500', 'CONFIRMED', C.ok, C.okt],
      ['HC-261227-B4K1', 'Usman Raza', 'Dr. Omar', 'PKR 3,500', 'PENDING', '#92400E', C.warnt],
      ['HC-261226-C2M8', 'Amina Bibi', 'Physio Hina', 'PKR 3,000', 'COMPLETED', C.p, C.tint],
      ['HC-261226-D7P4', 'Kamran Ali', 'Dr. Ayesha', 'On visit', 'CANCELLED', C.bad, C.badt],
    ];
    rows.forEach(([id, pat, pro, fee, st, fg, bg], i) => {
      const ry = ty + 20 + i * 62;
      doc.font('MonoBold').fontSize(7.2).fillColor(C.p).text(id, tx + 14, ry + 10);
      doc.font('SansBold').fontSize(7.5).fillColor(C.ink).text(pat, tx + 110, ry + 4);
      doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(`with ${pro}`, tx + 110, ry + 16);
      doc.font('SansBold').fontSize(7.2).fillColor(C.ink).text(fee, tx + 245, ry + 10);
      pill(tx + tw - 76, ry + 7, st, fg, bg, 62);
      if (i < 3) doc.moveTo(tx + 14, ry + 40).lineTo(tx + tw - 14, ry + 40).lineWidth(0.5).strokeColor(C.line).stroke();
    });
    // Timeline Drawer
    const rx = mx + mw - 242, ry = cy + 32, rw = 242, rh = ch - 32;
    doc.rect(rx, ry, rw, rh).fillAndStroke('#FFFFFF', C.line);
    doc.font('MonoBold').fontSize(11).fillColor(C.ink).text('HC-261227-A9F2', rx + 16, ry + 16);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('27 Dec 2026 · 10:00 AM', rx + 16, ry + 32);
    pill(rx + 16, ry + 48, 'CONFIRMED', C.ok, C.okt, 64);
    doc.font('SansBold').fontSize(7).fillColor(C.slate).text('STATUS TIMELINE', rx + 16, ry + 84);
    const tl = [
      ['PENDING', '26 Dec, 19:14 · patient app'],
      ['CONFIRMED', '26 Dec, 19:40 · admin@homigo'],
      ['SLOT LOCKED', 'Exclusive lock active for 10:00'],
    ];
    tl.forEach(([s, d], i) => {
      const ty2 = ry + 106 + i * 44;
      if (i < tl.length - 1) doc.moveTo(rx + 22, ty2 + 12).lineTo(rx + 22, ty2 + 44).lineWidth(1.5).strokeColor(C.line).stroke();
      doc.circle(rx + 22, ty2 + 6, 6).fill(C.tint);
      doc.circle(rx + 22, ty2 + 6, 3).fill(C.p);
      doc.font('SansBold').fontSize(8).fillColor(C.ink).text(s, rx + 36, ty2);
      doc.font('Sans').fontSize(6.5).fillColor(C.slate).text(d, rx + 36, ty2 + 13);
    });
    rr(rx + 14, ry + rh - 40, 114, 28, 14).fill(C.p);
    doc.font('SansBold').fontSize(7.5).fillColor('#FFFFFF').text('Mark Completed', rx + 14, ry + rh - 30, {width: 114, align: 'center'});
    rr(rx + 136, ry + rh - 40, 90, 28, 14).fillAndStroke('#FFFFFF', C.bad);
    doc.font('SansBold').fontSize(7.5).fillColor(C.bad).text('Cancel', rx + 136, ry + rh - 30, {width: 90, align: 'center'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Appointments', sx + 14, sy + 13);
    [['HC-261227-A9F2', 'Fatima · Nurse Sara', '10:00 AM · CONFIRMED'], ['HC-261227-B4K1', 'Usman · Dr. Omar', '02:30 PM · PENDING'], ['HC-261226-C2M8', 'Amina · Physio Hina', 'Yesterday · COMPLETED']].forEach(([id, t, sub], i) => {
      const cy = sy + 52 + i * 86;
      rr(sx + 12, cy, sw - 24, 76, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('MonoBold').fontSize(7.5).fillColor(C.p).text(id, sx + 22, cy + 12);
      doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text(t, sx + 22, cy + 28);
      doc.font('Sans').fontSize(6.8).fillColor(C.slate).text(sub, sx + 22, cy + 44);
      rr(sx + sw - 74, cy + 12, 50, 16, 8).fill(C.tint);
      doc.font('SansBold').fontSize(6).fillColor(C.p).text('Details →', sx + sw - 74, cy + 17, {width: 50, align: 'center'});
    });
    phoneBottomNav(sx, sy, sw, sh, 3);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 280, ay: 186, title: 'Multi-Facet Filter Bar', kind: 'QUERY TOOLS', desc: 'Filter simultaneously by Booking ID, Status, Approved Professional, and From/To calendar date range.', action: 'Real-time client-side filter'},
    {n: 2, showLine: true, ax: M + 690, ay: 270, title: 'Audit Status Timeline', kind: 'VISUAL FLOW', desc: 'Vertical stepper tracks every status transition (PENDING → CONFIRMED → COMPLETED) with timestamp and actor email.', action: 'Reads statusHistory array'},
    {n: 3, showLine: true, ax: M + 710, ay: 495, title: 'Slot-Lock Protection', kind: 'CONCURRENCY', desc: 'Prevents double-booking the same professional time slot; cancelling automatically releases locks in Firestore.', action: 'releaseSlots() cleanup on cancel'},
    {n: 4, showLine: false, title: 'Dual Notification Dispatch', kind: 'AUTOMATION', desc: 'Confirming, declining, or cancelling alerts both patient and professional in-app and via EmailJS.', action: 'Firestore + /api/notify'},
    {n: 5, showLine: false, title: 'Cancel Reason Dialog', kind: 'REQUIRED INPUT', desc: 'Presents standardized reasons (Unavailable, Patient request, Duplicate) plus optional note before cancelling.', action: 'Saves cancelReason to timeline'},
    {n: 6, showLine: false, title: 'Self vs Family Tag', kind: 'BOOKING META', desc: 'Distinguishes personal visits from family-member visits directly in the data grid for clear dispatch.', action: 'Supports multi-member households'},
  ],
});

// ---------- PAGE 9: SCREEN 06 — MEDIA LIBRARY (CLOUDINARY) ----------
buildScreenPage({
  pageNum: 9,
  num: '09',
  section: 'Screen 06 · Assets',
  title: 'Media Library & Signed Upload Pipeline',
  subtitle: 'Cloudinary Storage · Live Progress · Copy URL',
  url: 'https://admin.homigocare.pk/media',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 4);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Media Library');
    // Upload header
    doc.font('SansBold').fontSize(13).fillColor(C.ink).text('Cloudinary Media Assets', mx + 18, cy + 50);
    rr(mx + mw - 230, cy + 44, 96, 28, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('All types ▾', mx + mw - 214, cy + 54);
    rr(mx + mw - 124, cy + 44, 108, 28, 14).fill(C.p);
    doc.font('SansBold').fontSize(7.5).fillColor('#FFFFFF').text('↑ Upload File', mx + mw - 124, cy + 54, {width: 108, align: 'center'});
    // Progress bar
    rr(mx + 18, cy + 84, mw - 36, 8, 4).fill(C.line);
    rr(mx + 18, cy + 84, (mw - 36) * 0.72, 8, 4).fill(C.aqua);
    doc.font('SansBold').fontSize(6.8).fillColor(C.p).text('Uploading hero-banner.webp · 72%', mx + 18, cy + 96);
    // Media Grid 4x2
    const assets = [
      ['homigo-hero.jpg', 'image · 248 KB', ASSETS.doctor],
      ['care-team.png', 'image · 312 KB', ASSETS.family],
      ['nurse-badge.png', 'image · 164 KB', ASSETS.nurse],
      ['midwife-art.png', 'image · 220 KB', ASSETS.midwife],
      ['physio-card.png', 'image · 195 KB', ASSETS.physio],
      ['security-art.png', 'image · 180 KB', ASSETS.grandfatherSecure],
      ['approved-toast.png', 'image · 204 KB', ASSETS.approved],
      ['empty-state.png', 'image · 142 KB', ASSETS.empty],
    ];
    const cw2 = (mw - 36 - 3 * 12) / 4;
    assets.forEach(([name, meta, img], i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const ax = mx + 18 + col * (cw2 + 12);
      const ay = cy + 118 + row * 134;
      rr(ax, ay, cw2, 122, 10).fillAndStroke('#FFFFFF', C.line);
      rr(ax + 8, ay + 8, cw2 - 16, 70, 8).fill(C.tint);
      safeImage(doc, img, ax + 14, ay + 12, {fit: [cw2 - 28, 62], align: 'center', valign: 'center'});
      doc.font('SansBold').fontSize(7).fillColor(C.ink).text(name, ax + 10, ay + 86, {width: cw2 - 20, lineBreak: false});
      doc.font('Sans').fontSize(6).fillColor(C.muted).text(meta, ax + 10, ay + 98);
      doc.font('SansBold').fontSize(6.2).fillColor(C.p).text('Open   Copy   Remove', ax + 10, ay + 109);
    });
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Media Library', sx + 14, sy + 13);
    rr(sx + 12, sy + 50, sw - 24, 34, 17).fill(C.p);
    doc.font('SansBold').fontSize(8.5).fillColor('#FFFFFF').text('↑ Upload Photo / PDF', sx + 12, sy + 63, {width: sw - 24, align: 'center'});
    // 2x2 grid
    [ASSETS.doctor, ASSETS.family, ASSETS.nurse, ASSETS.approved].forEach((img, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const ax = sx + 12 + col * ((sw - 32) / 2 + 8);
      const ay = sy + 98 + row * 120;
      rr(ax, ay, (sw - 32) / 2, 110, 12).fillAndStroke('#FFFFFF', C.line);
      rr(ax + 6, ay + 6, (sw - 32) / 2 - 12, 72, 8).fill(C.tint);
      safeImage(doc, img, ax + 10, ay + 10, {fit: [(sw - 32) / 2 - 20, 64], align: 'center', valign: 'center'});
      doc.font('SansBold').fontSize(6.8).fillColor(C.ink).text(`Asset ${i + 1}`, ax + 8, ay + 84);
      doc.font('Sans').fontSize(6).fillColor(C.p).text('Copy URL', ax + 8, ay + 95);
    });
    phoneBottomNav(sx, sy, sw, sh, 4);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 740, ay: 184, title: 'Signed Direct Upload', kind: 'UPLOAD CTA', desc: 'Requests signed upload parameters from /api/upload/sign so Cloudinary API secrets never touch the browser.', action: 'XMLHttpRequest with live % bar'},
    {n: 2, showLine: true, ax: M + 420, ay: 214, title: 'Progress Feedback Rail', kind: 'UX STATE', desc: 'Smooth aqua gradient progress bar updates from 1% to 100% as binary file streams to Cloudinary CDN.', action: 'Handles images, video & raw PDFs'},
    {n: 3, showLine: true, ax: M + 250, ay: 345, title: 'Thumbnail Card Actions', kind: 'QUICK TOOLS', desc: 'Optimized w_400 auto-format thumbnails with inline Open link, Copy URL to clipboard, and Remove entry buttons.', action: 'Writes metadata doc to Firestore'},
    {n: 4, showLine: false, title: 'Resource Type Filter', kind: 'FILTER', desc: 'Filters gallery by Images, Video, or Documents (raw PDF) to keep operational assets organized.', action: 'Zero latency client filter'},
    {n: 5, showLine: false, title: 'Empty State Artwork', kind: 'BRAND POLISH', desc: 'Uses official grandfather-secure character when no files are present rather than a blank box.', action: 'Consistent Homigo tone'},
    {n: 6, showLine: false, title: 'Safe Removal Policy', kind: 'DATA SAFETY', desc: 'Removing an entry clears the Firestore reference without accidentally breaking externally linked files.', action: 'Audit-logged deletion event'},
  ],
});

// ---------- PAGE 10: SCREEN 07 — ACTIVITY LOG & AUDIT TRAIL ----------
buildScreenPage({
  pageNum: 10,
  num: '10',
  section: 'Screen 07 · Compliance',
  title: 'Activity Log & Append-Only Audit Trail',
  subtitle: 'Immutable Admin & Server Actions · Export CSV',
  url: 'https://admin.homigocare.pk/activity',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 5);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Activity Log');
    rr(mx + 16, cy + 44, mw - 32, 42, 10).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.5).fillColor(C.muted).text('Search actions, actors, target IDs...', mx + 28, cy + 61);
    rr(mx + mw - 128, cy + 52, 100, 26, 13).fillAndStroke('#FFFFFF', C.p);
    doc.font('SansBold').fontSize(7.5).fillColor(C.p).text('Export CSV', mx + mw - 128, cy + 61, {width: 100, align: 'center'});
    // Log table
    const tx = mx + 16, ty = cy + 98, tw = mw - 32;
    rr(tx, ty, tw, 290, 12).fillAndStroke('#FFFFFF', C.line);
    const logs = [
      ['27 Dec 2026, 09:38', 'admin@homigo.pk', 'professional', 'Approved Dr. Ayesha Khan (PMDC verified)'],
      ['27 Dec 2026, 09:20', 'system/api', 'otp', 'WhatsApp OTP gateway check: 1/1 bot online'],
      ['27 Dec 2026, 08:55', 'admin@homigo.pk', 'appointment', 'HC-261227-A9F2 marked CONFIRMED'],
      ['26 Dec 2026, 22:14', 'admin@homigo.pk', 'settings', 'Updated bilingual EN/UR emergency disclaimer'],
      ['26 Dec 2026, 19:02', 'admin@homigo.pk', 'media', 'Uploaded homigo-hero.jpg to Cloudinary'],
      ['26 Dec 2026, 17:45', 'admin@homigo.pk', 'patient', 'Suspended Kamran Ali (duplicate test account)'],
    ];
    logs.forEach(([tm, act, tp, msg], i) => {
      const ry = ty + 18 + i * 44;
      doc.font('Mono').fontSize(6.8).fillColor(C.muted).text(tm, tx + 16, ry + 8);
      doc.font('Sans').fontSize(7.2).fillColor(C.slate).text(act, tx + 132, ry + 8);
      pill(tx + 242, ry + 5, tp.toUpperCase(), C.p, C.tint, 68);
      doc.font('SansBold').fontSize(7.6).fillColor(C.ink).text(msg, tx + 324, ry + 8, {width: tw - 340, lineBreak: false});
      if (i < logs.length - 1) doc.moveTo(tx + 16, ry + 30).lineTo(tx + tw - 16, ry + 30).lineWidth(0.5).strokeColor(C.line).stroke();
    });
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Activity Log', sx + 14, sy + 13);
    [['PROFESSIONAL', 'Approved Dr. Ayesha Khan', '09:38 AM · admin'], ['APPOINTMENT', 'HC-261227-A9F2 confirmed', '08:55 AM · admin'], ['OTP GATEWAY', '1/1 WhatsApp bot online', '09:20 AM · system'], ['SETTINGS', 'Updated disclaimer EN/UR', 'Yesterday']].forEach(([tp, msg, sub], i) => {
      const cy = sy + 52 + i * 68;
      rr(sx + 12, cy, sw - 24, 58, 12).fillAndStroke('#FFFFFF', C.line);
      pill(sx + 22, cy + 10, tp, C.p, C.tint, 68);
      doc.font('SansBold').fontSize(7.8).fillColor(C.ink).text(msg, sx + 22, cy + 28, {width: sw - 44, lineBreak: false});
      doc.font('Sans').fontSize(6.3).fillColor(C.muted).text(sub, sx + 22, cy + 42);
    });
    phoneBottomNav(sx, sy, sw, sh, 4);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 410, ay: 270, title: 'Type Classification Pills', kind: 'EVENT TAXONOMY', desc: 'Categorizes every action into professional, patient, appointment, media, settings, otp, or system.', action: 'Filterable dropdown toolbar'},
    {n: 2, showLine: true, ax: M + 740, ay: 190, title: 'Compliance CSV Export', kind: 'REPORTING', desc: 'Downloads complete filtered audit trail with timestamps, actor emails, targets, and descriptions.', action: 'exportCsv("activity", ...)'},
    {n: 3, showLine: true, ax: M + 560, ay: 345, title: 'Append-Only Integrity', kind: 'SECURITY', desc: 'Read-only UI ensures no edit or delete buttons exist on historical audit logs; newest events appear first.', action: 'Mirrored to RTDB liveActivity'},
    {n: 4, showLine: false, title: 'Actor Traceability', kind: 'GOVERNANCE', desc: 'Distinguishes human admin actions from automated server API checks for accountability.', action: 'Captures UID + email snapshot'},
    {n: 5, showLine: false, title: 'Tabular Monospace Timestamps', kind: 'TYPOGRAPHY', desc: 'Fixed-width timestamps prevent horizontal jitter and scan cleanly in dense compliance tables.', action: 'JetBrains Mono / tabular-nums'},
    {n: 6, showLine: false, title: 'Silent Failure Isolation', kind: 'RESILIENCE', desc: 'Audit writes run in try/catch so a logging hiccup never blocks approving a doctor or saving settings.', action: 'src/lib.tsx log() helper'},
  ],
});

// ---------- PAGE 11: SCREEN 08 — SETUP, INTEGRATIONS & SETTINGS ----------
buildScreenPage({
  pageNum: 11,
  num: '11',
  section: 'Screen 08 · Operations',
  title: 'Setup, AES-256 Credentials & App Settings',
  subtitle: 'WhatsApp OTP · EmailJS · Cloudinary · Phase 1–5 Checks',
  url: 'https://admin.homigocare.pk/setup',
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 6);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Setup & Integrations');
    // Production boundary banner
    rr(mx + 16, cy + 44, mw - 32, 46, 10).fillAndStroke(C.tint, '#CFE9EC');
    doc.font('SansBold').fontSize(8).fillColor(C.p).text('Production Security Boundary', mx + 30, cy + 54);
    doc.font('Sans').fontSize(6.8).fillColor(C.slate).text('Secrets are encrypted with AES-256-GCM inside server-only Firestore docs. Browser receives masked hints only.', mx + 30, cy + 68);
    // 2x2 integration cards
    const cards = [
      ['WhatsApp OTP Gateway', 'Base URL + x-api-key + Send/Verify paths', 'Check Gateway', C.ok, C.okt, 'ONLINE'],
      ['EmailJS Notifications', 'Service ID + Template + Private Key', 'Send Test Email', C.p, C.tint, 'READY'],
      ['Cloudinary Signing', 'Cloud Name + API Key + Secret', 'Test Signature', C.p, C.tint, 'SIGNED'],
      ['App Content & Bilingual', 'Emergency 1122 + EN/UR Disclaimer', 'Save Settings', '#92400E', C.warnt, 'RTL READY'],
    ];
    const cw2 = (mw - 48) / 2;
    cards.forEach(([t, d, btn, fg, bg, st], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const kx = mx + 16 + col * (cw2 + 16);
      const ky = cy + 104 + row * 108;
      rr(kx, ky, cw2, 96, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text(t, kx + 14, ky + 14);
      pill(kx + cw2 - 74, ky + 12, st, fg, bg, 60);
      doc.font('Sans').fontSize(7.2).fillColor(C.slate).text(d, kx + 14, ky + 34, {width: cw2 - 28});
      rr(kx + 14, ky + 58, 102, 24, 12).fill(i === 3 ? C.p : C.tint);
      doc.font('SansBold').fontSize(7.2).fillColor(i === 3 ? '#FFFFFF' : C.p).text(btn, kx + 14, ky + 66, {width: 102, align: 'center'});
    });
    // Phase 1-5 health strip
    rr(mx + 16, cy + 324, mw - 32, 64, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text('System Verification Checks', mx + 30, cy + 336);
    ['Phase 1 · Auth/RTDB', 'Phase 2 · Firestore', 'Phase 3 · API/Claim', 'Phase 4 · Providers', 'Phase 5 · Secrets'].forEach((ph, i) => {
      rr(mx + 30 + i * 128, cy + 356, 118, 22, 6).fill(i < 4 ? C.okt : C.tint);
      doc.font('SansBold').fontSize(6.5).fillColor(i < 4 ? C.ok : C.p).text(ph, mx + 30 + i * 128, cy + 364, {width: 118, align: 'center'});
    });
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 40).fill('#FFFFFF');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Settings & Setup', sx + 14, sy + 13);
    [['WhatsApp OTP', 'Gateway ready · 1 bot', 'ON'], ['EmailJS Alerts', 'Daily cap 50 · Verified', 'ON'], ['Cloudinary Sign', 'Authenticated docs', 'ON'], ['Emergency 1122', 'EN & Urdu RTL saved', 'EDIT']].forEach(([t, d, s], i) => {
      const cy = sy + 52 + i * 64;
      rr(sx + 12, cy, sw - 24, 54, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('SansBold').fontSize(8.2).fillColor(C.ink).text(t, sx + 22, cy + 12);
      doc.font('Sans').fontSize(6.6).fillColor(C.slate).text(d, sx + 22, cy + 28);
      pill(sx + sw - 64, cy + 20, s, s === 'ON' ? C.ok : C.p, s === 'ON' ? C.okt : C.tint, 40);
    });
    // Install PWA button highlight
    rr(sx + 12, sy + 312, sw - 24, 34, 17).fill(C.p);
    doc.font('SansBold').fontSize(8.5).fillColor('#FFFFFF').text('Install Homigo Care App', sx + 12, sy + 325, {width: sw - 24, align: 'center'});
    phoneBottomNav(sx, sy, sw, sh, 4);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 300, ay: 300, title: 'WhatsApp OTP Live Test', kind: 'LIVE TEST', desc: 'Checks gateway bot readiness and runs real send/verify OTP tests without creating dummy Firebase users.', action: 'GET/POST /api/otp/send'},
    {n: 2, showLine: true, ax: M + 660, ay: 300, title: 'EmailJS Diagnostics', kind: 'NOTIFICATIONS', desc: 'Configures service/template/keys and sends live test emails directly from the admin console.', action: 'POST /api/notify'},
    {n: 3, showLine: true, ax: M + 430, ay: 486, title: 'Phase 1–5 Health Runner', kind: 'OPS CHECKS', desc: 'One-click idempotent verification of Auth, Firestore rules, Admin claim, provider keys, and encrypted storage.', action: 'Never fakes a PASS status'},
    {n: 4, showLine: false, title: 'AES-256-GCM Encryption', kind: 'SECURITY', desc: 'All sensitive provider secrets stay encrypted server-side; browser fields keep saved keys blank.', action: 'POST /api/admin/secrets'},
    {n: 5, showLine: false, title: 'Bilingual App Content', kind: 'LOCALIZATION', desc: 'Updates emergency number (1122), English disclaimer, and Urdu RTL disclaimer mirrored live to RTDB.', action: 'Syncs to patient & pro apps'},
    {n: 6, showLine: false, title: 'Install App (PWA) Action', kind: 'MOBILE INSTALL', desc: 'Triggers native home-screen install prompt on Android Chrome and step-by-step guide on iOS Safari.', action: 'usePWAInstall() hook'},
  ],
});

// ---------- PAGE 12: SCREEN 09 (PROPOSED ULTRA) — LIVE HOME VISIT DISPATCH ----------
buildScreenPage({
  pageNum: 12,
  num: '12',
  section: 'Screen 09 · Ultra Extension',
  title: 'Live Home Visit Dispatch & ETA Tracker',
  subtitle: 'Real-Time Route Map · Clinician Check-In · SOS Escalation',
  url: 'https://admin.homigocare.pk/dispatch',
  isNew: true,
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 3);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Live Dispatch Map');
    // Stylized city map canvas
    rr(mx + 16, cy + 44, mw - 270, ch - 60, 14).fillAndStroke('#EAF2F4', C.line);
    // Clean stylized vector roads
    doc.save();
    for (let i = 0; i < 6; i++) {
      doc.moveTo(mx + 16, cy + 88 + i * 56).lineTo(mx + mw - 254, cy + 88 + i * 56).lineWidth(1.2).strokeColor('#FFFFFF').stroke();
      doc.moveTo(mx + 64 + i * 74, cy + 44).lineTo(mx + 64 + i * 74, cy + ch - 16).lineWidth(1.2).strokeColor('#FFFFFF').stroke();
    }
    // Route line
    doc.moveTo(mx + 96, cy + 280).lineTo(mx + 220, cy + 210).lineTo(mx + 335, cy + 165).lineWidth(3).dash(6, {space: 4}).strokeColor(C.p).stroke();
    doc.undash();
    doc.circle(mx + 96, cy + 280, 12).fill(C.acc);
    doc.font('SansBold').fontSize(6.5).fillColor('#FFFFFF').text('DR', mx + 89, cy + 277);
    doc.circle(mx + 335, cy + 165, 12).fill(C.p);
    doc.font('SansBold').fontSize(6.5).fillColor('#FFFFFF').text('PT', mx + 329, cy + 162);
    doc.restore();
    // Floating ETA banner inside map
    rr(mx + 30, cy + 58, 224, 52, 12).fill('#FFFFFF');
    doc.font('SansBold').fontSize(7).fillColor(C.p).text('EN ROUTE · GULBERG III, LAHORE', mx + 44, cy + 68);
    doc.font('SansBold').fontSize(14).fillColor(C.ink).text('12 min ETA', mx + 44, cy + 82);
    pill(mx + 178, cy + 80, 'VERIFIED', C.ok, C.okt, 60);
    // Right active visits queue
    const rx = mx + mw - 242, ry = cy + 44, rw = 226;
    doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text('Active Visits (4)', rx, ry);
    [['Dr. Ayesha Khan', 'En route to Fatima Zahra', '12 min', C.p], ['Nurse Bilal Ahmed', 'Arrived at Home · Vital Check', 'In Progress', C.ok], ['Physio Hina Malik', 'Starting session in 18 min', 'Scheduled', C.warn]].forEach(([n, s, t, c], i) => {
      const ky = ry + 20 + i * 102;
      rr(rx, ky, rw, 90, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('SansBold').fontSize(8.5).fillColor(C.ink).text(n, rx + 12, ky + 12);
      doc.font('Sans').fontSize(7).fillColor(C.slate).text(s, rx + 12, ky + 28);
      doc.font('SansBold').fontSize(7.5).fillColor(c).text(t, rx + 12, ky + 48);
      rr(rx + 12, ky + 64, 96, 18, 9).fill(C.tint);
      doc.font('SansBold').fontSize(6.5).fillColor(C.p).text('Call Clinician', rx + 12, ky + 70, {width: 96, align: 'center'});
      rr(rx + 116, ky + 64, 96, 18, 9).fill(C.badt);
      doc.font('SansBold').fontSize(6.5).fillColor(C.bad).text('1122 SOS', rx + 116, ky + 70, {width: 96, align: 'center'});
    });
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    // Map upper half
    doc.rect(sx, sy, sw, 185).fill('#E8F1F3');
    doc.moveTo(sx + 40, sy + 135).lineTo(sx + 185, sy + 52).lineWidth(3).dash(5, {space: 4}).strokeColor(C.p).stroke();
    doc.undash();
    doc.circle(sx + 40, sy + 135, 10).fill(C.acc);
    doc.circle(sx + 185, sy + 52, 10).fill(C.p);
    // Sliding bottom sheet on Android
    rr(sx, sy + 165, sw, sh - 165, 22).fill('#FFFFFF');
    rr(sx + sw / 2 - 20, sy + 174, 40, 4, 2).fill('#CBD5D8');
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Arriving in 12 mins', sx + 16, sy + 190);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Dr. Ayesha Khan · Cardiologist', sx + 16, sy + 207);
    rr(sx + 16, sy + 230, sw - 32, 34, 17).fill(C.p);
    doc.font('SansBold').fontSize(8.5).fillColor('#FFFFFF').text('Call Verified Doctor', sx + 16, sy + 243, {width: sw - 32, align: 'center'});
    rr(sx + 16, sy + 274, sw - 32, 30, 15).fill(C.badt);
    doc.font('SansBold').fontSize(8).fillColor(C.bad).text('Emergency 1122 Escalation', sx + 16, sy + 285, {width: sw - 32, align: 'center'});
    phoneBottomNav(sx, sy, sw, sh, 3);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 285, ay: 340, title: 'Live Vector Route Line', kind: 'TRACKING', desc: 'Displays clinician location approaching patient address with live ETA updates pushed over Realtime Database.', action: 'Google Maps / Geolocation API'},
    {n: 2, showLine: true, ax: M + 695, ay: 325, title: 'Quick Call & SOS Controls', kind: 'SAFETY CTA', desc: 'Direct contact with clinician and instant 1122 emergency dispatch trigger from active visit cards.', action: 'Audit-logged escalation event'},
    {n: 3, showLine: true, ax: M + 980, ay: 335, title: 'Android Bottom Sheet UI', kind: 'NATIVE PATTERN', desc: 'Rounded drag-handle sheet glides smoothly over the map keeping actions right inside thumb reach.', action: 'rounded-t-3xl · 60fps spring'},
    {n: 4, showLine: false, title: 'Clinician Verification Pin', kind: 'TRUST SIGNAL', desc: 'Every live visit surfaces PMDC verification badge and photo so families always confirm who arrives.', action: 'Prevents impersonation risks'},
    {n: 5, showLine: false, title: 'Check-In / Complete Flow', kind: 'WORKFLOW', desc: 'Optional 4-digit visit PIN confirms arrival and completion timestamp before releasing payout.', action: 'Updates appointment timeline'},
    {n: 6, showLine: false, title: 'Offline Fallback ETA', kind: 'RESILIENCE', desc: 'If cellular drops mid-visit, caches last known pin and phone contact for uninterrupted family access.', action: 'Service worker safe caching'},
  ],
});

// ---------- PAGE 13: SCREEN 10 (PROPOSED ULTRA) — PATIENT BOOKING FLOW ----------
buildScreenPage({
  pageNum: 13,
  num: '13',
  section: 'Screen 10 · Ultra Extension',
  title: 'Patient Home-Care Booking Experience',
  subtitle: 'Specialty Grid · Verified Cards · Instant Slot Picker',
  url: 'https://app.homigocare.pk/book',
  isNew: true,
  renderDesktop: ({cx, cy, cw, ch}) => {
    doc.rect(cx, cy, cw, 40).fill('#FFFFFF');
    safeImage(doc, ASSETS.logoHoriz, cx + 22, cy + 10, {fit: [110, 20]});
    doc.font('SansBold').fontSize(8).fillColor(C.p).text('Book Care   My Family   Visits   Urdu / EN', cx + cw - 240, cy + 15);
    // Hero banner
    rr(cx + 22, cy + 54, cw - 44, 96, 16).fill(C.p);
    doc.font('SansBold').fontSize(18).fillColor('#FFFFFF').text('Find a verified doctor at home', cx + 44, cy + 72);
    doc.font('Sans').fontSize(8.5).fillColor('#D6ECEF').text('Doctors, ICU nurses, physiotherapists & midwives across Lahore, Karachi & Islamabad.', cx + 44, cy + 98);
    safeImage(doc, ASSETS.nurse, cx + cw - 150, cy + 56, {fit: [96, 92], align: 'center', valign: 'bottom'});
    // Specialty cards
    const specs = ['Doctor', 'Nurse', 'Physio', 'Midwife', 'Elderly Care'];
    specs.forEach((sp, i) => {
      rr(cx + 22 + i * 158, cy + 166, 146, 48, 12).fillAndStroke(i === 0 ? C.tint : '#FFFFFF', i === 0 ? C.p : C.line);
      doc.font('SansBold').fontSize(9).fillColor(i === 0 ? C.p : C.ink).text(sp, cx + 22 + i * 158, cy + 186, {width: 146, align: 'center'});
    });
    // Booking card + slot picker
    rr(cx + 22, cy + 230, 480, 164, 14).fillAndStroke('#FFFFFF', C.line);
    safeImage(doc, ASSETS.doctor, cx + 36, cy + 246, {fit: [86, 130], align: 'center', valign: 'bottom'});
    doc.font('SansBold').fontSize(13).fillColor(C.ink).text('Dr. Ayesha Khan', cx + 136, cy + 252);
    doc.font('Sans').fontSize(8).fillColor(C.slate).text('General Physician · 8 yrs exp · Lahore', cx + 136, cy + 270);
    pill(cx + 136, cy + 290, '4.9 ★ (124)', '#92400E', '#FEF3C7', 66);
    pill(cx + 210, cy + 290, 'PMDC VERIFIED', C.ok, C.okt, 76);
    doc.font('SansBold').fontSize(11).fillColor(C.p).text('PKR 3,500 / home visit', cx + 136, cy + 324);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('Select time slot:', cx + 136, cy + 350);
    ['10:00 AM', '12:30 PM', '04:00 PM'].forEach((tm, i) => {
      rr(cx + 216 + i * 74, cy + 344, 68, 22, 8).fillAndStroke(i === 1 ? C.p : '#FFFFFF', C.p);
      doc.font('SansBold').fontSize(7).fillColor(i === 1 ? '#FFFFFF' : C.p).text(tm, cx + 216 + i * 74, cy + 352, {width: 68, align: 'center'});
    });
    // Summary panel
    rr(cx + 520, cy + 230, cw - 542, 164, 14).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(10).fillColor(C.ink).text('Booking Summary', cx + 538, cy + 248);
    doc.font('Sans').fontSize(7.8).fillColor(C.slate).text('Patient: Mother (Ammi)', cx + 538, cy + 274);
    doc.font('Sans').fontSize(7.8).fillColor(C.slate).text('Time: Today, 12:30 PM', cx + 538, cy + 292);
    doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text('Total: PKR 3,500', cx + 538, cy + 318);
    rr(cx + 538, cy + 344, cw - 578, 32, 16).fill(C.acc);
    doc.font('SansBold').fontSize(8.5).fillColor('#2B1100').text('Confirm Home Visit', cx + 538, cy + 356, {width: cw - 578, align: 'center'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 42).fill(C.p);
    doc.font('SansBold').fontSize(10.5).fillColor('#FFFFFF').text('Book Home Care', sx + 14, sy + 14);
    // Horizontal specialty chips
    ['Doctor', 'Nurse', 'Physio'].forEach((s, i) => {
      rr(sx + 12 + i * 71, sy + 52, 65, 24, 12).fillAndStroke(i === 0 ? C.p : '#FFFFFF', C.line);
      doc.font('SansBold').fontSize(7).fillColor(i === 0 ? '#FFFFFF' : C.ink).text(s, sx + 12 + i * 71, sy + 61, {width: 65, align: 'center'});
    });
    // Featured doctor card
    rr(sx + 12, sy + 88, sw - 24, 122, 14).fillAndStroke('#FFFFFF', C.line);
    safeImage(doc, ASSETS.doctor, sx + 18, sy + 96, {fit: [66, 102], align: 'center', valign: 'bottom'});
    doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text('Dr. Ayesha Khan', sx + 92, sy + 104);
    doc.font('Sans').fontSize(7).fillColor(C.slate).text('Physician · 4.9 ★', sx + 92, sy + 120);
    pill(sx + 92, sy + 138, 'PMDC VERIFIED', C.ok, C.okt, 68);
    doc.font('SansBold').fontSize(9).fillColor(C.p).text('PKR 3,500', sx + 92, sy + 168);
    // Time slots
    doc.font('SansBold').fontSize(7.8).fillColor(C.ink).text('Choose Time Slot', sx + 14, sy + 224);
    ['10:00', '12:30', '04:00'].forEach((tm, i) => {
      rr(sx + 12 + i * 71, sy + 240, 65, 28, 8).fillAndStroke(i === 1 ? C.p : '#FFFFFF', C.p);
      doc.font('SansBold').fontSize(7.5).fillColor(i === 1 ? '#FFFFFF' : C.p).text(tm, sx + 12 + i * 71, sy + 251, {width: 65, align: 'center'});
    });
    rr(sx + 12, sy + 292, sw - 24, 38, 19).fill(C.acc);
    doc.font('SansBold').fontSize(9).fillColor('#2B1100').text('Confirm Booking', sx + 12, sy + 307, {width: sw - 24, align: 'center'});
    phoneBottomNav(sx, sy, sw, sh, 0);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 150, ay: 315, title: 'Specialty Filter Grid', kind: 'DISCOVERY', desc: 'Large thumb-friendly chips let families pick Doctor, Nurse, Physio, Midwife, or Elderly Care in one tap.', action: 'Filters verified clinicians live'},
    {n: 2, showLine: true, ax: M + 360, ay: 480, title: 'Live Time Slot Picker', kind: 'SCHEDULING', desc: 'Queries Firestore slotLocks in real time so families only see genuinely open home-visit hours.', action: 'Atomic reservation on submit'},
    {n: 3, showLine: true, ax: M + 660, ay: 486, title: 'Confirm Home Visit CTA', kind: 'CONVERSION', desc: 'High-contrast Coral primary action triggers WhatsApp confirmation and assigns the visit to admin dashboard.', action: 'Creates HC-YYMMDD-XXXX ID'},
    {n: 4, showLine: false, title: 'For Self vs Family Member', kind: 'HOUSEHOLD UX', desc: 'One-tap selector attaches the booking to Ammi, Abbu, Dada, or children with their saved medical notes.', action: 'Links familyMembers profile'},
    {n: 5, showLine: false, title: 'Transparent PKR Pricing', kind: 'TRUST', desc: 'Shows exact PKR fee upfront or "Fee on Visit" clearly before the user confirms their booking.', action: 'Zero hidden checkout charges'},
    {n: 6, showLine: false, title: 'Bilingual EN / UR Toggle', kind: 'LOCALIZATION', desc: 'Switches interface copy and RTL mirroring smoothly for Urdu-preferring families across Pakistan.', action: 'Full RTL layout readiness'},
  ],
});

// ---------- PAGE 14: SCREEN 11 (PROPOSED ULTRA) — PRO VERIFICATION & EARNINGS ----------
buildScreenPage({
  pageNum: 14,
  num: '14',
  section: 'Screen 11 · Ultra Extension',
  title: 'Professional App — Onboarding & PKR Earnings',
  subtitle: 'License Upload Stepper · Daily Toggle · Payout Summary',
  url: 'https://pro.homigocare.pk/earnings',
  isNew: true,
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 1);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Professional Portal');
    // Earnings summary row
    [['PKR 148,500', 'This Month Earnings', C.p], ['42 Visits', 'Completed Home Visits', C.ok], ['4.9 ★', 'Patient Rating', C.star], ['ONLINE', 'Accepting Bookings', C.aqua]].forEach(([v, l, c], i) => {
      const kx = mx + 16 + i * 168;
      rr(kx, cy + 46, 158, 72, 12).fillAndStroke('#FFFFFF', C.line);
      doc.font('SansBold').fontSize(16).fillColor(c).text(v, kx + 14, cy + 62);
      doc.font('Sans').fontSize(7.2).fillColor(C.slate).text(l, kx + 14, cy + 88);
    });
    // Left chart
    rr(mx + 16, cy + 132, 390, 250, 14).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(10).fillColor(C.ink).text('Weekly Home-Visit Earnings (PKR)', mx + 30, cy + 148);
    miniBarChart(mx + 34, cy + 186, 354, 174, [14, 19, 12, 26, 22, 31, 24], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    // Right Verification Stepper
    rr(mx + 422, cy + 132, mw - 438, 250, 14).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(10).fillColor(C.ink).text('Onboarding Verification', mx + 436, cy + 148);
    ['1. Personal & City Profile', '2. PMDC / PNC License PDF', '3. CNIC Front & Back', '4. Admin Review & Live'].forEach((step, i) => {
      const sy = cy + 182 + i * 44;
      doc.circle(mx + 448, sy + 8, 8).fill(i < 3 ? C.okt : C.warnt);
      doc.font('SansBold').fontSize(7.5).fillColor(i < 3 ? C.ok : C.warn).text(i < 3 ? '✓' : '…', mx + 444.5, sy + 5);
      doc.font('SansBold').fontSize(8.2).fillColor(C.ink).text(step, mx + 464, sy + 4);
      if (i < 3) doc.moveTo(mx + 448, sy + 18).lineTo(mx + 448, sy + 42).lineWidth(1).strokeColor(C.line).stroke();
    });
    safeImage(doc, ASSETS.physio, mx + mw - 115, cy + 286, {fit: [86, 94], align: 'center', valign: 'bottom'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 46).fill(C.p);
    doc.font('SansBold').fontSize(10).fillColor('#FFFFFF').text('Dr. Ayesha Khan', sx + 14, sy + 10);
    doc.font('Sans').fontSize(6.8).fillColor('#CFE9EC').text('Status: Online & Verified', sx + 14, sy + 26);
    // Big earnings card
    rr(sx + 12, sy + 58, sw - 24, 92, 14).fill(C.dark);
    doc.font('Sans').fontSize(7).fillColor(C.aqua).text('THIS MONTH PAYOUT', sx + 24, sy + 74);
    doc.font('SansBold').fontSize(22).fillColor('#FFFFFF').text('PKR 148,500', sx + 24, sy + 90);
    doc.font('Sans').fontSize(7).fillColor('#B6D6DA').text('42 visits completed · 4.9 ★ avg', sx + 24, sy + 122);
    // Next visit card
    rr(sx + 12, sy + 164, sw - 24, 98, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(7).fillColor(C.acc).text('NEXT VISIT · 12:30 PM', sx + 22, sy + 176);
    doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text('Fatima Zahra', sx + 22, sy + 192);
    doc.font('Sans').fontSize(6.8).fillColor(C.slate).text('Gulberg III, Lahore · PKR 3,500', sx + 22, sy + 208);
    rr(sx + 22, sy + 228, sw - 44, 24, 12).fill(C.p);
    doc.font('SansBold').fontSize(7.5).fillColor('#FFFFFF').text('Accept & Start Route', sx + 22, sy + 236, {width: sw - 44, align: 'center'});
    // Availability toggle
    rr(sx + 12, sy + 276, sw - 24, 46, 12).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(8.2).fillColor(C.ink).text('Accepting New Bookings', sx + 22, sy + 294);
    rr(sx + sw - 54, sy + 289, 32, 18, 9).fill(C.ok);
    doc.circle(sx + sw - 31, sy + 298, 7).fill('#FFFFFF');
    phoneBottomNav(sx, sy, sw, sh, 1);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 250, ay: 205, title: 'Real-Time PKR Ledger', kind: 'EARNINGS KPI', desc: 'Displays completed home-visit payouts in PKR with tabular numerals for zero visual shifting.', action: 'Synced from completed bookings'},
    {n: 2, showLine: true, ax: M + 630, ay: 345, title: '4-Step Verification Pipeline', kind: 'ONBOARDING', desc: 'Guides doctors & nurses through profile, license PDF, CNIC upload, and live admin review.', action: 'Private Cloudinary uploads'},
    {n: 3, showLine: true, ax: M + 980, ay: 425, title: 'One-Tap Availability Switch', kind: 'MOBILE TOGGLE', desc: 'Lets clinicians pause new home-visit requests instantly during breaks or personal hours.', action: 'Updates live search visibility'},
    {n: 4, showLine: false, title: 'Weekly Earnings Chart', kind: 'ANALYTICS', desc: 'Visualizes peak booking days (Thu–Sat) so professionals can optimize their open time slots.', action: 'SVG responsive bars'},
    {n: 5, showLine: false, title: 'Push Visit Alerts', kind: 'REALTIME', desc: 'Instant booking cards with address, specialty, fee, and Accept/Decline actions in thumb zone.', action: 'Firebase Cloud Messaging ready'},
    {n: 6, showLine: false, title: 'Re-Apply After Rejection', kind: 'UX RECOVERY', desc: 'If admin rejects a document, clinician sees exact reason and re-uploads directly from the stepper.', action: 'Preserves previous verified steps'},
  ],
});

// ---------- PAGE 15: SCREEN 12 (PROPOSED ULTRA) — EMERGENCY 1122 & URDU RTL ----------
buildScreenPage({
  pageNum: 15,
  num: '15',
  section: 'Screen 12 · Ultra Extension',
  title: 'Emergency 1122 Escalation & Urdu RTL Mode',
  subtitle: 'Instant Crisis Routing · Full Right-to-Left Layout Mirror',
  url: 'https://admin.homigocare.pk/safety-rtl',
  isNew: true,
  renderDesktop: ({cx, cy, cw, ch}) => {
    drawSidebar(cx, cy, ch, 7);
    const mx = cx + 122, mw = cw - 122;
    drawTopbar(mx, cy, mw, 'Safety & Urdu RTL');
    // Left Emergency 1122 Card
    rr(mx + 16, cy + 48, 320, 328, 14).fillAndStroke('#FFFFFF', C.bad);
    rr(mx + 16, cy + 48, 320, 52, 14).fill(C.badt);
    doc.font('SansBold').fontSize(12).fillColor(C.bad).text('Emergency Escalation · 1122', mx + 34, cy + 68);
    doc.font('Sans').fontSize(8.2).fillColor(C.slate).text('Homigo Care provides scheduled home visits and never replaces urgent emergency medical care. One tap dials local rescue immediately.', mx + 34, cy + 120, {width: 284, lineGap: 3});
    rr(mx + 34, cy + 186, 284, 46, 23).fill(C.bad);
    doc.font('SansBold').fontSize(13).fillColor('#FFFFFF').text('Call Rescue 1122 Now', mx + 34, cy + 203, {width: 284, align: 'center'});
    rr(mx + 34, cy + 248, 284, 40, 10).fill(C.bg);
    doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Auto-Share GPS Coordinates', mx + 50, cy + 264);
    rr(mx + 34, cy + 300, 284, 40, 10).fill(C.bg);
    doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Alert Assigned Family Contacts', mx + 50, cy + 316);

    // Right RTL Mirror Specification Card
    rr(mx + 354, cy + 48, mw - 370, 328, 14).fillAndStroke('#FFFFFF', C.line);
    doc.font('SansBold').fontSize(12).fillColor(C.p).text('Urdu Right-to-Left (RTL) Mirror Spec', mx + 372, cy + 66);
    doc.font('Sans').fontSize(7.5).fillColor(C.slate).text('When dir="rtl" activates, navigation rail, drawers, icons, and text align cleanly to the right edge.', mx + 372, cy + 86, {width: 280});
    // Miniature mirrored RTL app preview
    rr(mx + 372, cy + 122, mw - 406, 224, 12).fillAndStroke(C.bg, C.line);
    // Sidebar on the RIGHT side!
    doc.rect(mx + mw - 122, cy + 122, 88, 224).fill(C.p);
    doc.font('SansBold').fontSize(7).fillColor('#FFFFFF').text('RTL SIDEBAR', mx + mw - 114, cy + 140);
    ['Overview', 'Doctors', 'Families', 'Settings'].forEach((t, i) => {
      doc.font('Sans').fontSize(6.8).fillColor('#D6ECEF').text(t, mx + mw - 114, cy + 168 + i * 24);
    });
    // Content right-aligned
    doc.font('SansBold').fontSize(11).fillColor(C.ink).text('Mirrored Content Flow', mx + 388, cy + 142, {width: 190, align: 'right'});
    rr(mx + 388, cy + 168, 190, 48, 8).fillAndStroke('#FFFFFF', C.line);
    doc.font('Sans').fontSize(7.2).fillColor(C.slate).text('Right-aligned labels, icons flipped, dates & PKR numbers stay LTR.', mx + 398, cy + 182, {width: 170, align: 'right'});
    safeImage(doc, ASSETS.motherPause, mx + 396, cy + 228, {fit: [96, 108], align: 'center', valign: 'bottom'});
  },
  renderPhone: ({sx, sy, sw, sh}) => {
    doc.rect(sx, sy, sw, 46).fill(C.bad);
    doc.font('SansBold').fontSize(11).fillColor('#FFFFFF').text('Emergency Assistance', sx + 14, sy + 16, {width: sw - 28, align: 'center'});
    safeImage(doc, ASSETS.grandfatherSecure, sx + sw / 2 - 42, sy + 64, {fit: [84, 104], align: 'center', valign: 'bottom'});
    doc.font('SansBold').fontSize(12).fillColor(C.ink).text('Need Immediate Help?', sx + 16, sy + 178, {width: sw - 32, align: 'center'});
    doc.font('Sans').fontSize(7.2).fillColor(C.slate).text('Our home care visits are non-emergency. Please call 1122 for critical care.', sx + 16, sy + 198, {width: sw - 32, align: 'center'});
    rr(sx + 16, sy + 234, sw - 32, 42, 21).fill(C.bad);
    doc.font('SansBold').fontSize(10.5).fillColor('#FFFFFF').text('Dial 1122 Rescue', sx + 16, sy + 249, {width: sw - 32, align: 'center'});
    rr(sx + 16, sy + 288, sw - 32, 30, 15).fillAndStroke(C.tint, C.aqua);
    doc.font('SansBold').fontSize(8).fillColor(C.p).text('Switch Language · EN / Urdu', sx + 16, sy + 299, {width: sw - 32, align: 'center'});
    phoneBottomNav(sx, sy, sw, sh, 0);
  },
  callouts: [
    {n: 1, showLine: true, ax: M + 320, ay: 345, title: 'Instant 1122 Rescue CTA', kind: 'CRITICAL ACTION', desc: 'High-contrast crimson button triggers native tel:1122 dialer and optionally logs an alert to the admin console.', action: 'Reads emergencyNumber setting'},
    {n: 2, showLine: true, ax: M + 740, ay: 345, title: 'Right-Edge RTL Sidebar', kind: 'MIRROR SPEC', desc: 'Reverses grid columns, navigation indicators, and back arrows automatically when dir="rtl" is active.', action: 'Logical CSS properties (inline-start)'},
    {n: 3, showLine: true, ax: M + 980, ay: 430, title: 'Bilingual Disclaimer Sync', kind: 'COMPLIANCE', desc: 'Displays exact English and Urdu emergency disclaimers managed from the Admin Settings screen.', action: 'Synced live via RTDB settings/app'},
    {n: 4, showLine: false, title: 'Safe Numeral Direction', kind: 'TYPOGRAPHY', desc: 'Phone numbers, booking IDs (HC-...), and PKR amounts maintain LTR directionality inside Urdu sentences.', action: 'unicode-bidi: isolate'},
    {n: 5, showLine: false, title: 'Emergency Contact Cascade', kind: 'SAFETY', desc: 'Can notify primary family contacts via SMS/WhatsApp alongside dialing local emergency responders.', action: 'Optional consent toggle'},
    {n: 6, showLine: false, title: 'Zero Ambiguity States', kind: 'ACCESSIBILITY', desc: 'Never uses red color alone — pairs color with warning label, bold verb, and clear icon hierarchy.', action: 'WCAG AA 4.5:1+ contrast'},
  ],
});

// =====================================================================
// PAGE 16 — MOBILE SAFE-AREA ARCHITECTURE & ANDROID APK BUILD BLUEPRINT
// =====================================================================
doc.addPage();
pageBg(C.bg);
headerBar('16', 'Mobile & Android Engineering', 'Safe-Area Architecture, Smooth 60fps & APK Build Guide', 'Zero Clipping · Thumb-Zone Ergonomics · Real Android Assets');

// Left Column: Mobile Safe-Area Pixel Diagram
rr(M, 94, 410, 680, 16).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(13).fillColor(C.ink).text('Android Mobile Safe-Area & Ergonomic Spec', M + 22, 114);
doc.font('Sans').fontSize(8.2).fillColor(C.slate).text('Eliminates status-bar clock overlap, clipped headers, cramped sidebars & lag.', M + 22, 132);

const dp = phoneFrame(M + 42, 160, 215, 430, 'EXACT SAFE-AREA ZONES');
// Zone overlays cleanly clipped inside inner rounded phone screen
doc.save();
rr(dp.sx, dp.sy - 20, dp.sw, dp.sh + 32, 20).clip();
doc.rect(dp.sx, dp.sy - 20, dp.sw, 20).fill('#DC2626');
doc.font('SansBold').fontSize(6).fillColor('#FFFFFF').text('SAFE TOP INSET (env)', dp.sx + 4, dp.sy - 13, {width: dp.sw - 8, align: 'center'});
// Top header 56dp
doc.rect(dp.sx, dp.sy, dp.sw, 36).fill(C.tint);
doc.font('SansBold').fontSize(7).fillColor(C.p).text('56px Sticky Top Header', dp.sx + 6, dp.sy + 14, {width: dp.sw - 12, align: 'center'});
// Content area
doc.rect(dp.sx + 8, dp.sy + 44, dp.sw - 16, 286).fillAndStroke('#F4F8F9', C.aqua);
doc.font('SansBold').fontSize(8).fillColor(C.ink).text('Scrollable Viewport', dp.sx + 16, dp.sy + 140, {width: dp.sw - 32, align: 'center'});
doc.font('Sans').fontSize(6.5).fillColor(C.slate).text('min-width: 0\noverflow-x: hidden\noverscroll-behavior: contain\n-webkit-overflow-scrolling: touch\n85%+ open scroll height', dp.sx + 16, dp.sy + 160, {width: dp.sw - 32, align: 'center', lineGap: 4});
// Bottom nav 64dp
doc.rect(dp.sx, dp.sy + 338, dp.sw, 44).fill(C.p);
doc.font('SansBold').fontSize(6.8).fillColor('#FFFFFF').text('64px Thumb Bottom Nav', dp.sx + 6, dp.sy + 356, {width: dp.sw - 12, align: 'center'});
// Bottom inset
doc.rect(dp.sx, dp.sy + 382, dp.sw, 30).fill('#F59E0B');
doc.font('SansBold').fontSize(5.5).fillColor('#2B1100').text('SAFE BOTTOM GESTURE INSET', dp.sx + 4, dp.sy + 390, {width: dp.sw - 8, align: 'center'});
doc.restore();

// Zone annotations right next to phone
[
  ['TOP SAFE INSET', 'padding-top: env(safe-area-inset-top) keeps logo & menu below Android clock & punch-hole camera.', C.bad],
  ['COMPACT HEADER', '56px single-row bar with Hamburger, Page Title, Bell & Avatar — never wraps onto two lines.', C.p],
  ['ZERO HORIZONTAL DRIFT', 'Removed min-width:1024px lock so cards, tables & modals snap smoothly to 360px–430px screens.', C.aqua],
  ['THUMB BOTTOM BAR', '5 primary tabs with 44x44px hitboxes + blur backdrop placed in natural one-hand reach zone.', C.p],
  ['BOTTOM INSET', 'padding-bottom: env(safe-area-inset-bottom) clears Android gesture pill without clipping buttons.', C.warn],
].forEach(([h, d, c], i) => {
  const ay = 186 + i * 78;
  doc.rect(M + 276, ay, 4, 48).fill(c);
  doc.font('SansBold').fontSize(7.8).fillColor(c).text(h, M + 288, ay + 2);
  doc.font('Sans').fontSize(6.8).fillColor(C.slate).text(d, M + 288, ay + 16, {width: 108, lineGap: 2});
});

// Right Column: Step-by-Step Native Android APK Compilation Guide
rr(M + 430, 94, W - M * 2 - 430, 446, 16).fillAndStroke('#FFFFFF', C.line);
doc.font('SansBold').fontSize(13).fillColor(C.ink).text('Native Android APK Build Roadmap', M + 452, 114);
doc.font('Sans').fontSize(8.2).fillColor(C.slate).text('Using existing HomigoCare_Android_Assets/ + Capacitor Wrapper', M + 452, 132);

const apkSteps = [
  ['1. Install Capacitor CLI', 'npm install @capacitor/core @capacitor/cli @capacitor/android', 'Wraps the exact responsive React/Vite build (dist/) inside a smooth native Android WebView shell.'],
  ['2. Initialize & Add Android', 'npx cap init "Homigo Care" pk.homigocare.admin --web-dir dist\nnpx cap add android', 'Generates the complete Gradle Android project with AndroidManifest.xml and safe-area edge-to-edge support.'],
  ['3. Copy Official Brand Assets', 'Copy HomigoCare_Android_Assets/res/* → android/app/src/main/res/', 'Applies all legacy, round, adaptive foreground, monochrome (Android 13+), and splash drawables automatically.'],
  ['4. Build & Sync Web App', 'npm run build && npx cap sync android', 'Bundles production JS/CSS/assets and installs the mobile-safe PWA layer with hardware acceleration.'],
  ['5. Compile Signed Release APK', 'cd android && ./gradlew assembleDebug   (or assembleRelease)', 'Outputs installable APK at android/app/build/outputs/apk/debug/app-debug.apk — ready to install on any Android phone.'],
];
apkSteps.forEach(([title, cmd, desc], i) => {
  const sy = 160 + i * 72;
  doc.circle(M + 466, sy + 14, 11).fill(C.p);
  doc.font('SansBold').fontSize(8.5).fillColor('#FFFFFF').text(String(i + 1), M + 455, sy + 10.5, {width: 22, align: 'center'});
  doc.font('SansBold').fontSize(9.5).fillColor(C.ink).text(title, M + 486, sy + 2);
  rr(M + 486, sy + 18, W - M * 2 - 526, cmd.includes('\n') ? 26 : 16, 4).fill('#EFF5F6');
  doc.font('MonoBold').fontSize(6.8).fillColor(C.p).text(cmd, M + 494, sy + 22, {width: W - M * 2 - 540});
  doc.font('Sans').fontSize(7.2).fillColor(C.slate).text(desc, M + 486, sy + (cmd.includes('\n') ? 48 : 38), {width: W - M * 2 - 526});
});

// Important environment note box
rr(M + 430, 558, W - M * 2 - 430, 216, 14).fill(C.dark);
doc.font('SansBold').fontSize(11).fillColor(C.aqua).text('DELIVERABLE STATUS & INSTALLABLE MOBILE ACCESS', M + 452, 578);
doc.font('Sans').fontSize(8.8).fillColor('#E0F2F4')
  .text('1. Real High-Resolution PDF Blueprint — Generated directly from the repository with real PNG brand logos, PlayStore launcher icons, character art, desktop screens, Android frames, and pipeline annotations.', M + 452, 606, {width: W - M * 2 - 474, lineGap: 3})
  .text('2. Smooth Mobile-Native PWA (Ready Now) — Open this app on Android Chrome or iOS Safari and tap "Install App" / "Add to Home Screen" for full-screen standalone launch, bottom tab bar, safe-area padding, offline caching, and official Homigo Care home-screen icon.', M + 452, 660, {width: W - M * 2 - 474, lineGap: 3})
  .text('3. Native .apk Binary Note — Compiling a signed Android .apk requires JDK 17+, Gradle, and Android SDK (which are not installed in this cloud web container). Use the 5 exact steps above on Android Studio / GitHub Actions with the pre-packaged HomigoCare_Android_Assets/ to output app-release.apk.', M + 452, 718, {width: W - M * 2 - 474, lineGap: 3});

footerBar(16, TOTAL_PAGES);

doc.end();

stream.on('finish', () => {
  fs.copyFileSync(OUT_PUBLIC, OUT_ROOT);
  const stat = fs.statSync(OUT_PUBLIC);
  console.log(`Generated ${OUT_PUBLIC} (${(stat.size / 1024).toFixed(1)} KB) and copied to ${OUT_ROOT}`);
});
