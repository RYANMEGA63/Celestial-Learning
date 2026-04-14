export interface FiliereSubject {
  id: string;
  name: string;
  coefficient: number;
  hasTP: boolean;
  isOptional?: boolean;
}

export interface Filiere {
  id: string;
  level: '1AS' | '2AS' | '3AS';
  name: string;
  subjects: FiliereSubject[];
}

export const ALGERIAN_FILIERES: Filiere[] = [
  // ──────────────── 1AS ────────────────
  {
    id: '1as_st',
    level: '1AS',
    name: 'Tronc Commun Sciences (ST)',
    subjects: [
      { id: 'math', name: 'Mathématiques', coefficient: 5, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 4, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie', coefficient: 4, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 3, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'tech', name: 'Technologie', coefficient: 2, hasTP: true },
      { id: 'info', name: 'Informatique', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '1as_lettres',
    level: '1AS',
    name: 'Tronc Commun Lettres',
    subjects: [
      { id: 'arabe', name: 'Langue Arabe', coefficient: 5, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 4, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 3, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 3, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 2, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 2, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'info', name: 'Informatique', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },

  // ──────────────── 2AS ────────────────
  {
    id: '2as_sciences',
    level: '2AS',
    name: 'Sciences Expérimentales',
    subjects: [
      { id: 'math', name: 'Mathématiques', coefficient: 5, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 5, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie', coefficient: 6, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 2, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '2as_maths',
    level: '2AS',
    name: 'Mathématiques',
    subjects: [
      { id: 'math', name: 'Mathématiques', coefficient: 7, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 6, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie', coefficient: 2, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 2, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true },
    ]
  },
  {
    id: '2as_math_tech',
    level: '2AS',
    name: 'Math-Technique',
    subjects: [
      { id: 'tech', name: 'Technologie', coefficient: 6, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 6, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 5, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 2, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '2as_lettres',
    level: '2AS',
    name: 'Lettres et Philosophie',
    subjects: [
      { id: 'arabe', name: 'Langue Arabe', coefficient: 5, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 5, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 4, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 3, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 3, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 2, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '2as_gestion',
    level: '2AS',
    name: 'Gestion et Économie',
    subjects: [
      { id: 'compta', name: 'Comptabilité et Finances', coefficient: 5, hasTP: true },
      { id: 'eco', name: 'Économie et Management', coefficient: 4, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 4, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 4, hasTP: true },
      { id: 'droit', name: 'Droit', coefficient: 2, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 2, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '2as_langues',
    level: '2AS',
    name: 'Langues Étrangères',
    subjects: [
      { id: 'arabe', name: 'Langue Arabe', coefficient: 5, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 4, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 4, hasTP: true },
      { id: 'esp_all', name: 'Espagnol / Allemand', coefficient: 3, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 3, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },

  // ──────────────── 3AS ────────────────
  {
    id: '3as_sciences',
    level: '3AS',
    name: 'Sciences Expérimentales',
    subjects: [
      { id: 'math', name: 'Mathématiques', coefficient: 5, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 5, hasTP: true },
      { id: 'snv', name: 'Sciences Nat. et Vie (SNV)', coefficient: 6, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 3, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '3as_maths',
    level: '3AS',
    name: 'Mathématiques',
    subjects: [
      { id: 'math', name: 'Mathématiques', coefficient: 7, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 6, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 3, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '3as_math_tech',
    level: '3AS',
    name: 'Math-Technique',
    subjects: [
      { id: 'tech', name: 'Technologie', coefficient: 6, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 6, hasTP: true },
      { id: 'physique', name: 'Sciences Physiques', coefficient: 5, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 3, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '3as_lettres',
    level: '3AS',
    name: 'Lettres et Philosophie',
    subjects: [
      { id: 'arabe', name: 'Langue Arabe', coefficient: 6, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 6, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 4, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 3, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 3, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '3as_gestion',
    level: '3AS',
    name: 'Gestion et Économie',
    subjects: [
      { id: 'compta', name: 'Comptabilité et Finances', coefficient: 6, hasTP: true },
      { id: 'eco', name: 'Économie et Management', coefficient: 5, hasTP: true },
      { id: 'droit', name: 'Droit', coefficient: 2, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 5, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 4, hasTP: true },
      { id: 'arabe', name: 'Langue Arabe', coefficient: 3, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 2, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 2, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  },
  {
    id: '3as_langues',
    level: '3AS',
    name: 'Langues Étrangères',
    subjects: [
      { id: 'arabe', name: 'Langue Arabe', coefficient: 5, hasTP: true },
      { id: 'francais', name: 'Français', coefficient: 5, hasTP: true },
      { id: 'anglais', name: 'Anglais', coefficient: 5, hasTP: true },
      { id: 'esp_all', name: 'Espagnol / Allemand', coefficient: 4, hasTP: true },
      { id: 'philo', name: 'Philosophie', coefficient: 2, hasTP: true },
      { id: 'hist_geo', name: 'Histoire-Géo', coefficient: 2, hasTP: true },
      { id: 'math', name: 'Mathématiques', coefficient: 2, hasTP: true },
      { id: 'islamique', name: 'Sc. Islamiques', coefficient: 2, hasTP: true },
      { id: 'sport', name: 'E.P.S (Sport)', coefficient: 1, hasTP: true },
      { id: 'amazigh', name: 'Tamazight', coefficient: 2, hasTP: true, isOptional: true },
      { id: 'fania', name: 'Tarbiya Fania', coefficient: 1, hasTP: true, isOptional: true },
    ]
  }
];
