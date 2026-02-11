import { load } from 'cheerio';
import { AnalysisRequest, AnalysisResult, EvidenceItem } from '@/lib/types';
import { extractJobs } from './jobExtraction';
import { inferContacts } from './contactInference';
import { scoreCompanyFit } from './fitScoring';
import type { CompanySignals } from './fitRules';

export async function runAnalysis(request: AnalysisRequest): Promise<AnalysisResult> {
  const evidence: EvidenceItem[] = [];
  const signals: CompanySignals = {
    industryHints: [],
    roleCompHints: [],
    locationHints: []
  };

  const websiteInfo = await inspectWebsite(request.companyWebsiteUrl);
  evidence.push(...websiteInfo.evidence);
  signals.industryHints.push(...websiteInfo.industryHints);
  signals.employeeCount = websiteInfo.employeeCount;

  const jobsData = await extractJobs(request.careersPageUrl);
  evidence.push(...jobsData.evidence);

  for (const job of jobsData.jobs) {
    if (job.location) signals.locationHints.push(job.location);
    if (job.remoteStatus === 'remote' && job.isUsRemote !== false) {
      signals.allowsUsRemote = true;
    }

    const match = job.title.match(/\$(\d+)/);
    if (match) signals.roleCompHints.push(Number(match[1]));
  }

  const fitAssessment = scoreCompanyFit(signals);

  const domain = safeDomain(request.companyWebsiteUrl);
  const contacts = inferContacts(request.companyName, domain || undefined, request.linkedInCompanyUrl, jobsData.jobs);

  const partial = evidence.some((e) => e.status !== 'ok');

  const outreachSummary = buildOutreachSummary(request.companyName, fitAssessment.decision, fitAssessment.score, jobsData.jobs.length, contacts.slice(0, 3).map((c) => c.title));

  return {
    fitAssessment,
    jobs: jobsData.jobs,
    contacts,
    outreachSummary,
    evidence,
    partial
  };
}

async function inspectWebsite(url?: string): Promise<{ industryHints: string[]; employeeCount?: number; evidence: EvidenceItem[] }> {
  const evidence: EvidenceItem[] = [];
  if (!url) {
    return { industryHints: [], evidence: [{ url: 'N/A', status: 'unavailable', extracted: 'No company website URL provided.' }] };
  }

  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) {
      return { industryHints: [], evidence: [{ url, status: 'unavailable', extracted: `HTTP ${res.status}` }] };
    }
    const html = await res.text();
    const $ = load(html);
    const bodyText = $('body').text().replace(/\s+/g, ' ').slice(0, 5000).toLowerCase();

    const industries = ['insurance', 'construction', 'software sales', 'it', 'engineering'];
    const industryHints = industries.filter((i) => bodyText.includes(i));

    const employeeMatch = bodyText.match(/(\d{2,6})\+?\s+(employees|team members|staff)/i);
    const employeeCount = employeeMatch ? Number(employeeMatch[1]) : undefined;

    evidence.push({
      url,
      status: 'ok',
      extracted: `Website parsed. Industry hints: ${industryHints.join(', ') || 'none'}. Employee count: ${employeeCount ?? 'unknown'}.`
    });

    return { industryHints, employeeCount, evidence };
  } catch (error) {
    return {
      industryHints: [],
      evidence: [{ url, status: 'unavailable', extracted: `Fetch failed: ${(error as Error).message}` }]
    };
  }
}

function buildOutreachSummary(companyName: string, decision: string, score: number, jobCount: number, topTitles: string[]): string {
  return [
    `Company: ${companyName}`,
    `Fit decision: ${decision} (${score}/100)`,
    `Jobs detected: ${jobCount}`,
    `Likely contacts: ${topTitles.join(', ') || 'No high-confidence contacts inferred'}`,
    'Recommended next step: Send a targeted intro focused on speed-to-fill for US-based openings.'
  ].join('\n');
}

function safeDomain(url?: string): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}
