import { FitAssessment } from '@/lib/types';
import { CompanySignals, fitRules } from './fitRules';

export function scoreCompanyFit(signals: CompanySignals): FitAssessment {
  let score = 0;
  const reasoning: string[] = [];
  let knownSignals = 0;

  if (typeof signals.employeeCount === 'number') {
    knownSignals++;
    const inRange = signals.employeeCount >= fitRules.employeeSizeTarget.min && signals.employeeCount <= fitRules.employeeSizeTarget.max;
    if (inRange) {
      score += 30;
      reasoning.push(`Employee count ${signals.employeeCount} is within target (${fitRules.employeeSizeTarget.min}-${fitRules.employeeSizeTarget.max}).`);
    } else {
      score += 10;
      reasoning.push(`Employee count ${signals.employeeCount} is outside target range.`);
    }
  } else {
    reasoning.push('Employee count unavailable.');
  }

  const interestMatches = signals.industryHints.filter((hint) =>
    fitRules.industriesOfInterest.some((i) => hint.toLowerCase().includes(i.toLowerCase()))
  );
  if (signals.industryHints.length > 0) {
    knownSignals++;
  }
  if (interestMatches.length > 0) {
    score += 25;
    reasoning.push(`Industry hints match target sectors: ${interestMatches.join(', ')}.`);
  } else if (signals.industryHints.length > 0) {
    score += 5;
    reasoning.push('Industry hints found but not in primary target sectors.');
  } else {
    reasoning.push('Industry data unavailable.');
  }

  if (signals.roleCompHints.length > 0) {
    knownSignals++;
    const qualifying = signals.roleCompHints.filter((v) => v >= fitRules.minHourlyEquivalent).length;
    if (qualifying > 0) {
      score += 25;
      reasoning.push(`Detected compensation signals at or above $${fitRules.minHourlyEquivalent}/hr equivalent.`);
    } else {
      score += 8;
      reasoning.push('Compensation signals detected but mostly below preferred threshold.');
    }
  } else {
    reasoning.push('Compensation data unavailable.');
  }

  if (signals.locationHints.length > 0 || typeof signals.allowsUsRemote === 'boolean') {
    knownSignals++;
    if (signals.allowsUsRemote) {
      score += 20;
      reasoning.push('US remote hiring appears available.');
    } else {
      score += 10;
      reasoning.push('No clear US remote signal; geography fit uncertain.');
    }
  } else {
    reasoning.push('Location and remote signals unavailable.');
  }

  const bounded = Math.min(100, Math.max(0, score));
  let decision: FitAssessment['decision'] = 'Unknown';

  if (knownSignals === 0) {
    decision = 'Unknown';
  } else if (bounded >= 70) {
    decision = 'Pass';
  } else if (bounded >= 45) {
    decision = 'Maybe';
  } else {
    decision = 'No';
  }

  return { score: bounded, decision, reasoning };
}
