import { isCpaRequestStoreEnabled } from './cpa-request-config';
import { isCpaSandboxPreview, isPrivateCpaRequestReview } from './cpa-request-review';

// The landing survives the CPA cutoff so customers can still find pickup info.
export function isCpaLaunchLanding() {
  return isCpaRequestStoreEnabled() || isCpaSandboxPreview() || isPrivateCpaRequestReview();
}
