import { useEffect, useRef, useState } from 'react';
import api from '../api';
import { useAuth } from '../auth.jsx';

export default function Materials() {
  const { user } = useAuth(); const admin = user.role === 'admin'; const file = useRef();
  const [list, setList] = useState([]); const [title, setTitle] = useState(''); const [err, setErr] = useState('');
  const load = () => api.get('/materials').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);
  const upload = async (e) => {
    e.preventDefault(); setErr(''); const fd = new FormData(); fd.append('title', title); fd.append('file', file.current.files[0]);
    try { await api.post('/materials', fd); setTitle(''); file.current.value = ''; load(); } catch (x) { setErr(x.message); }
  };
  const open = async (id) => { // fetched with the auth header, then shown as a blob so the file URL is never public
    const { data } = await api.get(`/materials/${id}/file`, { responseType: 'blob' });
    window.open(URL.createObjectURL(data), '_blank'); load();
  };
  const del = async (id) => { if (confirm('Delete this PDF?')) { await api.delete(`/materials/${id}`); load(); } };
  return (<div className="space-y-4"><h1 className="text-xl font-semibold">Study PDFs</h1>
    {admin && <form onSubmit={upload} className="card flex flex-col gap-2 sm:flex-row">
      <input className="input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input ref={file} type="file" accept="application/pdf" className="input" required /><button className="btn">Upload</button>
      {err && <p className="text-sm text-red-600">{err}</p>}</form>}
    {list.length === 0 && <p className="text-sm text-slate-500">No PDFs uploaded yet.</p>}
    {list.map((m) => <div key={m.id} className="card flex items-center justify-between gap-3">
      <div><p className="font-medium">{m.title}</p>{!admin && <p className="text-xs text-slate-500">{m.last_read_at ? `Last read ${m.last_read_at.slice(0, 10)}` : 'Not read yet'}</p>}</div>
      <div className="flex gap-2"><button className="btn" onClick={() => open(m.id)}>Read</button>{admin && <button className="btn-ghost" onClick={() => del(m.id)}>Delete</button>}</div></div>)}</div>);
}
