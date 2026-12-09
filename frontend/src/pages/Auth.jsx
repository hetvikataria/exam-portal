import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Auth({ mode }) {
  const { user, authenticate } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const signup = mode === 'signup'; const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await authenticate(mode, signup ? f : { email: f.email, password: f.password }); nav('/'); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
        <h1 className="text-xl font-semibold">{signup ? 'Create your account' : 'Log in'}</h1>
        {signup && <input className="input" placeholder="Full name" value={f.name} onChange={set('name')} required minLength={2} />}
        <input className="input" type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
        <input className="input" type="password" placeholder="Password (min 8 characters)" value={f.password} onChange={set('password')} required minLength={signup ? 8 : 1} />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <p className="text-sm text-slate-500">{signup ? 'Have an account?' : 'New here?'} <Link className="text-indigo-600" to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link></p>
      </form>
    </div>
  );
}
