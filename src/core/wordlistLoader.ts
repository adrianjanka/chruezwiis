/**
 * Wordlist loader and category mapping
 */

import { Category, WordEntry } from './types';

// Import all wordlists
import classicWords from '../words/classic.json';
import cultureWords from '../words/culture.json';
import natureWords from '../words/nature.json';
import sportWords from '../words/sport.json';
import techWords from '../words/tech.json';

/**
 * Map UI categories to wordlist files
 */
const CATEGORY_WORDLIST_MAP: Record<Category, WordEntry[]> = {
  'allgemein': classicWords as WordEntry[],
  'kunst-kultur': [...cultureWords, ...sportWords] as WordEntry[], // Combine culture & sport
  'natur-umwelt': natureWords as WordEntry[],
  'technologie-medien': techWords as WordEntry[],
};

/**
 * Convert umlauts to their two-letter equivalents
 */
function normalizeUmlauts(text: string): string {
  return text
    .replace(/Ä/g, 'AE')
    .replace(/ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .replace(/ü/g, 'UE')
    .replace(/ß/g, 'SS');
}

/**
 * Get wordlist for a specific category
 */
export function getWordlistForCategory(category: Category): WordEntry[] {
  const wordlist = CATEGORY_WORDLIST_MAP[category];
  
  if (!wordlist || wordlist.length === 0) {
    throw new Error(`No wordlist found for category: ${category}`);
  }
  
  // Normalize umlauts and add length property
  return wordlist.map(entry => {
    const normalizedTerm = normalizeUmlauts(entry.term.toUpperCase());
    return {
      ...entry,
      term: normalizedTerm,
      length: normalizedTerm.length,
    };
  });
}

/**
 * Get all words across all categories (useful for testing)
 */
export function getAllWords(): WordEntry[] {
  return Object.values(CATEGORY_WORDLIST_MAP)
    .flat()
    .map(entry => {
      const normalizedTerm = normalizeUmlauts(entry.term.toUpperCase());
      return {
        ...entry,
        term: normalizedTerm,
        length: normalizedTerm.length,
      };
    });
}

/**
 * Get words by length from a category
 */
export function getWordsByLength(category: Category, length: number): WordEntry[] {
  const words = getWordlistForCategory(category);
  return words.filter(word => word.term.length === length);
}

/**
 * Character normalization rules for German crosswords
 * - All uppercase
 * - Ä → AE, Ö → OE, Ü → UE
 * - ß → SS (if present)
 */
export function normalizeWord(word: string): string {
  return normalizeUmlauts(word.toUpperCase());
}

/**
 * Validate if a word contains only allowed characters
 * Allowed: A-Z only (umlauts already converted)
 */
export function isValidWord(word: string): boolean {
  const normalized = normalizeWord(word);
  return /^[A-ZÄÖÜ]+$/.test(normalized);
}
