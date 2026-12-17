// Compare acquisition times, never message arrival order or an unverified revision.
export function previousFrame(now, list, revision) {
  const valid = e => e?.preset_id && ['hardware','simulator'].includes(e.source) &&
    Number.isSafeInteger(revision) && revision > 0 && e.configuration_status === 'current' &&
    e.preset_revision === revision && /^\/api\/evidence\/[a-zA-Z0-9_-]+$/.test(e.evidence_url) &&
    typeof e.device_at === 'string' && /(Z|[+-]\d\d:\d\d)$/.test(e.device_at) && Number.isFinite(Date.parse(e.device_at));
  if (!valid(now)) return null;
  return list.filter(e => valid(e) && e.id !== now.id && e.source === now.source &&
    e.preset_id === now.preset_id && e.evidence_url !== now.evidence_url &&
    Date.parse(e.device_at) < Date.parse(now.device_at))
    .sort((a,b)=>Date.parse(b.device_at)-Date.parse(a.device_at))[0] || null;
}
