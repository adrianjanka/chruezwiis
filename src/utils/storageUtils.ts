/**
 * localStorage utilities for puzzle state persistence
 */

import { Cell } from '../core/types';
import { getCurrentDateKey } from './dateUtils';

const STORAGE_PREFIX = 'chruezwiis_puzzle_';
const MAX_AGE_DAYS = 7;

export interface PersistedPuzzleState {
  userGrid: Cell[][];
  validationMap: Record<string, 'correct' | 'incorrect'>;
  isSolved: boolean;
  lastUpdated: string;
}

/**
 * Generate storage key for a specific date and category
 */
export function getStorageKey(dateKey: string, category: string): string {
  return `${STORAGE_PREFIX}${dateKey}_${category}`;
}

/**
 * Save puzzle state to localStorage
 */
export function savePuzzleState(
  dateKey: string,
  category: string,
  state: Omit<PersistedPuzzleState, 'lastUpdated'>
): void {
  try {
    const key = getStorageKey(dateKey, category);
    const data: PersistedPuzzleState = {
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save puzzle state:', error);
  }
}

/**
 * Load puzzle state from localStorage
 */
export function loadPuzzleState(
  dateKey: string,
  category: string
): PersistedPuzzleState | null {
  try {
    const key = getStorageKey(dateKey, category);
    const stored = localStorage.getItem(key);
    
    if (!stored) return null;
    
    const data = JSON.parse(stored) as PersistedPuzzleState;
    return data;
  } catch (error) {
    console.error('Failed to load puzzle state:', error);
    return null;
  }
}

/**
 * Clear puzzle state for a specific date and category
 */
export function clearPuzzleState(dateKey: string, category: string): void {
  try {
    const key = getStorageKey(dateKey, category);
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to clear puzzle state:', error);
  }
}

/**
 * Clean up old puzzle states (older than MAX_AGE_DAYS)
 */
export function cleanupOldPuzzleStates(): void {
  try {
    const now = new Date();
    const keysToRemove: string[] = [];
    
    // Iterate through all localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      
      // Extract date from key: chruezwiis_puzzle_{YYYYMMDD}_{category}
      const match = key.match(/chruezwiis_puzzle_(\d{8})_/);
      if (!match) continue;
      
      const dateKey = match[1];
      const year = parseInt(dateKey.substring(0, 4), 10);
      const month = parseInt(dateKey.substring(4, 6), 10) - 1;
      const day = parseInt(dateKey.substring(6, 8), 10);
      const puzzleDate = new Date(year, month, day);
      
      // Calculate age in days
      const ageInDays = (now.getTime() - puzzleDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (ageInDays > MAX_AGE_DAYS) {
        keysToRemove.push(key);
      }
    }
    
    // Remove old keys
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
      console.log(`Cleaned up old puzzle state: ${key}`);
    });
    
    if (keysToRemove.length > 0) {
      console.log(`✅ Cleaned up ${keysToRemove.length} old puzzle state(s)`);
    }
  } catch (error) {
    console.error('Failed to cleanup old puzzle states:', error);
  }
}

/**
 * Check if a puzzle state exists for today
 */
export function hasTodaysPuzzleState(category: string): boolean {
  const dateKey = getCurrentDateKey();
  const stored = loadPuzzleState(dateKey, category);
  return stored !== null;
}

/**
 * Get all stored puzzle states for today (across all categories)
 */
export function getTodaysProgress(): Array<{
  category: string;
  isSolved: boolean;
  lastUpdated: string;
}> {
  const dateKey = getCurrentDateKey();
  const results: Array<{
    category: string;
    isSolved: boolean;
    lastUpdated: string;
  }> = [];
  
  try {
    const todayPrefix = `${STORAGE_PREFIX}${dateKey}_`;
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(todayPrefix)) continue;
      
      const category = key.replace(todayPrefix, '');
      const stored = localStorage.getItem(key);
      
      if (stored) {
        const data = JSON.parse(stored) as PersistedPuzzleState;
        results.push({
          category,
          isSolved: data.isSolved,
          lastUpdated: data.lastUpdated,
        });
      }
    }
  } catch (error) {
    console.error('Failed to get today\'s progress:', error);
  }
  
  return results;
}

/**
 * Check if a specific category puzzle is solved today
 */
export function isCategorySolved(category: string): boolean {
  const dateKey = getCurrentDateKey();
  const stored = loadPuzzleState(dateKey, category);
  return stored?.isSolved || false;
}
