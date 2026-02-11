'use client';

import { useState } from 'react';
import { AnalysisResult } from '@/lib/types';

const tabs = ['Overview', 'Jobs', 'Contacts', 'Evidence'] as const;

export function ResultsTabs({ result }: { result: AnalysisResult & { id: string } }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview');

  async function download(mode: 'json' | 'text') {
    const res = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, result })
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mode === 'json' ? 'analysis.json' : 'analysis.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded border bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded px-3 py-1 text-sm ${tab === t ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-2 text-sm">
          <button className="rounded bg-slate-200 px-3 py-1" onClick={() => download('json')}>Export JSON</button>
          <button className="rounded bg-slate-200 px-3 py-1" onClick={() => download('text')}>Export Text</button>
        </div>
      </div>

      {tab === 'Overview' && (
        <div className="space-y-3">
          <p><strong>Decision:</strong> {result.fitAssessment.decision} ({result.fitAssessment.score}/100)</p>
          <ul className="list-disc pl-5 text-sm">
            {result.fitAssessment.reasoning.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <pre className="whitespace-pre-wrap rounded bg-slate-100 p-3 text-sm">{result.outreachSummary}</pre>
          {result.partial && <p className="text-amber-700">Partial result: one or more sources were unavailable.</p>}
        </div>
      )}

      {tab === 'Jobs' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th>Title</th><th>Location</th><th>US</th><th>Remote</th><th>URL</th>
              </tr>
            </thead>
            <tbody>
              {result.jobs.map((job, idx) => (
                <tr key={`${job.title}-${idx}`} className="border-t">
                  <td className="py-2">{job.title}</td>
                  <td>{job.location || 'Unknown'}</td>
                  <td>{String(job.isUnitedStates)}</td>
                  <td>{job.remoteStatus} / US remote: {String(job.isUsRemote)}</td>
                  <td>{job.jobUrl ? <a className="text-blue-700 underline" href={job.jobUrl} target="_blank">Link</a> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.jobs.length === 0 && <p>No jobs found.</p>}
        </div>
      )}

      {tab === 'Contacts' && (
        <ul className="space-y-2 text-sm">
          {result.contacts.map((c, idx) => (
            <li key={`${c.title}-${idx}`} className="rounded border p-3">
              <p><strong>{c.title}</strong>{c.fullName ? ` — ${c.fullName}` : ''}</p>
              <p>Confidence: {c.confidence}</p>
              <p>Source: <a className="text-blue-700 underline" target="_blank" href={c.sourceUrl}>{c.sourceUrl}</a></p>
              <p>{c.reasoning}</p>
              {c.emailGuess && <p>Email guess: {c.emailGuess}</p>}
            </li>
          ))}
        </ul>
      )}

      {tab === 'Evidence' && (
        <ul className="space-y-2 text-sm">
          {result.evidence.map((e, idx) => (
            <li key={`${e.url}-${idx}`} className="rounded border p-3">
              <p><strong>{e.url}</strong></p>
              <p>Status: {e.status}</p>
              <p>{e.extracted}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
