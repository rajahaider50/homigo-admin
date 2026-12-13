import {useEffect, useMemo, useState} from 'react';
import {Activity, CheckCircle2, Database, KeyRound, Layers, Mail, MessageCircle, Play, RefreshCw, Server, ShieldCheck, UploadCloud, XCircle} from 'lucide-react';
import {auth, CLOUD, firebaseReady, firestoreReady} from './firebase';
import {apiFetch, log, Pill} from './lib';

type Check = {ok: boolean; detail: string};
type HealthResult = {ok: boolean; ready: boolean; integrationsReady?: boolean; firebaseAdminConfigured: boolean; checks?: Record<string, Check>; collections?: string[]; latencyMs?: number};
type Step = {id: string; label: string; status: 'PASS' | 'SKIPPED' | 'ERROR'; detail: string; count?: number};
type ProvisionResult = {
  ok: boolean; runId: string; startedAt: string; finishedAt: string;
  admin: {uid: string; email: string; created: boolean; claimSet: boolean};
  demo: {firestoreDeleted: number; rtdbDeleted: number; settingsFieldsRemoved: string[]};
  stats?: Record<string, unknown>;
  steps: Step[];
};
type Service = {name: string; detail: string; ready: boolean; optional?: boolean; icon: typeof Server};

type SecretInfo = {configured: boolean; source: 'admin' | 'env' | 'missing'; hint: string; updatedAt: number | null};
type AdminConfig = {
  ok: boolean;
  settings: {
    whatsapp: {enabled: boolean; baseUrl: string; senderNumber: string; sendPath: string; verifyPath: string; authHeader: string; messagePath: string};
    emailjs: {enabled: boolean; serviceId: string; templateId: string; publicKey: string; dailyCap: number};
    cloudinary: {enabled: boolean; cloudName: string; uploadPreset: string};
    otp: {lifetimeSeconds: number; resendCooldownSeconds: number; maxPerHour: number; maxPerIpHour: number; maxAttempts: number; lockMinutes: number};
  };
  secrets: Record<string, SecretInfo>;
  ready: {whatsapp: boolean; emailjs: boolean; cloudinarySigned: boolean; cloudinaryUnsigned: boolean};
  updatedAt: number | null;
  updatedBy: string;
};
type FormState = AdminConfig['settings'];

const SECRET_LABELS: Record<string, {label: string; placeholder: string; help: string}> = {
  whatsappApiKey: {label: 'WhatsApp gateway API key', placeholder: 'x-api-key value from the gateway owner', help: 'Sent as the x-api-key header. Never returned to the browser after saving.'},
  emailjsPrivateKey: {label: 'EmailJS private key', placeholder: 'EmailJS private key', help: 'Required when EmailJS non-browser API access is enabled.'},
  cloudinaryApiKey: {label: 'Cloudinary API key', placeholder: 'Cloudinary API key', help: 'Enables signed direct uploads from the admin panel and apps.'},
  cloudinaryApiSecret: {label: 'Cloudinary API secret', placeholder: 'Cloudinary API secret', help: 'Used only on the server to sign uploads and private document URLs.'},
};

const blankForm = (): FormState => ({
  whatsapp: {enabled: true, baseUrl: 'https://whatsapp-otp.bot-keep.xyz', senderNumber: '', sendPath: '/api/v1/send-otp', verifyPath: '/api/v1/verify-otp', authHeader: 'x-api-key', messagePath: ''},
  emailjs: {enabled: true, serviceId: '', templateId: '', publicKey: '', dailyCap: 50},
  cloudinary: {enabled: true, cloudName: CLOUD.name || '', uploadPreset: CLOUD.preset || ''},
  otp: {lifetimeSeconds: 300, resendCooldownSeconds: 30, maxPerHour: 5, maxPerIpHour: 15, maxAttempts: 5, lockMinutes: 15},
});

export function Integrations() {
  const [health, setHealth] = useState<{state: 'idle' | 'running' | 'pass' | 'error'; data?: HealthResult; message?: string}>({state: 'idle'});
  const [provision, setProvision] = useState<{state: 'idle' | 'running' | 'done' | 'error'; data?: ProvisionResult; message?: string}>({state: 'idle'});
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [form, setForm] = useState<FormState>(blankForm());
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [cfgState, setCfgState] = useState<{loading: boolean; saving: boolean; message: string; error: boolean}>({loading: false, saving: false, message: '', error: false});

  const [otpTest, setOtpTest] = useState({phone: '', otp: '', sent: '', verifying: false, result: ''});
  const [emailTest, setEmailTest] = useState({to: '', subject: 'Homigo Care test email', message: 'This is a real test email from the Homigo Care admin panel.', busy: false, result: ''});
  const [cloudTest, setCloudTest] = useState<{busy: boolean; result: string}>({busy: false, result: ''});
  const [gatewayTest, setGatewayTest] = useState<{busy: boolean; result: string; data?: {ready: boolean; name: string; version: string; bots: Array<{id: string; label: string; ready: boolean; status: string}>}}>({busy: false, result: ''});

  const services: Service[] = useMemo(() => {
    const c = health.data?.checks || {};
    return [
      {name: 'Firebase Authentication', detail: c.auth?.detail || (firebaseReady ? 'Client configuration found; run health to verify Admin access.' : 'Add Firebase web values'), ready: c.auth?.ok ?? firebaseReady, icon: ShieldCheck},
      {name: 'Firestore', detail: c.firestore?.detail || (firestoreReady ? 'Client configured; primary admin data store.' : 'Project configuration missing'), ready: c.firestore?.ok ?? false, icon: Database},
      {name: 'Realtime Database', detail: c.rtdb?.detail || (firebaseReady ? 'Live activity mirror only.' : 'Not configured'), ready: c.rtdb?.ok ?? false, icon: Database},
      {name: 'Admin claim role=admin', detail: c.adminClaim?.detail || 'Verified by Phase 3 setup.', ready: c.adminClaim?.ok ?? false, icon: KeyRound},
      {name: 'Cloudinary', detail: c.cloudinary?.detail || (CLOUD.name ? `Cloud ${CLOUD.name}` : 'Cloud name missing'), ready: c.cloudinary?.ok ?? Boolean(CLOUD.name), icon: UploadCloud},
      {name: 'Vercel server API', detail: health.data ? `Healthy · ${health.data.latencyMs ?? 0} ms` : 'Health, provisioning and protected endpoints are deployed', ready: health.state === 'pass', icon: Server},
      {name: 'EmailJS', detail: c.emailjs?.detail || 'Add service, template, public key and private key below.', ready: c.emailjs?.ok ?? false, icon: Mail},
      {name: 'WhatsApp OTP', detail: c.whatsapp?.detail || 'Add the gateway API key below to send real OTPs.', ready: c.whatsapp?.ok ?? false, icon: MessageCircle},
    ];
  }, [health]);

  async function runHealth() {
    setHealth({state: 'running'});
    try {
      const data = await apiFetch('/api/health') as HealthResult;
      const pass = Boolean(data.ok && data.firebaseAdminConfigured);
      setHealth({state: pass ? 'pass' : 'error', data, message: pass ? `API healthy · ${data.ready ? 'core ready' : 'setup pending'} · ${data.integrationsReady ? 'all providers configured' : 'provider keys pending'}` : 'Firebase Admin is not configured.'});
      await log('API health checked', 'settings');
    } catch (e) {
      setHealth({state: 'error', message: (e as Error).message});
    }
  }

  async function loadConfig() {
    setCfgState(s => ({...s, loading: true, message: '', error: false}));
    try {
      const data = await apiFetch('/api/admin/secrets') as AdminConfig;
      setConfig(data);
      setForm(data.settings || blankForm());
      setCfgState(s => ({...s, loading: false}));
    } catch (e) {
      setCfgState(s => ({...s, loading: false, message: (e as Error).message, error: true}));
    }
  }

  useEffect(() => { void loadConfig(); void runHealth(); }, []);

  async function runProvision() {
    setProvision({state: 'running'});
    try {
      const data = await apiFetch('/api/provision', 'POST') as ProvisionResult;
      setProvision({state: 'done', data, message: data.ok ? 'Phase 3 setup completed.' : 'Setup finished with errors. Review the steps below.'});
      await log('System initialization executed', 'settings');
      await runHealth();
    } catch (e) {
      setProvision({state: 'error', message: (e as Error).message});
    }
  }

  function setSection<K extends keyof FormState>(section: K, patch: Partial<FormState[K]>) {
    setForm(f => ({...f, [section]: {...f[section], ...patch}}));
  }

  async function saveConfig() {
    setCfgState(s => ({...s, saving: true, message: '', error: false}));
    try {
      const payload = {
        settings: {
          whatsapp: {...form.whatsapp, enabled: Boolean(form.whatsapp.enabled)},
          emailjs: {...form.emailjs, enabled: Boolean(form.emailjs.enabled), dailyCap: Number(form.emailjs.dailyCap) || 50},
          cloudinary: {...form.cloudinary, enabled: Boolean(form.cloudinary.enabled)},
          otp: Object.fromEntries(Object.entries(form.otp).map(([k, v]) => [k, Number(v) || 0])),
        },
        secrets: Object.fromEntries(Object.entries(secrets).filter(([, v]) => String(v || '').trim())),
      };
      const data = await apiFetch('/api/admin/secrets', 'POST', payload) as AdminConfig & {savedSecrets: string[]; removedSecrets: string[]};
      setConfig(data);
      setForm(data.settings || form);
      setSecrets({});
      const saved = (data.savedSecrets || []).length;
      setCfgState(s => ({...s, saving: false, message: saved ? `Saved. ${saved} secret(s) encrypted server-side.` : 'Settings saved.', error: false}));
      await log('Integration settings updated', 'settings');
      await runHealth();
    } catch (e) {
      setCfgState(s => ({...s, saving: false, message: (e as Error).message, error: true}));
    }
  }

  async function removeSecret(key: string) {
    if (!confirm(`Remove the saved ${SECRET_LABELS[key]?.label || key}? Live provider calls will stop until it is added again.`)) return;
    setCfgState(s => ({...s, saving: true, message: '', error: false}));
    try {
      const data = await apiFetch('/api/admin/secrets', 'POST', {removeSecrets: [key]}) as AdminConfig;
      setConfig(data);
      setCfgState(s => ({...s, saving: false, message: 'Saved secret removed.', error: false}));
      await log(`Removed integration secret ${key}`, 'settings');
      await runHealth();
    } catch (e) {
      setCfgState(s => ({...s, saving: false, message: (e as Error).message, error: true}));
    }
  }

  async function sendOtpTest() {
    setOtpTest(t => ({...t, sent: '', result: '', verifying: false}));
    try {
      const data = await apiFetch('/api/otp/send', 'POST', {phone: otpTest.phone, test: true, role: 'test'}) as {maskedPhone: string; message: string; expiresIn: number};
      setOtpTest(t => ({...t, sent: `Sent to ${data.maskedPhone}. ${data.message} It expires in ${data.expiresIn} seconds.`}));
      await log(`Admin test OTP requested for ${data.maskedPhone}`, 'otp');
    } catch (e) {
      setOtpTest(t => ({...t, sent: `Send failed: ${(e as Error).message}`}));
    }
  }

  async function verifyOtpTest() {
    setOtpTest(t => ({...t, verifying: true, result: ''}));
    try {
      const data = await apiFetch('/api/otp/verify', 'POST', {phone: otpTest.phone, otp: otpTest.otp, test: true, role: 'test'}) as {maskedPhone: string; message: string};
      setOtpTest(t => ({...t, verifying: false, result: `Verified ${data.maskedPhone}. ${data.message}`}));
      await log(`Admin test OTP verified for ${data.maskedPhone}`, 'otp');
    } catch (e) {
      setOtpTest(t => ({...t, verifying: false, result: `Verification failed: ${(e as Error).message}`}));
    }
  }

  async function sendTestEmail() {
    setEmailTest(t => ({...t, busy: true, result: ''}));
    try {
      const data = await apiFetch('/api/notify', 'POST', {event: 'test', to: emailTest.to || auth.currentUser?.email || '', subject: emailTest.subject, message: emailTest.message}) as {sentTo: string; message: string};
      setEmailTest(t => ({...t, busy: false, result: `${data.message} Sent to ${data.sentTo}.`}));
      await log(`EmailJS test sent to ${data.sentTo}`, 'settings');
    } catch (e) {
      setEmailTest(t => ({...t, busy: false, result: `Email test failed: ${(e as Error).message}`}));
    }
  }

  async function testCloudinary() {
    setCloudTest({busy: true, result: ''});
    try {
      const data = await apiFetch('/api/upload/sign', 'POST', {purpose: 'admin', contentType: 'image/jpeg', size: 1024}) as {signed: boolean; cloudName: string; folder: string; publicId: string; warning?: string};
      setCloudTest({busy: false, result: data.signed ? `Signed upload parameters issued for cloud ${data.cloudName} · folder ${data.folder} · public ID ${data.publicId}.` : `Unsigned preset path in use. ${data.warning || ''}`});
      await log('Cloudinary upload signature tested', 'settings');
    } catch (e) {
      setCloudTest({busy: false, result: `Signature test failed: ${(e as Error).message}`});
    }
  }

  async function checkGateway() {
    setGatewayTest(t => ({...t, busy: true, result: ''}));
    try {
      const data = await apiFetch('/api/otp/send', 'GET') as {gateway: {ready: boolean; name: string; version: string; bots: Array<{id: string; label: string; ready: boolean; status: string}>}};
      const g = data.gateway;
      const online = g.bots.filter(b => b.ready).length;
      setGatewayTest({busy: false, data: g, result: `${g.name}${g.version ? ` v${g.version}` : ''} reached · ${g.ready ? 'accepting OTP requests' : 'no bot is ready'}. ${online}/${g.bots.length} bot(s) online.`});
      await log(`WhatsApp gateway checked: ${g.ready ? 'ready' : 'not ready'}, ${online}/${g.bots.length} bots online`, 'otp');
    } catch (e) {
      setGatewayTest({busy: false, data: undefined, result: `Gateway check failed: ${(e as Error).message}`});
    }
  }

  const isRunning = provision.state === 'running';
  const result = provision.data;
  const secretRow = (key: string) => {
    const info = config?.secrets?.[key];
    const meta = SECRET_LABELS[key];
    return <div className="srow" key={key}>
      <KeyRound size={18}/>
      <div><b>{meta.label}</b><small>{info?.configured ? `Saved ${info.hint} · source: ${info.source}` : 'Not configured.'} {meta.help}</small></div>
      <div className="row nm">
        {info?.configured && <button className="btn sm ghost red" disabled={cfgState.saving} onClick={() => removeSecret(key)}>Remove</button>}
        <input type="password" autoComplete="new-password" placeholder={info?.configured ? 'Replace saved key (leave blank to keep)' : meta.placeholder} value={secrets[key] || ''} onChange={e => setSecrets(s => ({...s, [key]: e.target.value}))}/>
      </div>
    </div>;
  };

  return <div className="page">
    <div className="phead"><div><h1>Setup &amp; Integrations</h1><p className="muted">Manage live provider credentials, run real OTP/email/signature tests and initialize the production system.</p></div><div className="row nm">
      <button className="btn sm ghost" onClick={runHealth} disabled={health.state === 'running'}><RefreshCw size={16}/>{health.state === 'running' ? 'Checking…' : 'Run API health'}</button>
      <button className="btn sm ghost" onClick={loadConfig} disabled={cfgState.loading}><RefreshCw size={16}/>{cfgState.loading ? 'Loading…' : 'Reload config'}</button>
      <button className="btn sm" onClick={runProvision} disabled={isRunning}>{isRunning ? <span className="spin"/> : <Play size={16}/>}Run Phase 3 setup</button>
    </div></div>

    <div className="intro"><span className="iicon"><KeyRound size={20}/></span><div><b>Production boundary</b><p>Provider credentials are encrypted with AES-256-GCM into server-only Firestore documents. The browser only ever receives a masked hint. Live OTP, email and upload calls run through protected Vercel APIs; no key is bundled into the app.</p>
      {health.message && <small className={health.state === 'error' ? 'badtext' : 'oktext'}>{health.message}</small>}</div></div>

    {cfgState.message && <div className={cfgState.error ? 'alert' : 'alert okbox'} style={{marginTop: 12}}>{cfgState.message}</div>}

    <div className="card" style={{marginTop: 16}}>
      <div className="chead"><div><h3>Provider credentials</h3><p className="muted">Save once, then use the live tests below. Empty secret fields keep the currently saved value.</p></div><span className={`pill ${config?.ready.whatsapp && config?.ready.emailjs && config?.ready.cloudinarySigned ? 'ok' : 'warn'}`}><i/>{config ? `${[config.ready.whatsapp, config.ready.emailjs, config.ready.cloudinarySigned].filter(Boolean).length}/3 ready` : 'Loading'}</span></div>

      <h4>WhatsApp OTP gateway</h4>
      <div className="grid2">
        <label>Base URL<input value={form.whatsapp.baseUrl} onChange={e => setSection('whatsapp', {baseUrl: e.target.value})} placeholder="https://whatsapp-otp.bot-keep.xyz"/></label>
        <label>Auth header<input value={form.whatsapp.authHeader} onChange={e => setSection('whatsapp', {authHeader: e.target.value})} placeholder="x-api-key"/></label>
        <label>Send path<input value={form.whatsapp.sendPath} onChange={e => setSection('whatsapp', {sendPath: e.target.value})} placeholder="/api/v1/send-otp"/></label>
        <label>Verify path<input value={form.whatsapp.verifyPath} onChange={e => setSection('whatsapp', {verifyPath: e.target.value})} placeholder="/api/v1/verify-otp"/></label>
        <label>Sender number (optional)<input value={form.whatsapp.senderNumber} onChange={e => setSection('whatsapp', {senderNumber: e.target.value})} placeholder="+92..."/></label>
        <label>Message path (optional)<input value={form.whatsapp.messagePath} onChange={e => setSection('whatsapp', {messagePath: e.target.value})} placeholder="/api/v1/send-message"/></label>
      </div>
      <div className="service-list" style={{marginTop: 8}}>{secretRow('whatsappApiKey')}</div>
      <div className="row l" style={{marginTop: 8, flexWrap: 'wrap'}}>
        <button className="btn sm ghost" type="button" onClick={checkGateway} disabled={gatewayTest.busy}>{gatewayTest.busy ? <span className="spin"/> : <RefreshCw size={14}/>}Check gateway status</button>
        <a className="btn sm ghost" href={`${form.whatsapp.baseUrl.replace(/\/+$/, '')}/admin.html`} target="_blank" rel="noreferrer"><Server size={14}/>Open gateway admin panel</a>
        <small className="muted">In the gateway panel: API Keys → Generate Key, then paste it above and save. The gateway needs at least one linked WhatsApp bot.</small>
      </div>
      {gatewayTest.result && <div className={/failed/i.test(gatewayTest.result) ? 'alert' : 'alert okbox'} style={{marginTop: 8}}>{gatewayTest.result}</div>}
      {gatewayTest.data?.bots?.length ? <div className="service-list" style={{marginTop: 8}}>{gatewayTest.data.bots.map(b => <div className="srow" key={b.id}><MessageCircle size={18}/><div><b>{b.label || b.id}</b><small>{b.status || (b.ready ? 'online' : 'offline')}</small></div><Pill s={b.ready ? 'APPROVED' : 'REJECTED'}/></div>)}</div> : null}

      <h4 style={{marginTop: 20}}>EmailJS notifications</h4>
      <div className="grid2">
        <label>Service ID<input value={form.emailjs.serviceId} onChange={e => setSection('emailjs', {serviceId: e.target.value})}/></label>
        <label>Template ID<input value={form.emailjs.templateId} onChange={e => setSection('emailjs', {templateId: e.target.value})}/></label>
        <label>Public key<input value={form.emailjs.publicKey} onChange={e => setSection('emailjs', {publicKey: e.target.value})}/></label>
        <label>Daily email cap<input type="number" min={1} max={1000} value={form.emailjs.dailyCap} onChange={e => setSection('emailjs', {dailyCap: Number(e.target.value)})}/></label>
      </div>
      <div className="service-list" style={{marginTop: 8}}>{secretRow('emailjsPrivateKey')}</div>

      <h4 style={{marginTop: 20}}>Cloudinary uploads and private documents</h4>
      <div className="grid2">
        <label>Cloud name<input value={form.cloudinary.cloudName} onChange={e => setSection('cloudinary', {cloudName: e.target.value})}/></label>
        <label>Unsigned upload preset (fallback)<input value={form.cloudinary.uploadPreset} onChange={e => setSection('cloudinary', {uploadPreset: e.target.value})}/></label>
      </div>
      <div className="service-list" style={{marginTop: 8}}>{secretRow('cloudinaryApiKey')}{secretRow('cloudinaryApiSecret')}</div>

      <h4 style={{marginTop: 20}}>OTP policy</h4>
      <div className="grid2">
        <label>OTP lifetime (seconds)<input type="number" min={60} max={1800} value={form.otp.lifetimeSeconds} onChange={e => setSection('otp', {lifetimeSeconds: Number(e.target.value)})}/></label>
        <label>Resend cooldown (seconds)<input type="number" min={10} max={600} value={form.otp.resendCooldownSeconds} onChange={e => setSection('otp', {resendCooldownSeconds: Number(e.target.value)})}/></label>
        <label>Max per number per hour<input type="number" min={1} max={50} value={form.otp.maxPerHour} onChange={e => setSection('otp', {maxPerHour: Number(e.target.value)})}/></label>
        <label>Max per IP per hour<input type="number" min={1} max={100} value={form.otp.maxPerIpHour} onChange={e => setSection('otp', {maxPerIpHour: Number(e.target.value)})}/></label>
        <label>Wrong attempts before lock<input type="number" min={1} max={10} value={form.otp.maxAttempts} onChange={e => setSection('otp', {maxAttempts: Number(e.target.value)})}/></label>
        <label>Lock duration (minutes)<input type="number" min={1} max={120} value={form.otp.lockMinutes} onChange={e => setSection('otp', {lockMinutes: Number(e.target.value)})}/></label>
      </div>

      <div className="row l" style={{marginTop: 16}}><button className="btn" onClick={saveConfig} disabled={cfgState.saving}>{cfgState.saving ? <span className="spin"/> : 'Save integration settings'}</button>
        {config?.updatedBy && <small className="muted">Last saved by {config.updatedBy}{config.updatedAt ? ` · ${new Date(config.updatedAt).toLocaleString()}` : ''}</small>}</div>
    </div>

    <div className="two2" style={{marginTop: 16}}>
      <div className="card"><div className="chead"><h3>Real OTP test</h3><span className={`pill ${config?.ready.whatsapp ? 'ok' : 'warn'}`}><i/>{config?.ready.whatsapp ? 'Configured' : 'Key missing'}</span></div>
        <p className="muted">Sends a real WhatsApp OTP from your gateway to any number. Admin test mode never creates a Firebase user.</p>
        <div className="grid1">
          <label>Phone number<input type="tel" value={otpTest.phone} onChange={e => setOtpTest(t => ({...t, phone: e.target.value}))} placeholder="03XX-XXXXXXX"/></label>
          <div className="row l"><button className="btn sm" onClick={sendOtpTest}>Send OTP</button>{otpTest.sent && <small className="muted">{otpTest.sent}</small>}</div>
          <label>OTP from WhatsApp<input inputMode="numeric" maxLength={6} value={otpTest.otp} onChange={e => setOtpTest(t => ({...t, otp: e.target.value.replace(/\D/g, '').slice(0, 6)}))} placeholder="123456"/></label>
          <button className="btn sm ghost" onClick={verifyOtpTest} disabled={otpTest.verifying || otpTest.otp.length !== 6}>{otpTest.verifying ? <span className="spin"/> : 'Verify OTP'}</button>
          {otpTest.result && <div className={/failed/i.test(otpTest.result) ? 'alert' : 'alert okbox'}>{otpTest.result}</div>}
        </div>
      </div>

      <div className="card"><div className="chead"><h3>Test email</h3><span className={`pill ${config?.ready.emailjs ? 'ok' : 'warn'}`}><i/>{config?.ready.emailjs ? 'Configured' : 'Credentials missing'}</span></div>
        <div className="grid1">
          <label>To<input type="email" value={emailTest.to || auth.currentUser?.email || ''} onChange={e => setEmailTest(t => ({...t, to: e.target.value}))}/></label>
          <label>Subject<input value={emailTest.subject} onChange={e => setEmailTest(t => ({...t, subject: e.target.value}))}/></label>
          <label>Message<textarea rows={3} value={emailTest.message} onChange={e => setEmailTest(t => ({...t, message: e.target.value}))}/></label>
          <button className="btn sm" onClick={sendTestEmail} disabled={emailTest.busy}>{emailTest.busy ? <span className="spin"/> : 'Send test email'}</button>
          {emailTest.result && <div className={/failed/i.test(emailTest.result) ? 'alert' : 'alert okbox'}>{emailTest.result}</div>}
        </div>
      </div>
    </div>

    <div className="card" style={{marginTop: 16}}><div className="chead"><h3>Cloudinary signing test</h3><span className={`pill ${config?.ready.cloudinarySigned ? 'ok' : config?.ready.cloudinaryUnsigned ? 'warn' : 'bad'}`}><i/>{config?.ready.cloudinarySigned ? 'Signed' : config?.ready.cloudinaryUnsigned ? 'Unsigned preset' : 'Not configured'}</span></div>
      <p className="muted">Issues real signed upload parameters without uploading a file. Private documents use authenticated delivery and signed server URLs.</p>
      <button className="btn sm" onClick={testCloudinary} disabled={cloudTest.busy}>{cloudTest.busy ? <span className="spin"/> : 'Test upload signature'}</button>
      {cloudTest.result && <div className={/failed/i.test(cloudTest.result) ? 'alert' : 'alert okbox'} style={{marginTop: 8}}>{cloudTest.result}</div>}
    </div>

    <div className="two2" style={{marginTop: 16}}>
      <div className="card"><div className="chead"><h3>Service connections</h3><span className="pill grey"><i/>Live check</span></div><div className="service-list">{services.map(s => <div className="srow" key={s.name}><s.icon size={20}/><div><b>{s.name}</b><small>{s.detail}</small></div><Pill s={s.ready ? 'APPROVED' : 'REJECTED'}/></div>)}</div></div>
      <div className="card"><h3>Operations</h3><div className="health-grid">
        <div className="health-item"><Activity size={18}/><div><b>API health</b><small>Checks Auth Admin, Firestore, RTDB, the admin claim and configured providers.</small></div><strong>{health.state === 'pass' ? 'PASS' : health.state === 'error' ? 'ERROR' : health.state === 'running' ? 'RUNNING' : 'NOT RUN'}</strong></div>
        <div className="health-item"><Layers size={18}/><div><b>Credential storage</b><small>Encrypted secrets are read and written only through the protected admin API.</small></div><strong>{config ? 'READY' : 'NOT LOADED'}</strong></div>
        <div className="health-item"><XCircle size={18}/><div><b>Destructive reset</b><small>Production reset is disabled; only explicitly flagged demo records are cleaned.</small></div><strong>LOCKED</strong></div>
      </div></div>
    </div>

    <div className="card" style={{marginTop: 16}}>
      <div className="chead"><div><h3>Phase 3 · Initialize system</h3><p className="muted">One protected operation creates the Auth claim, collection contracts, settings, config and counters. It never seeds fake records.</p></div><span className="pill teal"><i/>Safe to run twice</span></div>
      <div className="setup-grid">
        <div><CheckCircle2 size={18}/><b>Auth</b><small>Finds or creates the admin account and sets the role=admin custom claim.</small></div>
        <div><Layers size={18}/><b>Collections</b><small>Writes the schema contract for every Firestore collection.</small></div>
        <div><Database size={18}/><b>Configuration</b><small>Creates settings, integrations, cities, specialties and live counters.</small></div>
        <div><Server size={18}/><b>RTDB mirror</b><small>Writes settings, config, meta/setup and the first live activity event.</small></div>
        <div><ShieldCheck size={18}/><b>Cleanup</b><small>Deletes only records explicitly flagged as demo.</small></div>
        <div><Activity size={18}/><b>Audit</b><small>Records the run in auditLogs and recomputes counters.</small></div>
      </div>
      <div className="row l" style={{marginTop: 16}}>
        <button className="btn" onClick={runProvision} disabled={isRunning}>{isRunning ? <span className="spin"/> : <Play size={16}/>}Run Phase 3 setup now</button>
        {result && <span className={`pill ${result.ok ? 'ok' : 'bad'}`}><i/>{result.ok ? 'PASS' : 'CHECK ERRORS'}</span>}
      </div>
      {provision.message && <div className={provision.state === 'error' || (result && !result.ok) ? 'alert' : 'alert okbox'} style={{marginTop: 12}}>{provision.message}</div>}
      {result && <div className="setup-steps">{result.steps.map(s => <div className="setup-step" key={s.id}>
        <span className={`phase-dot ${s.status === 'PASS' ? 'pass' : s.status === 'ERROR' ? 'error' : 'idle'}`}/>
        <div><b>{s.label}</b><small>{s.detail}</small></div>
        <span className={`pill ${s.status === 'PASS' ? 'ok' : s.status === 'ERROR' ? 'bad' : 'grey'}`}><i/>{s.status}</span>
      </div>)}</div>}
      {result && <div className="setup-summary">
        <span><b>{result.admin.claimSet || result.admin.created ? 'Yes' : 'Already set'}</b><small>Admin claim</small></span>
        <span><b>{result.steps.find(s => s.id === 'firestore-collections')?.count ?? 0}</b><small>Collections prepared</small></span>
        <span><b>{result.demo.firestoreDeleted + result.demo.rtdbDeleted}</b><small>Flagged demo records removed</small></span>
        <span><b>{result.runId}</b><small>Run ID</small></span>
      </div>}
    </div>
  </div>;
}
