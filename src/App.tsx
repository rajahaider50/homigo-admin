import {useEffect, useRef, useState, FormEvent} from 'react';
import {onAuthStateChanged, signInWithEmailAndPassword, signOut, User} from 'firebase/auth';
import gsap from 'gsap';
import {LayoutDashboard, Stethoscope, Users, CalendarCheck, ImageUp, Settings as Cog, LogOut, ShieldCheck, Mail, Lock, Eye, EyeOff, ChevronDown, Bell, Search, PanelLeftClose, PanelLeftOpen, History, Layers, Menu, X} from 'lucide-react';
import {auth, ADMIN_EMAIL, firebaseReady} from './firebase';
import {useList, str, Typewriter, Avatar, Pill, fmt} from './lib';
import {useSmoothScroll, useCursorFx, useReveal, useScale} from './cinema';
import {ensureDatabase} from './init';
import AnimatedLogo from './brand/AnimatedLogo';
import {Dashboard, Professionals, Patients, Appointments, Media, Activity, Settings, Focus} from './pages';
import {Integrations} from './integrations';
import {reportStatus, StatusConsole} from './status';
import BlueprintStudio from './BlueprintStudio';
import {PWAInstallButton, OfflineIndicator} from './hooks/usePWAInstall';

type Page = 'dashboard' | 'professionals' | 'patients' | 'appointments' | 'media' | 'activity' | 'integrations' | 'blueprint' | 'settings';
const NAV: {id: Page; label: string; icon: typeof Users}[] = [
  {id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard}, {id: 'professionals', label: 'Professionals', icon: Stethoscope}, {id: 'patients', label: 'Patients', icon: Users},
  {id: 'appointments', label: 'Appointments', icon: CalendarCheck}, {id: 'media', label: 'Media Library', icon: ImageUp}, {id: 'activity', label: 'Activity Log', icon: History}, {id: 'integrations', label: 'Setup', icon: ShieldCheck}, {id: 'blueprint', label: 'UI Blueprint', icon: Layers}, {id: 'settings', label: 'Settings', icon: Cog}];
const MOBILE_TABS: {id: Page; label: string; icon: typeof Users}[] = [
  {id: 'dashboard', label: 'Home', icon: LayoutDashboard},
  {id: 'professionals', label: 'Pros', icon: Stethoscope},
  {id: 'patients', label: 'Patients', icon: Users},
  {id: 'appointments', label: 'Visits', icon: CalendarCheck},
  {id: 'blueprint', label: 'Blueprint', icon: Layers},
];

function Login({onOpenBlueprint}: {onOpenBlueprint: () => void}) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [show, setShow] = useState(false);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [fails, setFails] = useState(0); const [lock, setLock] = useState(0); const [forgot, setForgot] = useState(false);
  useEffect(() => { if (lock <= 0) return; const t = setTimeout(() => setLock(lock - 1), 1000); return () => clearTimeout(t); }, [lock]);
  async function submit(ev: FormEvent) {
    ev.preventDefault(); if (busy || lock > 0) return; setBusy(true); setErr('');
    try { const c = await signInWithEmailAndPassword(auth, email.trim(), pw); if ((c.user.email || '').toLowerCase() !== ADMIN_EMAIL) { await signOut(auth); throw new Error('NOT_ADMIN'); } }
    catch (e) { setErr((e as Error).message === 'NOT_ADMIN' ? 'This account is not authorised for the admin panel.' : 'Invalid email or password.'); const f = fails + 1; setFails(f); if (f >= 5) { setLock(30); setFails(0); } }
    finally { setBusy(false); }
  }
  const ls = useRef<HTMLElement>(null);
  useEffect(() => { const el = ls.current; if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const gx = gsap.quickTo('.lghost', 'x', {duration: 1.2});
    const mv = (e: MouseEvent) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; gx(x * -70 + y * 0); }; el.addEventListener('mousemove', mv); return () => el.removeEventListener('mousemove', mv); }, []);
  return <div className="login">
    <section className="lbrand" ref={ls}><div className="lghost" aria-hidden>HOMIGO</div><div className="lheart logo-stage"><i className="lglow"/><AnimatedLogo mode="live" area={ls}/></div><div className="orb o1"/><div className="orb o2"/><div className="orb o3"/>
      <div className="chip"><img src="/logo-horizontal.png" alt="Homigo Care" height={44}/></div>
      <div className="lhero"><h1><Typewriter text="Because Care Begins at Home"/></h1><p>Control room for verified home healthcare professionals, patients and appointments. Every change reaches the apps in real time.</p>
        <ul className="points"><li><ShieldCheck size={18}/>Approve and verify professionals</li><li><CalendarCheck size={18}/>Monitor every appointment live</li><li><History size={18}/>Full audit trail of admin actions</li></ul></div>
      <small>Powered by Firebase Authentication and Realtime Database</small></section>
    <section className="lform"><form className="card lcard" onSubmit={submit}>
      <img className="lstack" src="/logo-stacked.png" alt="Homigo Care"/><h2>Admin sign in</h2><p className="muted">Authorised administrators only.</p>
      {!firebaseReady && <div className="alert">Firebase is not configured. Add your keys in the environment variables.</div>}
      <label>Email<div className="field"><Mail size={18}/><input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="username"/></div></label>
      <label>Password<div className="field"><Lock size={18}/><input type={show ? 'text' : 'password'} required value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password"/><button type="button" className="icon-btn" onClick={() => setShow(!show)} aria-label="Toggle password">{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
      <small className="muted">At least 8 characters with 1 number.</small>
      {err && <div className="alert shake">{err}</div>}
      <button className="btn" disabled={busy || lock > 0}>{busy ? <span className="spin"/> : lock > 0 ? `Try again in ${lock}s` : 'Sign in'}</button>
      <button type="button" className="login-blueprint-btn" onClick={onOpenBlueprint}><Layers size={16}/><span>Open UI/UX Blueprint &amp; PDF</span></button>
      <button type="button" className="link" onClick={() => setForgot(!forgot)}>Forgot password?</button>{forgot && <div className="alert okbox">Contact the developer, or reset the user from Firebase Console, Authentication, Users.</div>}
      <p className="disc">Homigo Care admin console. Handle patient data responsibly.</p></form></section></div>;
}

function Shell({user}: {user: User}) {
  const [page, setPage] = useState<Page>('dashboard'); const [focus, setFocus] = useState<Focus>(null); const [menu, setMenu] = useState(false); const [bell, setBell] = useState(false); const [out, setOut] = useState(false); const [mini, setMini] = useState(false); const [mobNav, setMobNav] = useState(false); const [q, setQ] = useState('');
  const pros = useList('professionals').items || [], pats = useList('patients').items || [], aps = useList('appointments').items || []; const sr = useRef<HTMLInputElement>(null);
  useSmoothScroll(); useCursorFx(); useReveal(page); const [curtain, setCurtain] = useState(true); useEffect(() => { const t = setTimeout(() => setCurtain(false), 1700); return () => clearTimeout(t); }, []);
  const [initErr, setInitErr] = useState('');
  useEffect(() => { ensureDatabase().then(() => reportStatus('success', 'Phase 1 database initializer is ready')).catch((e: Error) => { setInitErr(e.message); reportStatus('error', 'Database initializer failed', e.message); }); }, []);
  const pend = pros.filter(x => x.status === 'PENDING'); const todayA = aps.filter(a => a.date === new Date().toISOString().slice(0, 10) && a.status !== 'CANCELLED').length;
  useEffect(() => { const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); sr.current?.focus(); } }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  const go = (p: string, id?: string) => { setPage(p as Page); setFocus(id ? {id, tick: Date.now()} : null); setMenu(false); setBell(false); setMobNav(false); setQ(''); };
  const logout = () => { setOut(true); setTimeout(() => signOut(auth), 900); };
  const ql = q.trim().toLowerCase();
  const hits = ql.length < 2 ? [] : [...pros.filter(r => str(r.fullName).toLowerCase().includes(ql) || str(r.phone).includes(ql)).slice(0, 4).map(r => ({r, p: 'professionals', t: str(r.specialty) || 'Professional', n: str(r.fullName), u: str(r.photoUrl)})),
    ...pats.filter(r => str(r.fullName).toLowerCase().includes(ql) || str(r.phone).includes(ql)).slice(0, 4).map(r => ({r, p: 'patients', t: 'Patient', n: str(r.fullName), u: str(r.avatarUrl)})),
    ...aps.filter(r => str(r.bookingId).toLowerCase().includes(ql) || str(r.patientName).toLowerCase().includes(ql)).slice(0, 4).map(r => ({r, p: 'appointments', t: `Appointment ${str(r.date)}`, n: str(r.bookingId) || str(r.patientName), u: ''}))];
  const title = NAV.find(n => n.id === page)!.label;
  return <div className={`shell ${mini ? 'mini' : ''} ${mobNav ? 'mob-nav-open' : ''} ${out ? 'leaving' : ''}`} onClick={() => { setMenu(false); setBell(false); }}>
    {mobNav && <div className="mob-backdrop" onClick={() => setMobNav(false)} aria-hidden="true"/>}
    <aside onClick={e => e.stopPropagation()}><div className="chip side">{mini && !mobNav ? <img src="/logo-icon.png" alt="Homigo Care" height={34}/> : <img src="/logo-horizontal.png" alt="Homigo Care" height={34}/>}</div>
      <nav><span className="ind" style={{transform: `translateY(${NAV.findIndex(n => n.id === page) * 52}px)`}}/>{NAV.map((n, i) => <button key={n.id} title={n.label} className={page === n.id ? 'on' : ''} style={{animationDelay: `${i * 50}ms`}} onClick={() => go(n.id)}><n.icon size={20}/><span>{n.label}</span>
        {n.id === 'professionals' && pend.length > 0 && <em>{pend.length}</em>}{n.id === 'appointments' && todayA > 0 && <em className="soft">{todayA}</em>}</button>)}</nav>
      <button className="collapse" onClick={() => setMini(!mini)}>{mini ? <PanelLeftOpen size={19}/> : <><PanelLeftClose size={19}/><span>Collapse</span></>}</button></aside>
    <main><header onClick={e => e.stopPropagation()}>
      <button type="button" className="mob-menu-btn" onClick={() => setMobNav(v => !v)} aria-label="Toggle menu">{mobNav ? <X size={20}/> : <Menu size={20}/>}</button>
      <div className="crumb"><span className="muted">Admin</span><b key={title}>{title}</b></div>
      <div className="gsearch"><div className="field slim"><Search size={16}/><input ref={sr} placeholder="Search professionals, patients, bookings" value={q} onChange={e => setQ(e.target.value)}/><kbd>Ctrl K</kbd></div>
        {hits.length > 0 && <div className="dropdown wide">{hits.map(h => <button key={h.p + h.r.id} onClick={() => go(h.p, h.r.id)}><Avatar name={h.n} url={h.u} size={30}/><span><b>{h.n}</b><small>{h.t}</small></span></button>)}</div>}
        {ql.length >= 2 && hits.length === 0 && <div className="dropdown wide"><p className="muted pad">No matches.</p></div>}</div>
      <div className="hright"><PWAInstallButton/><div className="menuwrap"><button className="icon-btn bellbtn" onClick={() => { setBell(!bell); setMenu(false); }} aria-label="Notifications"><Bell size={20}/>{pend.length > 0 && <i className="bdot"/>}</button>
        {bell && <div className="dropdown wide right"><p className="dh">Pending approvals</p>{pend.length === 0 ? <p className="muted pad">You are all caught up.</p> : pend.slice(0, 6).map(r => <button key={r.id} onClick={() => go('professionals', r.id)}><Avatar name={str(r.fullName)} url={str(r.photoUrl)} size={30}/><span><b>{str(r.fullName)}</b><small>{str(r.specialty)} · {fmt(r.createdAt)}</small></span><Pill s="PENDING"/></button>)}</div>}</div>
        <div className="menuwrap"><button className="user" onClick={() => { setMenu(!menu); setBell(false); }}><span className="av">{(user.email || 'A')[0].toUpperCase()}</span><span className="uemail">{user.email}</span><ChevronDown size={16} className={menu ? 'flip' : ''}/></button>
          {menu && <div className="dropdown right"><button onClick={() => go('settings')}><Cog size={16}/>Settings</button><button className="bad" onClick={logout}><LogOut size={16}/>Log out</button></div>}</div></div></header>
      {initErr && <div className="alert">Database setup failed: {initErr}. Publish firebase/database.rules.json in Firebase Console, then reload.</div>}
      <div key={page} className={page === 'blueprint' ? '' : 'view'}>{page === 'dashboard' && <Dashboard go={go}/>}{page === 'professionals' && <Professionals focus={focus}/>}{page === 'patients' && <Patients focus={focus}/>}
        {page === 'appointments' && <Appointments focus={focus}/>}{page === 'media' && <Media/>}{page === 'activity' && <Activity/>}{page === 'integrations' && <Integrations/>}{page === 'blueprint' && <BlueprintStudio/>}{page === 'settings' && <Settings/>}</div></main>
    <nav className="mob-bottom-nav" aria-label="Mobile navigation">{MOBILE_TABS.map(t => <button key={t.id} type="button" className={page === t.id ? 'on' : ''} onClick={() => go(t.id)}><t.icon size={20}/><span>{t.label}</span>{t.id === 'professionals' && pend.length > 0 && <em>{pend.length}</em>}</button>)}</nav>
    {curtain && <div className="curtain"><AnimatedLogo mode="assemble" size={220}/><img src="/brand/logos/wordmark-onDark@2x.png" alt="" width={320}/></div>}
    <OfflineIndicator/>
    <StatusConsole/>{out && <div className="byebye"><img src="/logo-stacked.png" alt="Homigo Care" width={220}/><p>Signing out securely</p><div className="loadbar"/></div>}</div>;
}

export default function App() {
  useScale();
  const [user, setUser] = useState<User | null | undefined>(undefined); const [splash, setSplash] = useState(true); const [showBlueprint, setShowBlueprint] = useState(false);
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async u => {
      if (!u) { setUser(null); return; }
      try {
        const token = await u.getIdTokenResult(true);
        const allowed = (u.email || '').toLowerCase() === ADMIN_EMAIL || token.claims.role === 'admin';
        setUser(allowed ? u : null);
      } catch { setUser(null); }
    });
    return unsub;
  }, []);
  useEffect(() => { const t = setTimeout(() => setSplash(false), 1500); return () => clearTimeout(t); }, []);
  if (splash || user === undefined) return <div className="splash"><AnimatedLogo mode="assemble" size={240}/><img src="/logo-horizontal.png" alt="Homigo Care" width={260}/><div className="loadbar"/></div>;
  if (user) return <Shell user={user}/>;
  if (showBlueprint) return <><BlueprintStudio onBack={() => setShowBlueprint(false)}/><OfflineIndicator/></>;
  return <><Login onOpenBlueprint={() => setShowBlueprint(true)}/><OfflineIndicator/></>;
}
