import {useEffect, useMemo, useState} from 'react';
import {AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Circle, Terminal, X} from 'lucide-react';
import {get, ref} from 'firebase/database';
import {doc, getDoc} from 'firebase/firestore';
import {auth, db, firestore, firestoreReady, firebaseReady} from './firebase';
import {ensureDatabase} from './init';

type Level = 'info' | 'success' | 'error';
export type PhaseState = 'IDLE' | 'ACTIVE' | 'PASS' | 'ERROR' | 'NOT VERIFIED';
export type StatusItem = {id: string; level: Level; message: string; detail?: string; at: number};
export type PhaseName = 'Phase 1' | 'Phase 2' | 'Phase 3' | 'Phase 4' | 'Phase 5';
export type PhaseResult = {phase: PhaseName; state: PhaseState; message: string; detail?: string; at: number};

type Listener = () => void;
const items: StatusItem[] = [];
const phases: Record<string, PhaseResult> = {
  'Phase 1': {phase: 'Phase 1', state: 'IDLE', message: 'Not run in this session', at: 0},
  'Phase 2': {phase: 'Phase 2', state: 'NOT VERIFIED', message: 'Waiting for the Phase 1 deploy/test gate', detail: 'Firestore migration and rule tests must not be marked complete until the owner explicitly starts Phase 2.', at: 0},
  'Phase 3': {phase: 'Phase 3', state: 'IDLE', message: 'Not run in this session', at: 0},
  'Phase 4': {phase: 'Phase 4', state: 'IDLE', message: 'Not run in this session', at: 0},
  'Phase 5': {phase: 'Phase 5', state: 'IDLE', message: 'Not run in this session', at: 0},
};
const listeners = new Set<Listener>();
const notify = () => listeners.forEach(fn => fn());
export function reportStatus(level: Level, message: string, detail?: string) {
  items.unshift({id: `${Date.now()}-${Math.random()}`, level, message, detail, at: Date.now()});
  if (items.length > 40) items.length = 40;
  notify();
}
export function clearStatusErrors() { for (let i = items.length - 1; i >= 0; i--) if (items[i].level === 'error') items.splice(i, 1); notify(); }
export function getPhaseResults() { return {...phases}; }
export async function runPhaseCheck(which: PhaseName): Promise<PhaseResult> {
  phases[which] = {...phases[which], state: 'ACTIVE', message: 'Running live checks…', detail: undefined, at: Date.now()}; notify();
  try {
    if (which === 'Phase 1') {
      if (!firebaseReady || !auth.currentUser) throw new Error('Firebase is not configured or the admin session is not authenticated.');
      await ensureDatabase();
      const snapshot = await get(ref(db, 'settings/app'));
      if (!snapshot.exists()) throw new Error('settings/app could not be read after initialization.');
      const result = {phase: which, state: 'PASS' as PhaseState, message: 'Firebase auth, RTDB access and required default settings are healthy.', at: Date.now()};
      phases[which] = result; reportStatus('success', 'Phase 1 check passed', result.message); notify(); return result;
    }
    if (which === 'Phase 3') {
      const token = await auth.currentUser?.getIdToken(); if (!token) throw new Error('The admin session is not authenticated.');
      const response = await fetch('/api/health'); const data = await response.json(); if (!response.ok || !data.ok) throw new Error(data.error || 'Phase 3 API health failed.');
      if (!data.firebaseAdminConfigured) throw new Error('Firebase Admin credentials are not configured on Vercel.');
      const required = ['firestore', 'rtdb', 'auth', 'adminClaim'];
      const failed = required.filter(k => !data.checks?.[k]?.ok);
      if (failed.length) throw new Error(`Phase 3 setup is not complete: ${failed.map(k => data.checks?.[k]?.detail || k).join(' ')}`);
      const result = {phase: which, state: 'PASS' as PhaseState, message: 'Vercel API, Firestore, Realtime Database and the admin claim are all verified.', detail: `${data.collections?.length || 0} collection contracts registered. Run Phase 3 setup from Setup & Integrations if you add a new service.`, at: Date.now()};
      phases[which] = result; reportStatus('success', 'Phase 3 system check passed', result.detail); notify(); return result;
    }
    if (which === 'Phase 4') {
      const token = await auth.currentUser?.getIdToken(); if (!token) throw new Error('The admin session is not authenticated.');
      const response = await fetch('/api/health'); const data = await response.json();
      if (!response.ok || !data.ok || !data.firebaseAdminConfigured) throw new Error(data.error || 'Phase 4 API health failed.');
      const required = ['firestore', 'rtdb', 'auth', 'adminClaim'];
      const failed = required.filter(k => !data.checks?.[k]?.ok);
      if (failed.length) throw new Error(`Core backend is not ready: ${failed.join(', ')}.`);
      const providers = ['whatsapp', 'emailjs', 'cloudinary'];
      const missing = providers.filter(k => !data.checks?.[k]?.ok);
      const gatewayChecks: string[] = [];
      if (data.checks?.whatsapp?.ok) {
        try {
          const gatewayResponse = await fetch('/api/otp/send', {headers: {Authorization: `Bearer ${token}`}});
          const gatewayData = await gatewayResponse.json();
          if (!gatewayResponse.ok) throw new Error(gatewayData.error || 'Gateway status check failed.');
          const gateway = gatewayData.gateway || {};
          const bots: Array<{ready?: boolean}> = Array.isArray(gateway.bots) ? gateway.bots : [];
          const online = bots.filter(b => b.ready).length;
          gatewayChecks.push(`Gateway ${gateway.name || 'WhatsApp OTP'}${gateway.version ? ` v${gateway.version}` : ''}: ${gateway.ready ? 'ready' : 'no ready sender'}, ${online}/${bots.length} bots online.`);
          if (!gateway.ready) missing.push('whatsapp gateway sender');
        } catch (e) {
          gatewayChecks.push(`Gateway check failed: ${(e as Error).message}`);
          missing.push('whatsapp gateway');
        }
      }
      const gatewayDetail = gatewayChecks.length ? ` ${gatewayChecks.join(' ')}` : '';
      const result = missing.length
        ? {phase: which, state: 'NOT VERIFIED' as PhaseState, message: 'Phase 4 APIs are live; real provider runtime tests are pending.', detail: `Not configured: ${missing.join(', ')}. Add the provider credentials in Setup, then run the live OTP, test email and signed upload tests.${gatewayDetail}`, at: Date.now()}
        : {phase: which, state: 'PASS' as PhaseState, message: 'Phase 4 APIs and all provider credentials are configured.', detail: `Run the live WhatsApp OTP, EmailJS test email and Cloudinary signed upload tests in Setup for end-to-end evidence.${gatewayDetail}`, at: Date.now()};
      phases[which] = result;
      result.state === 'PASS' ? reportStatus('success', 'Phase 4 provider configuration passed', result.detail) : reportStatus('info', 'Phase 4 provider verification pending', result.detail);
      notify(); return result;
    }
    if (which === 'Phase 5') {
      const token = await auth.currentUser?.getIdToken(); if (!token) throw new Error('The admin session is not authenticated.');
      const response = await fetch('/api/admin/secrets', {headers: {Authorization: `Bearer ${token}`}});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The admin credential API is not reachable.');
      const s = data.settings || {};
      if (!s.whatsapp || !s.emailjs || !s.cloudinary || !s.otp) throw new Error('The integration settings contract is incomplete.');
      const saved = Object.entries(data.secrets || {}).filter(([, v]: any) => v?.configured).map(([k]) => k);
      const result = {phase: which, state: 'PASS' as PhaseState, message: 'Admin credential storage, integration settings and OTP policy are reachable.', detail: `${saved.length ? `Saved secrets: ${saved.join(', ')}.` : 'No provider secrets saved yet.'} Secrets are encrypted server-side and never returned to the browser.`, at: Date.now()};
      phases[which] = result; reportStatus('success', 'Phase 5 admin API check passed', result.detail); notify(); return result;
    }
    if (!firestoreReady || !auth.currentUser) throw new Error('Firestore client is not configured or the admin session is not authenticated.');
    await getDoc(doc(firestore, 'settings/app'));
    const result = {phase: which, state: 'PASS' as PhaseState, message: 'Firestore client is configured and the signed-in admin can read settings/app.', detail: 'Collection contracts and composite indexes are provisioned by Phase 3 setup. Admin screens read and write Firestore; RTDB keeps only the settings and live-activity mirrors.', at: Date.now()};
    phases[which] = result; reportStatus('success', 'Phase 2 Firestore connectivity passed', result.message); notify(); return result;
  } catch (e) {
    const result = {phase: which, state: 'ERROR' as PhaseState, message: (e as Error).message || 'Health check failed.', at: Date.now()};
    phases[which] = result; reportStatus('error', `${which} check failed`, result.message); notify(); return result;
  }
}
export function StatusConsole() {
  const [, refresh] = useState(0); const [open, setOpen] = useState(false); const [expanded, setExpanded] = useState(false);
  useEffect(() => { const fn = () => refresh(x => x + 1); listeners.add(fn); return () => { listeners.delete(fn); }; }, []);
  useEffect(() => {
    const onError = (e: ErrorEvent) => reportStatus('error', e.message || 'Unhandled browser error', `${e.filename || 'runtime'}:${e.lineno || 0}`);
    const onReject = (e: PromiseRejectionEvent) => reportStatus('error', 'Unhandled async error', e.reason instanceof Error ? e.reason.message : String(e.reason));
    window.addEventListener('error', onError); window.addEventListener('unhandledrejection', onReject);
    return () => { window.removeEventListener('error', onError); window.removeEventListener('unhandledrejection', onReject); };
  }, []);
  const errors = items.filter(x => x.level === 'error');
  const latest = items[0];
  const tone = errors.length ? 'error' : 'clean';
  const phaseList = useMemo(() => Object.values(phases), [items.length]);
  return <div className={`status-console ${open ? 'is-open' : ''} ${tone}`}>
    <button className="status-toggle" onClick={() => setOpen(v => !v)} title={open ? 'Hide system console' : 'Show system console'}><span className="status-light"/><Terminal size={15}/><b>{errors.length ? `${errors.length} error${errors.length === 1 ? '' : 's'}` : 'System healthy'}</b>{open ? <ChevronDown size={15}/> : <ChevronUp size={15}/>}</button>
    {open && <section className="status-panel" aria-label="Homigo Care system console"><header><div><small>LIVE SYSTEM CONSOLE</small><h3>{errors.length ? 'Attention required' : 'All monitored systems are clear'}</h3></div><button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close"><X size={16}/></button></header>
      <div className="status-phases">{phaseList.map(p => <div className="status-phase" key={p.phase}><span><Circle size={12} className={`phase-${p.state.toLowerCase().replace(' ', '-')}`}/>{p.phase}</span><b>{p.state}</b><small>{p.message}</small></div>)}</div>
      <button className="status-expand" onClick={() => setExpanded(v => !v)}>{expanded ? 'Hide event details' : `View event details${errors.length ? ` (${errors.length} errors)` : ''}`}{expanded ? <ChevronDown size={14}/> : <ChevronUp size={14}/>}</button>
      {expanded && <div className="status-events">{items.length === 0 ? <p className="muted">No runtime events recorded.</p> : items.slice(0, 12).map(x => <div className={`status-event ${x.level}`} key={x.id}>{x.level === 'error' ? <AlertTriangle size={14}/> : <CheckCircle2 size={14}/>}<div><b>{x.message}</b>{x.detail && <small>{x.detail}</small>}</div><time>{new Date(x.at).toLocaleTimeString()}</time></div>)}</div>}
      {latest && <footer>Last event: {latest.message}</footer>}
    </section>}
  </div>;
}
