export const fitRules = {
  employeeSizeTarget: { min: 50, max: 500 },
  industriesOfInterest: ['insurance', 'construction', 'software sales', 'it', 'engineering'],
  geographyPreference: 'Within 3-4 hours of Buffalo, NY or US remote',
  minHourlyEquivalent: 30
};

export interface CompanySignals {
  employeeCount?: number;
  industryHints: string[];
  roleCompHints: number[];
  locationHints: string[];
  allowsUsRemote?: boolean;
}
