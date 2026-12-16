import { isGraduationPreview } from './graduation-preview';

export const isCpaVisualReview = () =>
  isGraduationPreview() ||
  (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'review/studio-cpa-visual') ||
  (process.env.NODE_ENV === 'development' && process.env.STUDIO_CPA_LOCAL_VISUAL_REVIEW === 'true');
