// January 8 is inclusive in Bethlehem, Georgia (Eastern Standard Time).
export const CPA_CAMPAIGN_CLOSE_AT = '2027-01-09T05:00:00.000Z';
export const isCpaRequestStoreEnabled = () => process.env.STUDIO_CPA_REQUESTS_ENABLED === 'true';
export function cpaRequestDeadline() {
  return isCpaRequestStoreEnabled() && Date.now() < Date.parse(CPA_CAMPAIGN_CLOSE_AT) ? CPA_CAMPAIGN_CLOSE_AT : null;
}
