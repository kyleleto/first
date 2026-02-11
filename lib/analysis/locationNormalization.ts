import { TriState } from '@/lib/types';

const US_STATE_CODES = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'
]);

const US_TOKENS = ['united states', 'usa', 'u.s.', 'us'];

export function normalizeLocation(input?: string): { normalized?: string; isUnitedStates: TriState; remoteStatus: 'remote' | 'hybrid' | 'onsite' | 'unknown'; isUsRemote: TriState } {
  if (!input || !input.trim()) {
    return { isUnitedStates: 'unknown', remoteStatus: 'unknown', isUsRemote: 'unknown' };
  }

  const value = input.replace(/\s+/g, ' ').trim();
  const lower = value.toLowerCase();

  let remoteStatus: 'remote' | 'hybrid' | 'onsite' | 'unknown' = 'onsite';
  if (lower.includes('remote')) {
    remoteStatus = 'remote';
  } else if (lower.includes('hybrid')) {
    remoteStatus = 'hybrid';
  }

  const commaParts = value.split(',').map((p) => p.trim());
  const last = commaParts[commaParts.length - 1]?.toUpperCase();

  let isUnitedStates: TriState = 'unknown';
  if (US_TOKENS.some((t) => lower.includes(t))) {
    isUnitedStates = true;
  } else if (last && US_STATE_CODES.has(last)) {
    isUnitedStates = true;
  } else if (/\b[A-Z]{2}\b/.test(value) && Array.from(US_STATE_CODES).some((code) => value.includes(code))) {
    isUnitedStates = true;
  } else if (lower.includes('canada') || lower.includes('uk') || lower.includes('india') || lower.includes('germany')) {
    isUnitedStates = false;
  }

  let isUsRemote: TriState = 'unknown';
  if (remoteStatus === 'remote') {
    if (lower.includes('us only') || lower.includes('united states') || lower.includes('usa')) {
      isUsRemote = true;
    } else if (lower.includes('worldwide') || lower.includes('global')) {
      isUsRemote = 'unknown';
    } else {
      isUsRemote = isUnitedStates;
    }
  }

  return {
    normalized: value,
    isUnitedStates,
    remoteStatus,
    isUsRemote
  };
}
