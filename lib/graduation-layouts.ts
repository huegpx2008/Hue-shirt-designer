/** Fixed 60 × 36 banner masters. Coordinates are percentages of the trim size. */
export const graduationLayouts = {
  regular: {
    name: 'Regular',
    description: 'A tall portrait with a white frame.',
    portrait: { left: '70.75%', top: '29.2%', width: '27.75%', height: '67.7%' },
  },
  honor: {
    name: 'Honor Grad',
    description: 'A school-color frame with an Honor Grad panel.',
    portrait: { left: '68.35%', top: '28.8%', width: '29.55%', height: '67.9%' },
  },
  college: {
    name: 'College Bound',
    description: 'A large college logo panel over the portrait corner.',
    portrait: { left: '67.1%', top: '27.5%', width: '29.1%', height: '65.8%' },
  },
} as const;
export type GraduationLayoutId = keyof typeof graduationLayouts;

/** Only the two supplied proof colors are swapped into this local test. */
export const bannerProofBackgrounds: Readonly<Partial<Record<string, string>>> = {
  blue: '/graduation-art/template-background-blue.webp',
  red: '/graduation-art/template-background-red.webp',
};

/** Keep the badge readable even for schools with a silver or white accent. */
export function badgeInk(background: string) {
  const rgb = background.match(/^#([0-9a-f]{6})$/i)?.[1];
  if (!rgb) return '#fff';
  const lum = [0, 2, 4].map((i) => {
    const channel = parseInt(rgb.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return lum[0] * 0.2126 + lum[1] * 0.7152 + lum[2] * 0.0722 > 0.179 ? '#11131a' : '#fff';
}
