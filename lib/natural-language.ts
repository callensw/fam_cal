import {
  addDays,
  setHours,
  setMinutes,
  getDay,
  parseISO,
} from 'date-fns';
import { DEFAULT_CATEGORIES, Category } from '../constants/categories';

export interface ParsedEvent {
  title: string;
  startTime: Date;
  endTime: Date;
  category: Category | null;
  allDay: boolean;
}

const DAY_NAMES: Record<string, number> = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2, tues: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4, thur: 4, thurs: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

const TIME_REGEX = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?/i;

/**
 * Parse a free-text string into event details.
 *
 * Examples:
 *   "Pediatrician Tuesday 2pm"
 *   "Date night Saturday 7:30pm"
 *   "Pay electric bill Friday"
 */
export function parseNaturalLanguage(input: string): ParsedEvent | null {
  if (!input.trim()) return null;

  const lower = input.toLowerCase().trim();
  const now = new Date();

  let detectedDay: Date | null = null;
  let detectedHour: number | null = null;
  let detectedMinute = 0;
  let titleParts: string[] = [];

  const words = input.trim().split(/\s+/);

  for (const word of words) {
    const dayKey = word.toLowerCase().replace(/[,.:;]/g, '');

    // Check for "today" / "tomorrow"
    if (dayKey === 'today') {
      detectedDay = now;
      continue;
    }
    if (dayKey === 'tomorrow') {
      detectedDay = addDays(now, 1);
      continue;
    }

    // Check for day-of-week
    if (dayKey in DAY_NAMES) {
      const targetDow = DAY_NAMES[dayKey];
      const currentDow = getDay(now);
      let diff = targetDow - currentDow;
      if (diff <= 0) diff += 7;
      detectedDay = addDays(now, diff);
      continue;
    }

    // Check for time
    const timeMatch = word.match(TIME_REGEX);
    if (timeMatch && detectedHour === null) {
      let h = parseInt(timeMatch[1], 10);
      const m = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
      const meridiem = (timeMatch[3] || '').toLowerCase();

      if (meridiem === 'pm' || meridiem === 'p') {
        if (h < 12) h += 12;
      } else if (meridiem === 'am' || meridiem === 'a') {
        if (h === 12) h = 0;
      } else if (h <= 7) {
        // Assume PM for ambiguous small numbers (e.g. "2" → 14:00)
        h += 12;
      }

      detectedHour = h;
      detectedMinute = m;
      continue;
    }

    titleParts.push(word);
  }

  if (titleParts.length === 0) return null;

  // Default to today if no day detected
  if (!detectedDay) detectedDay = now;

  // Default to 9 AM if no time detected
  if (detectedHour === null) detectedHour = 9;

  const startTime = setMinutes(setHours(detectedDay, detectedHour), detectedMinute);
  const endTime = setMinutes(setHours(detectedDay, detectedHour + 1), detectedMinute);

  const title = titleParts.join(' ');

  // Auto-detect category from keywords
  const category = detectCategory(lower);

  return {
    title,
    startTime,
    endTime,
    category,
    allDay: false,
  };
}

function detectCategory(text: string): Category | null {
  let bestMatch: Category | null = null;
  let bestScore = 0;

  for (const cat of DEFAULT_CATEGORIES) {
    let score = 0;
    for (const kw of cat.keywords) {
      if (text.includes(kw)) {
        score += kw.length; // longer keyword matches = higher confidence
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = cat;
    }
  }

  return bestMatch;
}
