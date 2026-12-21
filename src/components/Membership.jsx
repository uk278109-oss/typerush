import { useEffect, useState } from 'react';
import { Check, Crown, ShieldCheck, Sparkles, LockKeyhole, CalendarDays } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';

const plans = [
  { id: 'monthly', name: 'Monthly Premium', price: 'Rs. 199', cadence: '/ month', detail: 'Flexible access, billed monthly.', features: ['All premium game worlds', 'Private race rooms when multiplayer launches', 'Full learning course library', 'Advanced progress reports', 'Ad-free experience'] },
  { id: 'yearly', name: 'Yearly Premium', price: 'Rs. 999', cadence: '/ year', detail: 'Best value for regular learners.', featured: true, features: ['Everything in Monthly', 'Yearly membership access', 'Premium tournaments when available', 'Exclusive profile cosmetics'] },
  { id: 'lifetime', name: 'Lifetime Premium', price: 'Rs. 2,499', cadence: 'one-time', detail: 'One payment for permanent premium access.', features: ['Everything in Yearly', 'No recurring subscription', 'Lifetime premium entitlement'] },
];

export default function Membership() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('signin');
  const [resetSent, setResetSent] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => { setSession(next); if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true); });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!session || !supabase) { setStatus(null); return; }
    let alive = true;
    supabase.from('membership_entitlements').select('plan,status,starts_at,ends_at,source').eq('user_id', session.user.id).maybeSingle()
      .then(({ data, error }) => { if (!alive) return; if (error) setMessage(error.message); else setStatus(data); });
    return () => { alive = false; };
  }, [session]);

  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (authMode === 'signup' && !result.data.session) setMessage('Account created. Check your email and confirm it, then sign in to claim the trial.');
      else setMessage('Account connected.');
    } catch (error) { setMessage(error.message || 'Authentication failed.'); }
    finally { setBusy(false); }
  }

  async function sendPasswordReset(event) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setMessage('');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/` });
      if (error) throw error;
      setResetSent(true);
      setMessage('Password reset link sent. Check your inbox and follow the secure link.');
    } catch (error) { setMessage(error.message || 'Could not send the reset link.'); }
    finally { setBusy(false); }
  }

  async function updateRecoveredPassword(event) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setRecoveryMode(false); setPassword(''); setMessage('Password updated. Your account is secure.');
    } catch (error) { setMessage(error.message || 'Password could not be updated.'); }
    finally { setBusy(false); }
  }

  async function startTrial() {
    if (!supabase || !session) return;
    setBusy(true); setMessage('');
    try {
      const { error } = await supabase.rpc('claim_seven_day_trial');
      if (error) throw error;
      const { data, error: readError } = await supabase.from('membership_entitlements').select('plan,status,starts_at,ends_at,source').eq('user_id', session.user.id).single();
      if (readError) throw readError;
      setStatus(data); setMessage('Your 7-day Premium trial is active.');
    } catch (error) { setMessage(error.message || 'Trial could not be started.'); }
    finally { setBusy(false); }
  }

  async function signOut() { await supabase?.auth.signOut(); setStatus(null); setMessage('Signed out.'); }
  const isPremium = status?.status === 'active' && (status.plan === 'lifetime' || !status.ends_at || new Date(status.ends_at) > new Date());

  return <>
    <section className="page-heading"><div><div className="eyebrow">MEMBERSHIP · FREE AND PREMIUM</div><h1>Unlock your <em>next level.</em></h1><p className="muted">Play free, or upgrade for deeper training and exclusive experiences.</p></div><div className="heading-stamp"><Crown size={21}/><span>VIP<br/>PASS</span></div></section>
    <div className="membership-current">
      <div className="membership-current-icon"><ShieldCheck size={22}/></div>
      <div className="membership-current-copy"><b>{isPremium ? `${status.plan.toUpperCase()} PRO` : 'BEGINNER · FREE'}</b><small>{isPremium ? (status.plan === 'trial' ? `Trial ends ${new Date(status.ends_at).toLocaleDateString()}` : status.plan === 'lifetime' ? 'Lifetime access active' : `Access until ${status.ends_at ? new Date(status.ends_at).toLocaleDateString() : 'renewal'}`) : session ? 'Your RISEUP account is connected. Free learning stays available.' : 'Your free games and starter lessons remain available.'}</small></div>
      {session && <><small className="membership-account-email">{session.user.email}</small><button className="secondary-btn" onClick={signOut}>Sign out</button></>}
    </div>

    {recoveryMode && <form className="membership-auth" onSubmit={updateRecoveredPassword}><div><div className="eyebrow">ACCOUNT RECOVERY</div><h2>Choose a new password</h2><p className="muted">Enter a new password of at least 8 characters.</p></div><input type="password" required minLength={8} autoComplete="new-password" placeholder="New password" value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary-btn" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></form>}

    {!supabaseConfigured && <div className="membership-alert"><LockKeyhole size={18}/><div><b>Secure membership backend not connected</b><p>Add your dedicated Supabase project URL and anon key to the environment file, then apply <code>supabase/membership.sql</code>. Trial activation and account sign-in will become available. No fake local Premium unlock is used.</p></div></div>}

    {supabaseConfigured && !session && <form className="membership-auth" onSubmit={authMode === 'reset' ? sendPasswordReset : authenticate}>
      <div><div className="eyebrow">PLAYER ACCOUNT REQUIRED</div><h2>{authMode === 'signin' ? 'Sign in to RISEUP' : authMode === 'signup' ? 'Create your RISEUP account' : 'Reset your password'}</h2><p className="muted">{authMode === 'reset' ? 'We will email you a secure password reset link.' : 'Your account keeps your membership and learning journey connected.'}</p></div>
      <input type="email" required autoComplete="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>
      {authMode !== 'reset' && <input type="password" required minLength={8} autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'} placeholder="Password (at least 8 characters)" value={password} onChange={e=>setPassword(e.target.value)}/>}
      <button className="primary-btn" disabled={busy}>{busy ? 'Please wait…' : authMode === 'signin' ? 'Sign in' : authMode === 'signup' ? 'Create account' : 'Send reset link'}</button>
      <button type="button" className="membership-link" onClick={()=>{setAuthMode(v=>v==='signup'?'signin':'signup');setResetSent(false);setMessage('');}}>{authMode === 'signup' ? 'Already registered? Sign in' : 'New to RISEUP? Create an account'}</button>
      {authMode === 'signin' && <button type="button" className="membership-link" onClick={()=>{setAuthMode('reset');setMessage('');}}>Forgot password?</button>}
      {authMode === 'reset' && <button type="button" className="membership-link" onClick={()=>{setAuthMode('signin');setMessage('');}}>Back to sign in</button>}
    </form>}

    {supabaseConfigured && session && !isPremium && <div className="trial-panel"><div className="trial-symbol"><CalendarDays size={22}/></div><div><div className="eyebrow">7-DAY FREE TRIAL</div><h2>Try Premium for seven days</h2><p className="muted">One trial per verified account. No automatic paid renewal is configured in this build.</p></div><button className="primary-btn" disabled={busy || status?.status === 'trial'} onClick={startTrial}>{busy ? 'Checking…' : status?.status === 'trial' ? 'Trial already claimed' : 'Start free trial'}</button></div>}

    {message && <p className="membership-message" role="status">{message}</p>}

    <div className="membership-grid">
      {plans.map(plan => <article key={plan.id} className={`membership-card ${plan.featured ? 'membership-featured' : ''}`}><div className="membership-card-top"><span className="membership-plan-icon"><Crown size={19}/></span>{plan.featured && <span className="membership-popular">BEST VALUE</span>}</div><h2>{plan.name}</h2><p>{plan.detail}</p><div className="membership-price">{plan.price}<small>{plan.cadence}</small></div><ul>{plan.features.map(feature=><li key={feature}><Check size={15}/>{feature}</li>)}</ul><button className={plan.featured ? 'primary-btn' : 'secondary-btn'} disabled>{isPremium ? 'Premium active' : 'Checkout not connected yet'}</button></article>)}
    </div>
    <div className="membership-footnote"><Sparkles size={16}/><span>All core typing practice and starter learning stay free. Paid checkout is intentionally disabled until a payment provider and server-side payment verification are configured. Lifetime access is a one-time payment.</span></div>
  </>;
}
