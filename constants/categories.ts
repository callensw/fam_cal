import { Colors } from './colors';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  keywords: string[];
}

/**
 * Default categories — ids are matched against Supabase fc_categories rows.
 * The `keywords` array drives the natural-language auto-categorizer.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'baby',
    name: 'Baby',
    color: Colors.category.baby,
    icon: 'baby-bottle',
    keywords: [
      'baby', 'pediatrician', 'doctor', 'diaper', 'feeding',
      'nap', 'daycare', 'formula', 'wellness check', 'vaccine',
    ],
  },
  {
    id: 'work',
    name: 'Work',
    color: Colors.category.work,
    icon: 'briefcase',
    keywords: [
      'work', 'meeting', 'standup', 'sprint', 'deadline',
      'presentation', 'conference', 'call', 'interview', 'office',
    ],
  },
  {
    id: 'date-night',
    name: 'Date Night',
    color: Colors.category.dateNight,
    icon: 'wine',
    keywords: [
      'date', 'dinner', 'drinks', 'movie', 'anniversary',
      'brunch', 'lunch', 'restaurant', 'bar', 'cocktail', 'romantic',
    ],
  },
  {
    id: 'house',
    name: 'House',
    color: Colors.category.house,
    icon: 'house',
    keywords: [
      'clean', 'laundry', 'dishes', 'vacuum', 'mow',
      'repair', 'plumber', 'electrician', 'trash', 'chore',
      'organize', 'declutter', 'garden',
    ],
  },
  {
    id: 'bills',
    name: 'Bills',
    color: Colors.category.bills,
    icon: 'dollar-sign',
    keywords: [
      'bill', 'pay', 'rent', 'mortgage', 'electric',
      'water', 'gas', 'insurance', 'tax', 'subscription',
      'credit card', 'loan', 'payment',
    ],
  },
  {
    id: 'family',
    name: 'Family',
    color: Colors.category.family,
    icon: 'people',
    keywords: [
      'family', 'mom', 'dad', 'parents', 'in-laws',
      'grandma', 'grandpa', 'visit', 'reunion', 'birthday',
      'holiday', 'thanksgiving', 'christmas', 'easter',
    ],
  },
];

export function getCategoryById(id: string): Category | undefined {
  return DEFAULT_CATEGORIES.find((c) => c.id === id);
}

export function getCategoryByName(name: string): Category | undefined {
  return DEFAULT_CATEGORIES.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
}
