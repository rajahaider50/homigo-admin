import {useEffect, useMemo, useState} from 'react';
import {Activity, CheckCircle2, Database, KeyRound, Mail, MessageCircle, RefreshCw, Server, ShieldCheck, UploadCloud, XCircle} from 'lucide-react';
import {useObject, put, log, Pill, TypedConfirm} from './lib';
import {firebaseReady, CLOUD} from './firebase';

type Service = {name: string; detail: string; ready: boolean; icon: typeof Server};

export function Integrations() {
  const app = useObject('settings/app');
  const [demo, setDemo] = useState(true);
  const [allowEarly, setAllowEarly] = useState(false);
  const [email, setEmail] = useState(true);
  const [whatsapp, setWhatsapp] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reset, setReset] = useState(false);
  const [health, setHealth] = useState<'idle' | 'running' | 'done'>('idle');

  useEffect(() => {
    if (!app) return;
    setDemo(app.demoMode !== false);
    setAllowEarly(app.allowEarlyComplete === true);
    setEmail(app.notifyEmail !== false);
    setWhatsapp(app.notifyWhatsapp === true);
  }, [app]);

  const services: Service[] = useMemo(() => [
    {name: 'Firebase Authentication', detail: firebaseReady ? 'Client configuration found' : 'Add Firebase web values', ready: firebaseReady, icon: ShieldCheck},
    {name: 'Realtime Database', detail: firebaseReady ? 'Client endpoint configured' : 'Not reachable until Firebase is configured', ready: firebaseReady, icon: Database},
    {name: 'Cloudinary', detail: CLOUD.name && CLOUD.preset ? `Cloud ${CLOUD.name} · unsigned prototype upload` : 'Cloud name / preset missing', ready: Boolean(CLOUD.name && CLOUD.preset), icon: UploadCloud},
    {name: 'Vercel server API', detail: 'OTP, signed uploads and admin actions are not present in this checkout', ready: false, icon: Server},
    {name: 'EmailJS', detail: 'Server-only notification adapter not configured', ready: false, icon: Mail},
    {name: 'WhatsApp OTP', detail: 'Demo adapter only · owner snippet required', ready: false, icon: MessageCircle},
  ], [app]);

  async function save() {
    await put('settings/app', {demoMode: demo, allowEarlyComplete: allowEarly, notifyEmail: email, notifyWhatsapp: whatsapp, updatedAt: Date.now()});
    await log('Integration and demo settings updated', 'settings');
    setSaved(true); setTimeout(() => setSaved(false), 2200);
  }

  async function runHealth() {
    setHealth('running');
    await new Promise(resolve => setTimeout(resolve, 500));
    setHealth('done');
    await log('Integration health checklist viewed', 'settings');
  }

  return <div className="page">
    <div className="phead"><div><h1>Integrations & Setup</h1><p className="muted">A9 control room for the pitch environment. Secrets are never displayed here.</p></div><div className="row nm"><button className="btn sm ghost" onClick={runHealth}><RefreshCw size={16}/>Run health check</button><button className="btn sm" onClick={save}><CheckCircle2 size={16}/>Save settings</button></div></div>
    <div className="intro"><span className="iicon"><KeyRound size={20}/></span><div><b>Prototype safety boundary</b><p>Demo Mode uses OTP <strong>123456</strong>. Live WhatsApp, signed Cloudinary documents, EmailJS notifications and bootstrap actions require the server API from the master prompt and are marked NOT VERIFIED until credentials and the owner's adapter are supplied.</p></div></div>
    <div className="two2">
      <div className="card"><div className="chead"><h3>Service connections</h3><span className="pill grey"><i/>Client-side check</span></div><div className="service-list">{services.map(s => <div className="srow" key={s.name}><s.icon size={20}/><div><b>{s.name}</b><small>{s.detail}</small></div><Pill s={s.ready ? 'APPROVED' : 'REJECTED'}/></div>)}</div></div>
      <div className="card"><h3>Pitch controls</h3><div className="grid1">
        <label className="switchrow"><span><b>Demo Mode</b><small>Any phone accepts OTP 123456; do not call WhatsApp.</small></span><input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)}/></label>
        <label className="switchrow"><span><b>Allow early Complete</b><small>Useful for a school pitch; keep off for realistic dates.</small></span><input type="checkbox" checked={allowEarly} onChange={e => setAllowEarly(e.target.checked)}/></label>
        <label className="switchrow"><span><b>Email notifications</b><small>Requires the server-side EmailJS adapter.</small></span><input type="checkbox" checked={email} onChange={e => setEmail(e.target.checked)}/></label>
        <label className="switchrow"><span><b>WhatsApp notifications</b><small>Requires the owner's private server snippet.</small></span><input type="checkbox" checked={whatsapp} onChange={e => setWhatsapp(e.target.checked)}/></label>
        {saved && <div className="alert okbox">Saved to settings/app.</div>}
      </div></div>
    </div>
    <div className="card" style={{marginTop: 16}}><div className="chead"><div><h3>Deploy checklist</h3><p className="muted">Run this after adding environment values in Vercel.</p></div>{health === 'done' && <span className="pill warn"><i/>External checks still need owner accounts</span>}</div><div className="health-grid">
      {[['Environment template', true, '.env.example is present and secrets are ignored'], ['Admin claim', true, 'Login requires role=admin in the Firebase token'], ['Firebase project', firebaseReady, 'Client variables are available in this environment'], ['Server API', false, 'Not included in the current repository checkout'], ['Mobile apps', false, 'Patient and professional Flutter projects are not in this repository']].map(([name, ok, detail]) => <div className="health-item" key={String(name)}>{ok ? <CheckCircle2 size={18}/> : <XCircle size={18}/>}<div><b>{name}</b><small>{detail}</small></div><strong>{ok ? 'READY' : 'NOT VERIFIED'}</strong></div>)}
    </div></div>
    <div className="card danger-card" style={{marginTop: 16}}><div className="chead"><div><h3>Demo data reset</h3><p className="muted">The full idempotent seed/reset endpoint is a server-side TODO. Do not delete live records from this browser.</p></div><button className="btn sm ghost red" onClick={() => setReset(true)}><Activity size={16}/>Review reset</button></div></div>
    {reset && <TypedConfirm title="Server reset required" word="RESET" text="No destructive reset was run. The Vercel Admin SDK endpoint is not present in this repository; this confirmation only records that the owner requested a reset review." onConfirm={async () => { await log('Demo reset requested but not executed: server API missing', 'settings'); }} onClose={() => setReset(false)}/>} 
  </div>;
}
