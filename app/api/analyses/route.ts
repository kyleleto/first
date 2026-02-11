import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const analyses = await db.analysis.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  return NextResponse.json(
    analyses.map((a) => ({
      id: a.id,
      companyName: a.companyName,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
      request: JSON.parse(a.requestJson),
      result: JSON.parse(a.resultJson)
    }))
  );
}
