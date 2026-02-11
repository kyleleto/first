import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runAnalysis } from '@/lib/analysis/service';

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const existing = await db.analysis.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: 'Analysis not found' }, { status: 404 });
  }

  const request = JSON.parse(existing.requestJson);
  const result = await runAnalysis(request);

  const updated = await db.analysis.update({
    where: { id: params.id },
    data: { resultJson: JSON.stringify(result) }
  });

  return NextResponse.json({
    id: updated.id,
    companyName: updated.companyName,
    request,
    result
  });
}
