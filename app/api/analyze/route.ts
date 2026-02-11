import { NextResponse } from 'next/server';
import { z } from 'zod';
import { runAnalysis } from '@/lib/analysis/service';
import { db } from '@/lib/db';

const requestSchema = z.object({
  companyName: z.string().min(1),
  companyWebsiteUrl: z.string().url().optional().or(z.literal('')),
  careersPageUrl: z.string().url().optional().or(z.literal('')),
  linkedInCompanyUrl: z.string().url().optional().or(z.literal('')),
  notes: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.parse(body);

    const requestPayload = {
      ...parsed,
      companyWebsiteUrl: parsed.companyWebsiteUrl || undefined,
      careersPageUrl: parsed.careersPageUrl || undefined,
      linkedInCompanyUrl: parsed.linkedInCompanyUrl || undefined
    };

    const result = await runAnalysis(requestPayload);

    const saved = await db.analysis.create({
      data: {
        companyName: parsed.companyName,
        requestJson: JSON.stringify(requestPayload),
        resultJson: JSON.stringify(result)
      }
    });

    return NextResponse.json({ id: saved.id, ...result });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
