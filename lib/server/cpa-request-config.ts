export function cpaRequestDeadline() {
  if(process.env.STUDIO_CPA_REQUESTS_ENABLED !== 'true')return null;
  const raw=process.env.STUDIO_CPA_REQUEST_CLOSE_AT??'';
  if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z$/.test(raw))return null;
  const timestamp=Date.parse(raw);
  return Number.isFinite(timestamp) && timestamp>Date.now()?new Date(timestamp).toISOString():null;
}
