export const isGraduationPreview = () =>
  (process.env.VERCEL_ENV === 'preview' &&
    process.env.VERCEL_GIT_COMMIT_REF === 'review/studio-shop-graduation') ||
  (process.env.NODE_ENV === 'development' && process.env.STUDIO_GRADUATION_LOCAL_PREVIEW === 'true');
