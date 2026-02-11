'use client';

import { FormEvent, useState } from 'react';
import { AnalysisRequest, AnalysisResult } from '@/lib/types';
import { ResultsTabs } from './ResultsTabs';

export function AnalysisForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(AnalysisResult & { id: string }) | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload: AnalysisRequest = {
      companyName: String(form.get('companyName') || ''),
      companyWebsiteUrl: String(form.get('companyWebsiteUrl') || ''),
      careersPageUrl: String(form.get('careersPageUrl') || ''),
      linkedInCompanyUrl: String(form.get('linkedInCompanyUrl') || ''),
      notes: String(form.get('notes') || '')
    };

    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Analyze failed');
      setLoading(false);
      return;
    }

    setResult(data);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="rounded border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Company Analysis</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Company name" name="companyName" required />
          <Field label="Company website URL" name="companyWebsiteUrl" placeholder="https://example.com" />
          <Field label="Careers page URL" name="careersPageUrl" placeholder="https://example.com/careers" />
          <Field label="LinkedIn company URL" name="linkedInCompanyUrl" placeholder="https://linkedin.com/company/..." />
        </div>
        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium">Optional notes</label>
          <textarea name="notes" rows={3} className="w-full rounded border px-3 py-2" />
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Analyzing…' : 'Analyze'}
        </button>
      </form>

      {result && <ResultsTabs result={result} />}
    </div>
  );
}

function Field({ label, name, placeholder, required }: { label: string; name: string; placeholder?: string; required?: boolean }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input name={name} required={required} placeholder={placeholder} className="w-full rounded border px-3 py-2" />
    </div>
  );
}
