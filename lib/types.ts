export type FitDecision = 'Pass' | 'Maybe' | 'No' | 'Unknown';

export interface AnalysisRequest {
  companyName: string;
  companyWebsiteUrl?: string;
  careersPageUrl?: string;
  linkedInCompanyUrl?: string;
  notes?: string;
}

export interface FitAssessment {
  score: number;
  decision: FitDecision;
  reasoning: string[];
}

export type TriState = true | false | 'unknown';

export interface JobListing {
  title: string;
  location?: string;
  normalizedLocation?: string;
  isUnitedStates: TriState;
  remoteStatus: 'remote' | 'hybrid' | 'onsite' | 'unknown';
  isUsRemote: TriState;
  jobUrl?: string;
  datePosted?: string;
  evidence?: string;
}

export interface ContactSuggestion {
  fullName?: string;
  title: string;
  sourceUrl: string;
  emailGuess?: string;
  confidence: number;
  reasoning: string;
}

export interface EvidenceItem {
  url: string;
  status: 'ok' | 'unavailable' | 'blocked';
  extracted: string;
}

export interface AnalysisResult {
  fitAssessment: FitAssessment;
  jobs: JobListing[];
  contacts: ContactSuggestion[];
  outreachSummary: string;
  evidence: EvidenceItem[];
  partial: boolean;
}
