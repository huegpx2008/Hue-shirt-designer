const root = '/graduation-art';

export const graduationBackgrounds = {
  blue: { name: 'Blue streaks', preview: `${root}/background-blue.webp` },
  red: { name: 'Red streaks', preview: `${root}/background-red.webp` },
  gold: { name: 'Gold streaks', preview: `${root}/background-gold.webp` },
  green: { name: 'Green streaks', preview: `${root}/background-green.webp` },
} as const;

type School = {
  name: string;
  logo: string;
  background: keyof typeof graduationBackgrounds;
  base: string;
  accent: string;
  headline: string;
  frame: string;
};

export const graduationSchools = {
  apalachee: {
    name: 'Apalachee High School', logo: `${root}/apalachee.svg`, background: 'blue',
    base: '#111b32', accent: '#d0ab67', headline: '#d0ab67', frame: '#d0ab67',
  },
  'winder-barrow': {
    name: 'Winder-Barrow High School', logo: `${root}/winder-barrow.svg`, background: 'red',
    base: '#21080d', accent: '#ff4148', headline: '#fffafd', frame: '#e82332',
  },
  'barrow-arts-sciences': {
    name: 'Barrow Arts & Sciences Academy', logo: `${root}/barrow-arts-sciences.svg`, background: 'blue',
    base: '#14204c', accent: '#57ade3', headline: '#3b65bc', frame: '#f6f8ff',
  },
} as const satisfies Record<string, School>;

export type GraduationSchoolId = keyof typeof graduationSchools;
export const neutralGraduationTheme = { base: '#23262d', accent: '#d7dbe3', headline: '#f4f4f4', frame: '#d7dbe3' };
