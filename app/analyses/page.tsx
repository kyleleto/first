'use client';

import { useEffect, useState } from 'react';

interface AnalysisRow {
  id: string;
  companyName: string;
  createdAt: string;
  updatedAt: string;
  result: {
    fitAssessment: { decision: string; score: number };
    jobs: Array<unknown>;
    contacts: Array<unknown>;
  };
}

export default function SavedAnalysesPage() {
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    const res = await fetch('/api/analyses');
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to load analyses');
      setLoading(false);
      return;
    }
    setRows(data);
    setLoading(false);
  }

  async function rerun(id: string) {
    await fetch(`/api/analyses/${id}/rerun`, { method: 'POST' });
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="rounded border bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold">Saved Analyses</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th>Company</th><th>Created</th><th>Decision</th><th>Jobs</th><th>Contacts</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="py-2">{r.companyName}</td>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
                <td>{r.result.fitAssessment.decision} ({r.result.fitAssessment.score})</td>
                <td>{r.result.jobs.length}</td>
                <td>{r.result.contacts.length}</td>
                <td>
                  <button onClick={() => rerun(r.id)} className="rounded bg-slate-200 px-3 py-1 hover:bg-slate-300">
                    Re-run
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p>No analyses saved yet.</p>}
    </div>
  );
}
