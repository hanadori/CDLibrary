export const Colors = {
  // backgrounds
  bg:          '#0F0E17',
  bgCard:      '#1A1928',
  bgCardAlt:   '#22213A',
  bgHighlight: '#2B2A45',

  // accents
  accent:      '#FF6B35',   // warm orange
  accentSoft:  '#FF6B3520',
  gold:        '#F7C59F',
  goldSoft:    '#F7C59F20',

  // status
  success:     '#4ADE80',
  successSoft: '#4ADE8020',
  danger:      '#FF4D6D',
  dangerSoft:  '#FF4D6D20',
  warning:     '#FBBF24',
  warningSoft: '#FBBF2420',

  // text
  textPrimary:   '#F0EFF9',
  textSecondary: '#9897B8',
  textMuted:     '#5A5980',

  // borders
  border:      '#2B2A45',
  borderLight: '#3D3C5C',
};

export const Typography = {
  displayFont: 'System',   // replaced in JSX with weight/style combos
  sizes: {
    xs:   11,
    sm:   13,
    base: 15,
    md:   17,
    lg:   20,
    xl:   24,
    xxl:  30,
    hero: 38,
  },
};

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radius = {
  sm:  8,
  md:  14,
  lg:  20,
  xl:  28,
  pill: 999,
};

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  strong: {
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 10,
  },
};
