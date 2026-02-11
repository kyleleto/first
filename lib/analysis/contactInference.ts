import { ContactSuggestion, JobListing } from '@/lib/types';

const BASE_CONTACT_TITLES = [
  'Head of Talent Acquisition',
  'Talent Acquisition Partner',
  'Recruiter',
  'HR Business Partner',
  'Director of HR'
];

export function inferContacts(companyName: string, companyDomain?: string, linkedInCompanyUrl?: string, jobs: JobListing[] = []): ContactSuggestion[] {
  const sourceUrl = linkedInCompanyUrl || (companyDomain ? `https://${companyDomain}` : 'public web');
  const contacts: ContactSuggestion[] = BASE_CONTACT_TITLES.map((title, index) => ({
    title,
    sourceUrl,
    confidence: Number((0.85 - index * 0.1).toFixed(2)),
    reasoning: `Role frequently owns staffing/vendor conversations for ${companyName}.`
  }));

  const families = detectJobFamilies(jobs.map((j) => j.title));
  for (const family of families) {
    if (family === 'engineering') {
      contacts.push({
        title: 'Director of Engineering',
        sourceUrl,
        confidence: 0.66,
        reasoning: 'Engineering roles detected; likely hiring manager chain includes engineering leadership.'
      });
      contacts.push({
        title: 'VP Engineering',
        sourceUrl,
        confidence: 0.58,
        reasoning: 'Engineering leadership can influence strategic external hiring partners.'
      });
    }
    if (family === 'sales') {
      contacts.push({
        title: 'Director of Sales',
        sourceUrl,
        confidence: 0.63,
        reasoning: 'Sales openings detected; sales leadership may sponsor recruiting priorities.'
      });
    }
    if (family === 'it') {
      contacts.push({
        title: 'IT Director',
        sourceUrl,
        confidence: 0.55,
        reasoning: 'IT openings suggest IT leadership involvement in final hiring decisions.'
      });
    }
  }

  return contacts.sort((a, b) => b.confidence - a.confidence);
}

function detectJobFamilies(titles: string[]): Array<'engineering' | 'sales' | 'it'> {
  const families = new Set<'engineering' | 'sales' | 'it'>();
  for (const title of titles.map((t) => t.toLowerCase())) {
    if (title.includes('engineer') || title.includes('developer')) families.add('engineering');
    if (title.includes('sales') || title.includes('account executive')) families.add('sales');
    if (title.includes('it ') || title.includes('systems') || title.includes('infrastructure')) families.add('it');
  }
  return Array.from(families);
}
