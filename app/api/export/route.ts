import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json();
  const mode = body.mode as 'json' | 'text';
  const result = body.result;

  if (mode === 'json') {
    return new NextResponse(JSON.stringify(result, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': 'attachment; filename="analysis.json"'
      }
    });
  }

  const text = [
    `Fit: ${result.fitAssessment.decision} (${result.fitAssessment.score}/100)`,
    '',
    'Reasoning:',
    ...result.fitAssessment.reasoning.map((r: string) => `- ${r}`),
    '',
    'Jobs:',
    ...result.jobs.map((j: any) => `- ${j.title} | ${j.location || 'Unknown'} | US: ${String(j.isUnitedStates)}`),
    '',
    'Contacts:',
    ...result.contacts.map((c: any) => `- ${c.title} (${c.confidence}) via ${c.sourceUrl}`),
    '',
    'Outreach summary:',
    result.outreachSummary
  ].join('\n');

  return new NextResponse(text, {
    headers: {
      'Content-Type': 'text/plain',
      'Content-Disposition': 'attachment; filename="analysis.txt"'
    }
  });
}
