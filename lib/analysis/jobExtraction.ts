import { load } from 'cheerio';
import { EvidenceItem, JobListing } from '@/lib/types';
import { normalizeLocation } from './locationNormalization';

export async function extractJobs(careersUrl?: string): Promise<{ jobs: JobListing[]; evidence: EvidenceItem[] }> {
  const evidence: EvidenceItem[] = [];
  if (!careersUrl) {
    return { jobs: [], evidence: [{ url: 'N/A', status: 'unavailable', extracted: 'No careers URL provided.' }] };
  }

  try {
    const res = await fetch(careersUrl, { redirect: 'follow' });
    if (!res.ok) {
      evidence.push({ url: careersUrl, status: 'unavailable', extracted: `HTTP ${res.status}` });
      return { jobs: [], evidence };
    }

    const html = await res.text();
    const $ = load(html);
    const jobs: JobListing[] = [];

    const selectors = ['.job', '.job-listing', '[data-job-id]', 'li', 'article'];
    for (const selector of selectors) {
      $(selector).each((_, el) => {
        const block = $(el);
        const text = block.text().replace(/\s+/g, ' ').trim();
        if (!text || text.length < 8) return;

        const title = block.find('h1,h2,h3,h4,a').first().text().trim() || text.split(' - ')[0];
        if (!title || !/[a-z]/i.test(title)) return;

        const locationCandidate = block.find('.location,[class*=location],.job-location').first().text().trim() ||
          (text.match(/(Remote[^\n,;]*|[A-Za-z ]+,\s?[A-Z]{2}|[A-Za-z ]+,\s?United States)/i)?.[0] ?? '');
        const datePosted = block.find('time').attr('datetime') || block.find('time').text().trim() || undefined;
        const link = block.find('a[href]').first().attr('href');
        const jobUrl = link ? new URL(link, careersUrl).toString() : careersUrl;

        const normalized = normalizeLocation(locationCandidate);

        if (title.length > 2) {
          jobs.push({
            title,
            location: locationCandidate || undefined,
            normalizedLocation: normalized.normalized,
            isUnitedStates: normalized.isUnitedStates,
            remoteStatus: normalized.remoteStatus,
            isUsRemote: normalized.isUsRemote,
            jobUrl,
            datePosted,
            evidence: `Extracted via selector ${selector}`
          });
        }
      });

      if (jobs.length >= 5) break;
    }

    const unique = dedupeJobs(jobs).slice(0, 25);
    evidence.push({ url: careersUrl, status: 'ok', extracted: `Extracted ${unique.length} job(s) from HTML parsing.` });
    return { jobs: unique, evidence };
  } catch (error) {
    evidence.push({ url: careersUrl, status: 'unavailable', extracted: `Fetch failed: ${(error as Error).message}` });
    return { jobs: [], evidence };
  }
}

function dedupeJobs(jobs: JobListing[]): JobListing[] {
  const map = new Map<string, JobListing>();
  for (const job of jobs) {
    const key = `${job.title.toLowerCase()}::${(job.jobUrl || '').toLowerCase()}`;
    if (!map.has(key)) {
      map.set(key, job);
    }
  }
  return Array.from(map.values());
}
