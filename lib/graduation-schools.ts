const root = '/graduation-art';

export const graduationBackgrounds = {
  burgundy: { name: 'Burgundy streaks', preview: `${root}/template-background-burgundy.webp` },
  navy: { name: 'Navy streaks', preview: `${root}/template-background-navy.webp` },
  blue: { name: 'Blue streaks', preview: `${root}/background-blue.webp` },
  red: { name: 'Red streaks', preview: `${root}/background-red.webp` },
  gold: { name: 'Gold streaks', preview: `${root}/background-gold.webp` },
  green: { name: 'Green streaks', preview: `${root}/background-green.webp` },
} as const;

type School = {
  name: string;
  logo: string;
  background: keyof typeof graduationBackgrounds;
  bannerBackground?: keyof typeof graduationBackgrounds;
  base: string;
  accent: string;
  headline: string;
  frame: string;
  filter?: string;
};

function palette(name: string, background: School['background'] | null, base: string, accent: string, headline = accent, filter?: string) {
  return { name, background, base, accent, headline, frame: accent, filter };
}

export const graduationPalettes = {
  neutral: palette('Black / Silver', null, '#23262d', '#d7dbe3', '#f4f4f4'),
  'navy-gold': palette('Navy / Gold', 'blue', '#111b32', '#e3be73'),
  'navy-silver': palette('Navy / Silver', 'blue', '#101d34', '#d6e3f0'),
  'royal-white': palette('Royal Blue / White', 'blue', '#152861', '#f2f7ff'),
  'royal-red': palette('Royal Blue / Red', 'blue', '#112858', '#ff6c70', '#f8fbff'),
  'red-black': palette('Red / Black', 'red', '#21080d', '#ff6363', '#fff7f3'),
  'red-white': palette('Red / White', 'red', '#571719', '#fff6ef'),
  'maroon-gold': palette('Maroon / Gold', 'red', '#391322', '#f9d37d', '#f9d37d', 'brightness(.63) saturate(.7)'),
  'green-gold': palette('Green / Gold', 'green', '#122b1d', '#f4cc68'),
  'green-silver': palette('Green / Silver', 'green', '#103422', '#e4ebee'),
  'green-white': palette('Green / White', 'green', '#153726', '#f5fbef'),
  'black-gold': palette('Black / Gold', 'gold', '#171415', '#f2cc75', '#f2cc75', 'brightness(.64) saturate(.70)'),
  'purple-gold': palette('Purple / Gold', 'blue', '#30183f', '#ffcf76', '#ffcf76', 'hue-rotate(53deg)'),
  'purple-silver': palette('Purple / Silver', 'blue', '#2f2042', '#eee8fd', '#eee8fd', 'hue-rotate(53deg)'),
  'orange-black': palette('Orange / Black', 'gold', '#392316', '#ffad66', '#ffe7cb', 'hue-rotate(-22deg) brightness(.8)'),
} as const;
export type GraduationPaletteId = keyof typeof graduationPalettes;

function school(name: string, mark: string, key: Exclude<GraduationPaletteId, 'neutral'>): School {
  const { background, base, accent, headline, frame, filter } = graduationPalettes[key];
  if (!background) throw new Error('A school preset needs a background');
  return { name, logo: `${root}/${mark}.webp`, background, base, accent, headline, frame, filter };
}

export const graduationSchools = {
  apalachee: {
    name: 'Apalachee High School', logo: `${root}/apalachee.svg`, background: 'blue', bannerBackground: 'navy',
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
  'jackson-county': {
    name: 'Jackson County High School', logo: `${root}/jackson-county-paw.webp`, background: 'red',
    base: '#21080d', accent: '#f44a53', headline: '#fff', frame: '#d9212d',
  },
  jefferson: school('Jefferson High School', 'jefferson-diamond-j', 'royal-red'),
  'east-jackson': school('East Jackson Comprehensive High School', 'east-jackson-eagle', 'navy-silver'),
  commerce: school('Commerce High School', 'commerce-tiger-c', 'black-gold'),
  'mill-creek': {
    name: 'Mill Creek High School', logo: `${root}/mill-creek-mc.webp`, background: 'burgundy',
    base: '#461326', accent: '#e4ce86', headline: '#f1dda0', frame: '#e4ce86',
  },
  buford: school('Buford High School', 'buford', 'green-gold'),
  'east-hall': school('East Hall High School', 'east-hall-viking', 'black-gold'),
  'north-hall': school('North Hall High School', 'north-hall', 'green-silver'),
  'west-hall': school('West Hall High School', 'west-hall', 'navy-silver'),
  'flowery-branch': school('Flowery Branch High School', 'flowery-branch-falcon', 'red-black'),
} as const satisfies Record<string, School>;

export type GraduationSchoolId = keyof typeof graduationSchools;
export const neutralGraduationTheme = graduationPalettes.neutral;
