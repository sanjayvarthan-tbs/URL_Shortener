import { useState, useEffect } from 'react';
import Head from 'next/head';

function truncateUrl(url, max=80) {
  return url.length > max ? url.slice(0, max-3) + '...' : url;
}

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ url: '', code: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function fetchLinks() {
    setLoading(true);
    const res = await fetch('/api/links');
    const data = await res.json();
    setLinks(data);
    setLoading(false);
  }

  useEffect(()=> { fetchLinks(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.status === 201) {
        const newLink = await res.json();
        setForm({ url: '', code: '' });
        await fetchLinks();
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to create link');
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(code) {
    if (!confirm(`Delete ${code}?`)) return;
    await fetch(`/api/links/${code}`, { method: 'DELETE' });
    await fetchLinks();
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Head><title>Tiny-ly - dashboard</title></Head>
      <header className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tiny-ly</h1>
      </header>

      <main className="max-w-6xl mx-auto">
        <section className="bg-white p-4 rounded shadow mb-6">
          <form onSubmit={handleAdd} className="flex gap-3 flex-col md:flex-row items-start">
            <div className="flex-1">
              <label className="block text-sm font-medium">Target URL</label>
              <input value={form.url} onChange={e=>setForm({...form,url:e.target.value})}
                className="w-full border rounded p-2" placeholder="https://example.com/path" />
            </div>
            <div style={{width:220}}>
              <label className="block text-sm font-medium">Custom code (optional)</label>
              <input value={form.code} onChange={e=>setForm({...form,code:e.target.value})}
                className="w-full border rounded p-2" placeholder="6-8 chars: A-Za-z0-9" />
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">
                {saving ? 'Saving...' : 'Add'}
              </button>
            </div>
          </form>
          {error && <div className="text-red-600 mt-2">{error}</div>}
        </section>

        <section className="bg-white p-4 rounded shadow">
          <h2 className="font-medium mb-3">Links</h2>
          {loading ? <div>Loading...</div> : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-sm text-gray-600">
                  <th>Short</th><th>Target</th><th>Clicks</th><th>Last clicked</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {links.length === 0 && <tr><td colSpan="5" className="p-3">No links yet</td></tr>}
                {links.map(l => (
                  <tr key={l.code} className="border-t">
                    <td className="py-2">
                      <a className="text-blue-600 font-mono" href={`/${l.code}`} target="_blank" rel="noreferrer">{l.code}</a>
                    </td>
                    <td className="py-2">
                      <div className="truncate w-96" title={l.url}>{truncateUrl(l.url, 70)}</div>
                    </td>
                    <td className="py-2">{l.clicks}</td>
                    <td className="py-2">{l.lastClicked ? new Date(l.lastClicked).toLocaleString() : 'Never'}</td>
                    <td className="py-2">
                      <a className="mr-2 underline text-sm" href={`/code/${l.code}`}>Stats</a>
                      <button className="text-sm text-red-600" onClick={()=>handleDelete(l.code)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
