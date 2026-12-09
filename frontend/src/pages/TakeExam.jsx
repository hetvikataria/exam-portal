import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

export default function TakeExam() {
  const { id } = useParams(); const nav = useNavigate();
  const [exam, setExam] = useState(null); const [qs, setQs] = useState([]); const [ans, setAns] = useState({});
  const [left, setLeft] = useState(0); const [result, setResult] = useState(null); const [err, setErr] = useState('');
  const ansRef = useRef(ans); ansRef.current = ans; const sent = useRef(false);

  useEffect(() => {
    api.post(`/exams/${id}/start`).then(({ data }) => { setExam(data.exam); setQs(data.questions); setLeft(data.secondsLeft); }).catch((e) => setErr(e.message));
  }, [id]);
  const submit = async () => {
    if (sent.current) return; sent.current = true;
    try { const { data } = await api.post(`/exams/${id}/submit`, { answers: ansRef.current }); setResult(data); } catch (e) { setErr(e.message); }
  };
  useEffect(() => {
    if (!exam || result) return;
    if (left <= 0) { submit(); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000); return () => clearTimeout(t);
  }, [left, exam, result]); // eslint-disable-line

  if (err) return <div className="p-6"><p className="text-red-600">{err}</p><button className="btn mt-3" onClick={() => nav('/exams')}>Back to exams</button></div>;
  if (result) return <div className="flex min-h-screen items-center justify-center p-4"><div className="card text-center"><h1 className="text-xl font-semibold">Submitted</h1>
    <p className="my-3 text-3xl font-bold">{result.score} / {result.total}</p><button className="btn" onClick={() => nav('/')}>Go to dashboard</button></div></div>;
  if (!exam) return <p className="p-6">Loading…</p>;
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
  return (<div className="mx-auto max-w-3xl p-4 pb-24 sm:p-6">
    <div className="sticky top-0 z-10 -mx-4 mb-4 flex items-center justify-between border-b bg-white px-4 py-3"><b>{exam.title}</b>
      <span className={`font-mono ${left < 60 ? 'text-red-600' : ''}`}>{mm}:{ss}</span></div>
    <div className="space-y-4">{qs.map((q, i) => <div key={q.id} className="card"><p className="mb-2 font-medium">{i + 1}. {q.text}</p>
      {['a', 'b', 'c', 'd'].map((k) => <label key={k} className={`mb-1 flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm ${ans[q.id] === k ? 'border-indigo-500 bg-indigo-50' : ''}`}>
        <input type="radio" name={`q${q.id}`} checked={ans[q.id] === k} onChange={() => setAns({ ...ans, [q.id]: k })} />{q[`option_${k}`]}</label>)}</div>)}</div>
    <div className="fixed inset-x-0 bottom-0 border-t bg-white p-3 text-center"><button className="btn" onClick={() => confirm(`Submit with ${Object.keys(ans).length}/${qs.length} answered?`) && submit()}>Submit exam</button></div></div>);
}
