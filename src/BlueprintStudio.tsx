import {useEffect, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Layers,
  Monitor,
  Play,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {Odometer} from './cinema';
import AnimatedLogo from './brand/AnimatedLogo';
import {PWAInstallButton} from './hooks/usePWAInstall';

type SpecCard = {
  n: number;
  title: string;
  kind: string;
  desc: string;
  action: string;
  top?: string;
  left?: string;
};

type ScreenSpec = {
  id: string;
  num: string;
  group: 'Core Admin' | 'Proposed Ultra';
  title: string;
  subtitle: string;
  url: string;
  desktopImage?: string;
  character?: string;
  accent: string;
  highlights: string[];
  mobileLines: {title: string; sub: string; state: string}[];
  specs: SpecCard[];
};

const SCREENS: ScreenSpec[] = [
  {
    id: 'login',
    num: '01',
    group: 'Core Admin',
    title: 'Splash Assembly & Admin Login',
    subtitle: 'Firebase Auth · role=admin Guard · 6-Layer Animated Logo',
    url: 'admin.homigocare.pk/login',
    character: '/brand/characters/web/grandfather-secure@1x.webp',
    accent: '#0D5C6A',
    highlights: ['6-layer splash assembly', 'Typewriter brand headline', '5-attempt 30s lockout'],
    mobileLines: [
      {title: 'Admin sign in', sub: 'Authorised administrators only', state: 'SECURE'},
      {title: 'Email & password fields', sub: '44px touch target · eye toggle', state: 'READY'},
      {title: 'UI/UX Blueprint button', sub: 'Open live preview & PDF export', state: 'OPEN'},
    ],
    specs: [
      {n: 1, title: 'AnimatedLogo Stage', kind: 'MOTION', desc: 'Six cut-out PNG layers assemble on load, then breathe with subtle heartbeat and cursor parallax.', action: 'Respects prefers-reduced-motion', top: '28%', left: '34%'},
      {n: 2, title: 'Role-Gated Auth', kind: 'SECURITY', desc: 'Verifies ADMIN_EMAIL or role=admin custom claim after Firebase sign-in; auto signs out others.', action: '5 wrong tries lock for 30s', top: '62%', left: '74%'},
      {n: 3, title: 'Blueprint Shortcut', kind: 'DOCS', desc: 'Gives instant access to every Desktop/Android preview and the downloadable 74-page 105-screen PDF.', action: 'No login required to inspect', top: '80%', left: '74%'},
    ],
  },
  {
    id: 'dashboard',
    num: '02',
    group: 'Core Admin',
    title: 'Dashboard Hero, Odometer Story & KPIs',
    subtitle: 'Live Firestore Snapshots · Patients → Explore → Professionals',
    url: 'admin.homigocare.pk/dashboard',
    character: '/brand/characters/web/doctor@1x.webp',
    accent: '#26B3BD',
    highlights: ['Rolling odometer counts', '6 real-time KPI cards', '7-day bar + specialty donut'],
    mobileLines: [
      {title: 'Patients in care', sub: 'Odometer rolls 0 → 1,248 live', state: '1,248'},
      {title: 'Verified professionals', sub: 'Approved doctors, nurses & physios', state: '184'},
      {title: 'Pending approvals', sub: 'Tap to jump into verification queue', state: '6 WAIT'},
    ],
    specs: [
      {n: 1, title: 'Review Pending CTA', kind: 'PRIMARY CTA', desc: 'High-contrast coral action navigates straight to pending professional applications.', action: 'Opens /professionals?tab=PENDING', top: '34%', left: '30%'},
      {n: 2, title: 'Pinned Count Story', kind: 'ANIMATION', desc: 'Scroll-triggered odometer transitions through Patients, Professionals, Appointments, and Completed visits.', action: 'CSS sticky + GPU transforms', top: '54%', left: '54%'},
      {n: 3, title: 'Pending Queue & Charts', kind: 'ANALYTICS', desc: 'Live 7-day booking bars, specialty SVG donut, and one-tap pending review rows.', action: 'Auto-recalculates from Firestore', top: '76%', left: '78%'},
    ],
  },
  {
    id: 'professionals',
    num: '03',
    group: 'Core Admin',
    title: 'Professionals & Verification Drawer',
    subtitle: 'Status Tabs · Signed License Preview · Approve / Celebrate',
    url: 'admin.homigocare.pk/professionals',
    character: '/brand/characters/web/approved@1x.webp',
    accent: '#F97E4E',
    highlights: ['Dynamic character banner', 'Private signed doc URLs', 'Celebrate particle toast'],
    mobileLines: [
      {title: 'Dr. Ayesha Khan', sub: 'Cardiologist · Lahore · 8 yrs', state: 'PENDING'},
      {title: 'Nurse Bilal Ahmed', sub: 'ICU Nurse · Karachi · 5 yrs', state: 'PENDING'},
      {title: 'Dr. Omar Siddiqui', sub: 'Pediatrician · Islamabad', state: 'APPROVED'},
    ],
    specs: [
      {n: 1, title: 'Dynamic ProBanner', kind: 'CHARACTER ART', desc: 'Swaps character illustration and status summary whenever admin toggles All/Pending/Approved/Suspended.', action: 'Smooth pop-in + idle breathe', top: '28%', left: '42%'},
      {n: 2, title: 'Status Segmented Tabs', kind: 'FILTER BAR', desc: 'Instant client-side filtering across every verification stage with live badge counts.', action: 'Zero extra database queries', top: '48%', left: '32%'},
      {n: 3, title: 'Verification Drawer', kind: 'DECISION CTA', desc: 'Inspects PMDC licenses & CNIC via signed server URLs; Approve triggers particle toast, Reject asks reason.', action: 'POST /api/admin/professional-status', top: '78%', left: '84%'},
    ],
  },
  {
    id: 'patients',
    num: '04',
    group: 'Core Admin',
    title: 'Patients & Family Care Records',
    subtitle: 'Smart Family Avatars · Admin-Only Medical Notes',
    url: 'admin.homigocare.pk/patients',
    character: '/brand/characters/web/family@1x.webp',
    accent: '#0D5C6A',
    highlights: ['Auto relation avatar match', 'Private medical notes', 'Typed DELETE safety'],
    mobileLines: [
      {title: 'Fatima Zahra', sub: 'Karachi · 9 visits · 2 dependents', state: 'ACTIVE'},
      {title: 'Usman Raza', sub: 'Lahore · 4 visits', state: 'ACTIVE'},
      {title: 'Kamran Ali', sub: 'Islamabad · 2 visits', state: 'PAUSED'},
    ],
    specs: [
      {n: 1, title: 'Smart Family Matching', kind: 'AVATAR LOGIC', desc: 'Matches relation text (Dada, Ammi, Son) or age/gender to official Homigo family illustrations.', action: 'familyChar() in characters.tsx', top: '28%', left: '46%'},
      {n: 2, title: 'Admin-Only Notes', kind: 'PRIVACY', desc: 'Sensitive preferences and medical context remain visible strictly to authenticated admins.', action: 'Enforced by Firestore rules', top: '52%', left: '82%'},
      {n: 3, title: 'Soft Delete Safety', kind: 'SAFETY', desc: 'Requires typing DELETE in TypedConfirm modal; preserves historical bookings without orphans.', action: 'Reversible suspend state', top: '78%', left: '82%'},
    ],
  },
  {
    id: 'appointments',
    num: '05',
    group: 'Core Admin',
    title: 'Appointments & Booking Timeline',
    subtitle: 'Slot-Lock Concurrency · Dual Notifications · Cancel Reason',
    url: 'admin.homigocare.pk/appointments',
    character: '/brand/characters/web/father-app@1x.webp',
    accent: '#F5B73B',
    highlights: ['Multi-facet date filter', 'Atomic slot-lock check', 'Status history stepper'],
    mobileLines: [
      {title: 'HC-261227-A9F2', sub: 'Fatima · Nurse Sara · 10:00 AM', state: 'CONFIRMED'},
      {title: 'HC-261227-B4K1', 'sub': 'Usman · Dr. Omar · 02:30 PM', state: 'PENDING'},
      {title: 'HC-261226-C2M8', sub: 'Amina · Physio Hina', state: 'DONE'},
    ],
    specs: [
      {n: 1, title: 'Multi-Facet Filters', kind: 'TOOLS', desc: 'Filter simultaneously by Booking ID, Status, Professional, and From/To calendar dates.', action: 'Instant table update', top: '26%', left: '40%'},
      {n: 2, title: 'Status Timeline', kind: 'STEPPER', desc: 'Chronological audit trail showing every booking change with timestamp and actor email.', action: 'Reads statusHistory array', top: '56%', left: '80%'},
      {n: 3, title: 'Slot-Lock Release', kind: 'CONCURRENCY', desc: 'Cancelling releases Firestore slotLocks automatically and alerts both patient & clinician.', action: 'releaseSlots() + /api/notify', top: '78%', left: '80%'},
    ],
  },
  {
    id: 'media',
    num: '06',
    group: 'Core Admin',
    title: 'Media Library & Signed Uploads',
    subtitle: 'Cloudinary Direct Upload · Live Progress · Copy URL',
    url: 'admin.homigocare.pk/media',
    character: '/brand/characters/web/empty@1x.webp',
    accent: '#26B3BD',
    highlights: ['Server-signed upload params', 'Live % progress bar', 'Image / Video / PDF filter'],
    mobileLines: [
      {title: 'homigo-hero.jpg', sub: 'image · 248 KB · Cloudinary CDN', state: 'COPY URL'},
      {title: 'care-team.png', sub: 'image · 312 KB · Transparent', state: 'OPEN'},
      {title: 'license-guide.pdf', sub: 'raw PDF · 195 KB', state: 'READY'},
    ],
    specs: [
      {n: 1, title: 'Signed Direct Upload', kind: 'SECURITY', desc: 'Requests short-lived signature from /api/upload/sign so secrets never ship in browser JS.', action: 'XHR progress stream 0→100%', top: '28%', left: '72%'},
      {n: 2, title: 'Optimized Thumbnails', kind: 'PERFORMANCE', desc: 'Automatically serves Cloudinary f_auto,q_auto,w_400 previews across responsive grids.', action: 'Fast mobile image decoding', top: '56%', left: '38%'},
      {n: 3, title: 'Safe Entry Removal', kind: 'SAFETY', desc: 'Deletes library index metadata safely without breaking live linked external files.', action: 'Logged to auditLogs', top: '78%', left: '62%'},
    ],
  },
  {
    id: 'activity',
    num: '07',
    group: 'Core Admin',
    title: 'Activity Log & Audit Trail',
    subtitle: 'Immutable Admin & Server Actions · Export CSV',
    url: 'admin.homigocare.pk/activity',
    character: '/brand/characters/web/grandfather@1x.webp',
    accent: '#0D5C6A',
    highlights: ['Read-only audit integrity', 'Tabular monospace dates', 'One-click CSV export'],
    mobileLines: [
      {title: 'Approved Dr. Ayesha Khan', sub: '09:38 AM · admin@homigo.pk', state: 'PRO'},
      {title: 'HC-261227-A9F2 confirmed', sub: '08:55 AM · admin@homigo.pk', state: 'BOOK'},
      {title: 'WhatsApp bot check passed', sub: '09:20 AM · system/api', state: 'OTP'},
    ],
    specs: [
      {n: 1, title: 'Event Taxonomy Filter', kind: 'FILTER', desc: 'Slices events across professional, patient, appointment, media, settings, otp, and system.', action: 'Client-side instant filter', top: '28%', left: '42%'},
      {n: 2, title: 'Append-Only Log', kind: 'COMPLIANCE', desc: 'No edit or delete affordances exist on audit history, keeping governance tamper-evident.', action: 'Mirrored to RTDB liveActivity', top: '56%', left: '54%'},
      {n: 3, title: 'CSV Audit Export', kind: 'REPORTING', desc: 'Exports filtered compliance trails with timestamps, actors, targets, and action details.', action: 'exportCsv("activity", ...)', top: '26%', left: '78%'},
    ],
  },
  {
    id: 'setup',
    num: '08',
    group: 'Core Admin',
    title: 'Setup, AES-256 Secrets & Settings',
    subtitle: 'WhatsApp OTP · EmailJS · Cloudinary · Phase 1–5 Checks',
    url: 'admin.homigocare.pk/setup',
    character: '/brand/characters/web/mother-pause@1x.webp',
    accent: '#16A34A',
    highlights: ['AES-256-GCM secrets', 'Live OTP & email tests', 'Bilingual EN/UR disclaimer'],
    mobileLines: [
      {title: 'WhatsApp OTP Gateway', sub: '1/1 bot online · x-api-key', state: 'ONLINE'},
      {title: 'EmailJS Notifications', sub: 'Daily cap 50 · Verified', state: 'READY'},
      {title: 'Emergency 1122 & RTL', sub: 'English + Urdu synced', state: 'EDIT'},
    ],
    specs: [
      {n: 1, title: 'Encrypted Secret Vault', kind: 'AES-256', desc: 'Server stores provider tokens encrypted in Firestore; browser receives masked hints only.', action: 'POST /api/admin/secrets', top: '28%', left: '36%'},
      {n: 2, title: 'Live Provider Tests', kind: 'DIAGNOSTICS', desc: 'Triggers genuine WhatsApp OTP status checks, test emails, and Cloudinary signature calls.', action: 'Zero dummy mock passes', top: '52%', left: '66%'},
      {n: 3, title: 'Phase 1–5 Runner', kind: 'OPS CHECK', desc: 'Idempotently verifies Auth claim, Firestore rules, API health, providers, and secrets.', action: 'Reports real pass/error state', top: '76%', left: '50%'},
    ],
  },
  {
    id: 'dispatch',
    num: '09',
    group: 'Proposed Ultra',
    title: 'Live Home Visit Dispatch & ETA',
    subtitle: 'Real-Time Map Tracking · Clinician Check-In · 1122 SOS',
    url: 'admin.homigocare.pk/dispatch',
    character: '/brand/characters/web/nurse@1x.webp',
    accent: '#26B3BD',
    highlights: ['Live vector ETA route', 'Bottom-sheet Android UI', 'One-tap clinician call'],
    mobileLines: [
      {title: 'Dr. Ayesha · En Route', sub: 'Gulberg III, Lahore · Verified', state: '12 MIN'},
      {title: 'Call Verified Doctor', sub: 'Direct encrypted voice bridge', state: 'CALL'},
      {title: 'Emergency 1122 SOS', sub: 'Instant rescue escalation sheet', state: 'SOS'},
    ],
    specs: [
      {n: 1, title: 'Live ETA Vector Route', kind: 'TRACKING', desc: 'Shows real-time clinician approach with estimated arrival updates synced via RTDB.', action: 'Map + Geolocation API ready', top: '42%', left: '36%'},
      {n: 2, title: 'Active Visits Queue', kind: 'DISPATCH', desc: 'Side queue surfaces en-route, arrived, and scheduled visits with quick call & SOS controls.', action: 'Color + text status pairing', top: '54%', left: '78%'},
      {n: 3, title: 'Thumb Bottom Sheet', kind: 'MOBILE UX', desc: 'Rounded drag-handle sheet glides cleanly above the map within easy one-hand reach.', action: '60fps GPU spring sheet', top: '76%', left: '36%'},
    ],
  },
  {
    id: 'booking',
    num: '10',
    group: 'Proposed Ultra',
    title: 'Patient Booking Experience (Android)',
    subtitle: 'Specialty Grid · Verified Cards · Transparent PKR Fees',
    url: 'app.homigocare.pk/book',
    character: '/brand/characters/web/midwife@1x.webp',
    accent: '#F97E4E',
    highlights: ['1-tap specialty chips', 'Self vs family booking', 'Atomic slot reservation'],
    mobileLines: [
      {title: 'Dr. Ayesha Khan', sub: 'General Physician · 4.9 ★ · Lahore', state: 'PKR 3,500'},
      {title: 'Available Slots Today', sub: '10:00 AM · 12:30 PM · 04:00 PM', state: 'OPEN'},
      {title: 'Confirm Home Visit', sub: 'Assigns to Ammi (Family member)', state: 'BOOK'},
    ],
    specs: [
      {n: 1, title: 'Specialty Selector', kind: 'DISCOVERY', desc: 'Large 44px thumb chips for Doctor, Nurse, Physio, Midwife, and Elderly Care.', action: 'Filters approved pros only', top: '34%', left: '28%'},
      {n: 2, title: 'Transparent Fee Card', kind: 'TRUST', desc: 'Clearly displays verified PMDC badge, star rating, and exact PKR home-visit fee upfront.', action: 'Zero hidden checkout costs', top: '58%', left: '48%'},
      {n: 3, title: 'Confirm Booking CTA', kind: 'CONVERSION', desc: 'Reserves the slot atomically and generates a shareable HC-YYMMDD-XXXX booking code.', action: 'Sends WhatsApp confirmation', top: '76%', left: '78%'},
    ],
  },
  {
    id: 'earnings',
    num: '11',
    group: 'Proposed Ultra',
    title: 'Professional Onboarding & PKR Earnings',
    subtitle: '4-Step License Stepper · Availability Switch · Payouts',
    url: 'pro.homigocare.pk/earnings',
    character: '/brand/characters/web/physio@1x.webp',
    accent: '#16A34A',
    highlights: ['Weekly PKR bar chart', '4-step license upload', 'One-tap online switch'],
    mobileLines: [
      {title: 'PKR 148,500 Earned', sub: '42 completed home visits · 4.9 ★', state: 'MONTH'},
      {title: 'Next: Fatima Zahra', sub: '12:30 PM · Gulberg III · PKR 3,500', state: 'START'},
      {title: 'Accepting New Bookings', sub: 'Toggle offline anytime', state: 'ONLINE'},
    ],
    specs: [
      {n: 1, title: 'PKR Payout Ledger', kind: 'KPI', desc: 'Tabular monospace totals track monthly completed visits, earnings, and average star rating.', action: 'Synced from COMPLETED visits', top: '26%', left: '34%'},
      {n: 2, title: '4-Step Onboarding', kind: 'VERIFICATION', desc: 'Guides clinicians through profile, PMDC license PDF, CNIC upload, and live admin approval.', action: 'Re-upload on rejection reason', top: '56%', left: '76%'},
      {n: 3, title: 'Availability Toggle', kind: 'MOBILE CTRL', desc: 'One-tap switch hides or shows the professional inside patient search immediately.', action: 'Updates Firestore status live', top: '78%', left: '76%'},
    ],
  },
  {
    id: 'rtl',
    num: '12',
    group: 'Proposed Ultra',
    title: 'Emergency 1122 & Urdu RTL Mirror',
    subtitle: 'Instant Crisis Routing · Full Right-to-Left Layout Spec',
    url: 'admin.homigocare.pk/safety-rtl',
    character: '/brand/characters/web/homecare@1x.webp',
    accent: '#DC2626',
    highlights: ['One-tap 1122 rescue dial', 'Mirrored RTL sidebar', 'LTR isolated numbers'],
    mobileLines: [
      {title: 'Dial Rescue 1122', sub: 'Non-emergency care disclaimer shown', state: 'URGENT'},
      {title: 'Auto-Share Coordinates', sub: 'Optional GPS dispatch payload', state: 'READY'},
      {title: 'EN / اردو Language Toggle', sub: 'Mirrors layout cleanly to RTL', state: 'RTL'},
    ],
    specs: [
      {n: 1, title: '1122 Rescue CTA', kind: 'CRITICAL', desc: 'High-contrast crimson action launches native phone dialer paired with explicit warning copy.', action: 'Reads emergencyNumber setting', top: '44%', left: '30%'},
      {n: 2, title: 'RTL Mirror Architecture', kind: 'LOCALIZATION', desc: 'Flips sidebar, drawers, chevrons, and reading flow cleanly using CSS logical properties.', action: 'dir="rtl" supported natively', top: '52%', left: '78%'},
      {n: 3, title: 'LTR Number Isolation', kind: 'TYPOGRAPHY', desc: 'Keeps phone numbers, booking IDs, and PKR prices left-to-right inside Urdu paragraphs.', action: 'unicode-bidi: isolate', top: '78%', left: '72%'},
    ],
  },
];

const COLORS = [
  {name: 'Primary Teal', hex: '#0D5C6A', role: 'Sidebar · Primary CTA'},
  {name: 'Pressed Teal', hex: '#0A4955', role: 'Hover · Deep Surface'},
  {name: 'Aqua', hex: '#26B3BD', role: 'Charts · Motion Glow'},
  {name: 'Teal Tint', hex: '#E8F6F7', role: 'Active Fill · Soft UI'},
  {name: 'Coral Accent', hex: '#F97E4E', role: 'Hero CTA · Attention'},
  {name: 'Amber Star', hex: '#F5B73B', role: 'Ratings · Pending'},
  {name: 'Success', hex: '#16A34A', role: 'Approved · Active'},
  {name: 'Danger', hex: '#DC2626', role: 'Reject · SOS 1122'},
  {name: 'Canvas BG', hex: '#F6FAFB', role: 'App Backdrop'},
  {name: 'Ink Primary', hex: '#0F1F24', role: 'Headings · Body'},
];

const STORY_STEPS = [
  {n: 1248, label: 'Patients in your care', line: 'Families trusting Homigo Care for verified home visits.', color: '#26B3BD'},
  {n: 184, label: 'Verified professionals', line: 'Doctors, nurses, physiotherapists & midwives approved live.', color: '#F97E4E'},
  {n: 3920, label: 'Appointments tracked', line: 'Every request, slot lock, and confirmation in real time.', color: '#F5B73B'},
  {n: 3412, label: 'Visits completed', line: 'Care delivered safely at home across Pakistan.', color: '#16A34A'},
];

export default function BlueprintStudio({onBack}: {onBack?: () => void}) {
  const [idx, setIdx] = useState(1); // Start on Dashboard Hero + Count Story
  const [showLines, setShowLines] = useState(true);
  const [storyIdx, setStoryIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState('');

  const cur = SCREENS[idx];

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setStoryIdx(s => {
        if (s >= STORY_STEPS.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [playing]);

  const playCounter = () => {
    setStoryIdx(0);
    setPlaying(true);
  };

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied(''), 1400);
    } catch {
      /* clipboard optional */
    }
  };

  return (
    <div className="bp-studio">
      {/* Sticky Top Action Bar */}
      <div className="bp-topbar">
        <div className="bp-topbar-l">
          {onBack && (
            <button type="button" className="icon-btn bp-back" onClick={onBack} aria-label="Back to sign in">
              <ArrowLeft size={18} />
            </button>
          )}
          <img src="/logo-icon.png" alt="Homigo Care" className="bp-logo-mark" />
          <div>
            <h1>UI/UX Blueprint &amp; PDF Studio</h1>
            <p>105 Real Source Screens (43 Admin · 24 Pro · 38 Patient) · 74-page A3 vector PDF</p>
          </div>
        </div>
        <div className="bp-topbar-r">
          <PWAInstallButton />
          <a
            href="/Homigo-Care-UI-UX-Design-System.pdf"
            download="Homigo-Care-105-Screens-UI-UX.pdf"
            className="btn sm"
          >
            <Download size={16} />
            <span>Download 74-Page PDF (26 MB)</span>
          </a>
        </div>
      </div>

      <div className="bp-inner">
        {/* Live Interactive Counter Story Demo */}
        <section className="bp-story-card" style={{['--bp-glow' as string]: STORY_STEPS[storyIdx].color}}>
          <div className="bp-story-left">
            <span className="bp-kicker">Interactive Count-Up Story Preview</span>
            <h2>
              <Odometer value={STORY_STEPS[storyIdx].n} on />
            </h2>
            <h3>{STORY_STEPS[storyIdx].label}</h3>
            <p>{STORY_STEPS[storyIdx].line}</p>
            <div className="bp-story-actions">
              <button type="button" className="btn acc sm" onClick={playCounter}>
                <Play size={15} />
                <span>{playing ? 'Playing sequence…' : 'Play counter flow'}</span>
              </button>
              <button type="button" className="btn sm bp-btn-dark" onClick={() => setStoryIdx(s => (s + 1) % STORY_STEPS.length)}>
                <span>Explore next metric</span>
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="bp-story-dots" role="tablist" aria-label="Counter stages">
              {STORY_STEPS.map((st, i) => (
                <button
                  type="button"
                  key={st.label}
                  className={i === storyIdx ? 'on' : ''}
                  onClick={() => {
                    setPlaying(false);
                    setStoryIdx(i);
                  }}
                >
                  {st.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
          <div className="bp-story-logo">
            <AnimatedLogo mode="live" size={180} />
          </div>
        </section>

        {/* Screen Selector Rail */}
        <div className="bp-selector-head">
          <div>
            <h2>Screen-by-Screen Blueprint</h2>
            <p className="muted">Desktop viewport paired with native Android safe-area preview and pipeline annotations.</p>
          </div>
          <div className="bp-selector-tools">
            <button
              type="button"
              className={`btn sm ${showLines ? '' : 'ghost'}`}
              onClick={() => setShowLines(v => !v)}
            >
              <Layers size={15} />
              <span>{showLines ? 'Hide callout lines' : 'Show callout lines'}</span>
            </button>
            <div className="bp-nav-arrows">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIdx(i => (i - 1 + SCREENS.length) % SCREENS.length)}
                aria-label="Previous screen"
              >
                <ArrowLeft size={18} />
              </button>
              <span>{cur.num} / {SCREENS.length}</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIdx(i => (i + 1) % SCREENS.length)}
                aria-label="Next screen"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="bp-screen-tabs" role="tablist" aria-label="Blueprint screens">
          {SCREENS.map((sc, i) => (
            <button
              type="button"
              key={sc.id}
              className={i === idx ? 'on' : ''}
              onClick={() => setIdx(i)}
            >
              <span>{sc.num}</span>
              {sc.title.split('&')[0].trim()}
            </button>
          ))}
        </div>

        {/* Paired Desktop + Android Mobile Stage */}
        <section className="bp-stage">
          {/* Desktop Preview */}
          <div className="bp-desktop-frame">
            <div className="bp-browser-bar">
              <div className="bp-traffic">
                <i style={{background: '#EF4444'}} />
                <i style={{background: '#F59E0B'}} />
                <i style={{background: '#22C55E'}} />
              </div>
              <div className="bp-url">{cur.url}</div>
              <span className="bp-dim"><Monitor size={13} /> 1440×900</span>
            </div>

            <div className="bp-desktop-canvas">
              {/* Miniature sidebar */}
              <div className="bp-mini-side">
                <img src="/logo-horizontal.png" alt="" className="bp-side-logo" />
                <div className="bp-side-items">
                  {['Dashboard', 'Professionals', 'Patients', 'Appointments', 'Media', 'Activity', 'Setup', 'Settings'].map((m, i) => (
                    <div key={m} className={i === idx % 8 ? 'on' : ''}>{m}</div>
                  ))}
                </div>
              </div>

              {/* Dynamic Screen Canvas */}
              <div className="bp-canvas-body">
                <div className="bp-canvas-head">
                  <div>
                    <small style={{color: cur.accent}}>{cur.group}</small>
                    <h3>{cur.title}</h3>
                    <p>{cur.subtitle}</p>
                  </div>
                  {cur.character && (
                    <img src={cur.character} alt="" className="bp-canvas-char" />
                  )}
                </div>

                <div className="bp-canvas-highlights">
                  {cur.highlights.map(h => (
                    <div key={h} className="bp-hi-card">
                      <Sparkles size={14} style={{color: cur.accent}} />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div className="bp-canvas-rows">
                  {cur.mobileLines.map(line => (
                    <div key={line.title} className="bp-sim-row">
                      <div>
                        <strong>{line.title}</strong>
                        <small>{line.sub}</small>
                      </div>
                      <span className="bp-sim-state" style={{color: cur.accent}}>{line.state}</span>
                    </div>
                  ))}
                </div>

                {/* Annotated Pipeline Dots */}
                {showLines &&
                  cur.specs.map(sp => (
                    <div
                      key={sp.n}
                      className="bp-callout-pin"
                      style={{top: sp.top || '50%', left: sp.left || '50%'}}
                      title={`${sp.n}. ${sp.title}`}
                    >
                      <span>{sp.n}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Native Android Mobile Preview */}
          <div className="bp-phone-wrap">
            <div className="bp-phone">
              <div className="bp-phone-screen">
                <div className="bp-phone-status">
                  <span>9:41</span>
                  <i className="bp-camera" />
                  <span>5G · 100%</span>
                </div>
                <div className="bp-phone-header">
                  <strong>{cur.title.split(' ')[0]}</strong>
                  <img src="/logo-icon.png" alt="" />
                </div>
                <div className="bp-phone-body">
                  <div className="bp-phone-hero" style={{background: cur.accent}}>
                    <small>{cur.group}</small>
                    <b>{cur.title}</b>
                  </div>
                  {cur.mobileLines.map(l => (
                    <div key={l.title} className="bp-phone-card">
                      <div>
                        <strong>{l.title}</strong>
                        <small>{l.sub}</small>
                      </div>
                      <em>{l.state}</em>
                    </div>
                  ))}
                </div>
                <div className="bp-phone-nav">
                  {['Home', 'Pros', 'Patients', 'Book', 'More'].map((t, i) => (
                    <span key={t} className={i === (idx === 2 ? 1 : idx === 3 ? 2 : idx === 4 ? 3 : 0) ? 'on' : ''}>{t}</span>
                  ))}
                </div>
                <div className="bp-phone-gesture" />
              </div>
            </div>
            <div className="bp-phone-cap">
              <Smartphone size={14} />
              <span>Android 390×844dp · Safe-Area Ready</span>
            </div>
          </div>
        </section>

        {/* Pipeline Annotation Cards */}
        <section className="bp-specs-grid">
          {cur.specs.map(sp => (
            <article key={sp.n} className="card bp-spec-card">
              <div className="bp-spec-top">
                <span className="bp-spec-num">{sp.n}</span>
                <h3>{sp.title}</h3>
                <span className="bp-spec-kind">{sp.kind}</span>
              </div>
              <p>{sp.desc}</p>
              <div className="bp-spec-foot">
                <span>Action</span>
                <strong>{sp.action}</strong>
              </div>
            </article>
          ))}
        </section>

        {/* Brand Identity, Colors & Official Launcher Icons */}
        <section className="two2">
          <div className="card">
            <div className="chead">
              <h3>Color Tokens (click to copy)</h3>
              <span className="muted">60-30-10 rule</span>
            </div>
            <div className="bp-colors">
              {COLORS.map(c => (
                <button type="button" key={c.hex} className="bp-swatch" onClick={() => copyHex(c.hex)}>
                  <i style={{background: c.hex}} />
                  <div>
                    <b>{c.name}</b>
                    <small>{copied === c.hex ? 'Copied!' : c.hex}</small>
                  </div>
                  {copied === c.hex ? <Check size={14} /> : <Copy size={14} />}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="chead">
              <h3>Official Logos &amp; Android Launcher Icons</h3>
              <span className="muted">Repository assets</span>
            </div>
            <div className="bp-icons-grid">
              <div className="bp-icon-box">
                <img src="/app-icon-512.png" alt="PlayStore Launcher Icon" />
                <span>PlayStore 512px</span>
              </div>
              <div className="bp-icon-box">
                <img src="/logo-icon.png" alt="Logo Mark" />
                <span>Logo Mark</span>
              </div>
              <div className="bp-icon-box">
                <img src="/logo-stacked.png" alt="Stacked Logo" />
                <span>Stacked</span>
              </div>
              <div className="bp-icon-box dark">
                <img src="/brand/logos/wordmark-onDark@2x.png" alt="Wordmark on Dark" />
                <span>Dark Wordmark</span>
              </div>
            </div>
            <div className="bp-pdf-callout">
              <ShieldCheck size={18} />
              <div>
                <b>Android APK Note</b>
                <p>
                  This cloud web container has no JDK/Gradle/Android SDK, so it cannot emit a signed <code>.apk</code> binary directly. Use the included Capacitor build roadmap on Page 16 of the PDF with <code>HomigoCare_Android_Assets/</code> — or tap <strong>Install App</strong> above on Android Chrome for the smooth full-screen mobile app right now.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="bp-footer-bar">
          <button type="button" className="btn sm ghost" onClick={() => setIdx(0)}>
            <RotateCcw size={15} />
            <span>Jump to Screen 01</span>
          </button>
          <a
            href="/Homigo-Care-UI-UX-Design-System.pdf"
            download="Homigo-Care-105-Screens-UI-UX.pdf"
            className="btn sm"
          >
            <Download size={16} />
            <span>Download Full 74-Page A3 PDF (105 Screens)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
