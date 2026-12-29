const normalize = (value = '') => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const words = (value = '') => new Set(normalize(value).split(/\s+/).filter(w => w.length > 2));

export function scoreCompatibility(part, request) {
  const reasons = [];
  let score = 0;
  if (normalize(part.category) === normalize(request.category)) {
    score += 35; reasons.push('Category matches');
  } else if (request.category && normalize(part.category).includes(normalize(request.category))) {
    score += 18; reasons.push('Category is similar');
  }
  const target = words([request.terms, request.compatibility, request.model].filter(Boolean).join(' '));
  const source = words([part.name, part.compatibility, part.description].filter(Boolean).join(' '));
  const overlap = [...target].filter(word => source.has(word));
  if (target.size && overlap.length) {
    const ratio = overlap.length / target.size;
    score += Math.round(45 * ratio);
    reasons.push(`Text overlap: ${overlap.join(', ')}`);
  }
  if (part.condition === 'Tested working' || part.condition === 'New surplus') {
    score += 10; reasons.push('Condition has stronger evidence');
  } else if (part.condition === 'Untested') {
    reasons.push('Untested condition adds uncertainty');
  }
  score = Math.min(100, score);
  const confidence = score >= 75 ? 'Strong potential match' : score >= 45 ? 'Possible match' : 'Low match';
  const uncertainty = part.condition === 'Untested'
    ? 'Condition is untested; compatibility must be checked by the requester.'
    : 'Text matching is only a guide. Verify dimensions, model and ratings with the owner.';
  return { score, confidence, reasons, uncertainty };
}

export function getMatchLabel(score) {
  if (score >= 75) return 'Strong potential match';
  if (score >= 45) return 'Possible match';
  return 'Low match';
}
