/**
 * Daily puzzle generator
 * Generates deterministic crossword puzzles based on date and category
 */

import { PuzzleDefinition, WordSlot, Direction, Category } from '../types';
import { SeededRandom } from './prng';
import { getDateSeed } from '../../utils/dateUtils';
import { getWordlistForCategory, getWordsByLength } from '../wordlistLoader';
import {
  DEFAULT_CONSTRAINTS,
  createEmptyGrid,
  placeWord,
  findValidPositions,
  numberGrid,
  markUnusedCellsBlack,
} from './gridBuilder';

export interface GeneratorConfig {
  maxRetries: number;
  timeoutMs: number;
}

export const DEFAULT_CONFIG: GeneratorConfig = {
  maxRetries: 10,
  timeoutMs: 5000, // 5 seconds max per attempt
};

/**
 * Generate a daily puzzle for given date and category
 */
export function generateDailyPuzzle(
  dateKey: string,
  category: Category,
  config: GeneratorConfig = DEFAULT_CONFIG
): PuzzleDefinition {
  const seed = getDateSeed(dateKey, category);
  
  console.log(`Generating puzzle for ${dateKey}, category: ${category}, seed: ${seed}`);
  
  for (let attempt = 0; attempt < config.maxRetries; attempt++) {
    try {
      // Use attempt number in seed for different tries
      const attemptSeed = seed + attempt * 1000;
      const puzzle = generatePuzzle(dateKey, category, attemptSeed);
      
      if (puzzle) {
        console.log(`✅ Puzzle generated successfully on attempt ${attempt + 1}`);
        return puzzle;
      }
    } catch (error) {
      console.warn(`Attempt ${attempt + 1} failed:`, error);
    }
  }

  throw new Error(
    `Failed to generate puzzle after ${config.maxRetries} attempts.\n` +
    `Category: ${category}\n` +
    `Date: ${dateKey}\n` +
    `This may indicate:\n` +
    `1. Not enough words in this category for 15x15 grid\n` +
    `2. Need to adjust generation constraints\n` +
    `3. Consider adding more words to the wordlist\n` +
    `Please report this issue with the date and category.`
  );
}

/**
 * Generate a single puzzle attempt
 */
function generatePuzzle(
  dateKey: string,
  category: Category,
  seed: number
): PuzzleDefinition | null {
  const rng = new SeededRandom(seed);
  const constraints = DEFAULT_CONSTRAINTS;
  
  // Get wordlist
  const allWords = getWordlistForCategory(category);
  if (allWords.length < 50) {
    throw new Error(`Not enough words in category ${category} (${allWords.length} words)`);
  }

  // Initialize grid
  const grid = createEmptyGrid(constraints.rows, constraints.cols);
  const placedWords: WordSlot[] = [];
  let wordNumber = 1;

  // Strategy: Place words iteratively
  // Start with longer words, then fill in shorter ones
  
  const targetWordCount = constraints.targetWordCount;
  const maxIterations = targetWordCount * 20; // More iterations for better fill
  let iterations = 0;

  while (placedWords.length < targetWordCount && iterations < maxIterations) {
    iterations++;

    // Decide word length (prefer shorter-medium length: 3-7)
    const lengthWeights = [
      { length: 3, weight: 0.2 },
      { length: 4, weight: 0.25 },
      { length: 5, weight: 0.2 },
      { length: 6, weight: 0.15 },
      { length: 7, weight: 0.1 },
      { length: 8, weight: 0.05 },
      { length: 9, weight: 0.03 },
      { length: 10, weight: 0.015 },
      { length: 11, weight: 0.005 },
    ];

    const randomWeight = rng.next();
    let cumulativeWeight = 0;
    let targetLength = 5;

    for (const { length, weight } of lengthWeights) {
      cumulativeWeight += weight;
      if (randomWeight <= cumulativeWeight) {
        targetLength = length;
        break;
      }
    }

    // Get words of this length
    const candidateWords = getWordsByLength(category, targetLength);
    if (candidateWords.length === 0) continue;

    // Shuffle and try words
    const shuffledWords = rng.shuffle(candidateWords);

    for (const wordEntry of shuffledWords.slice(0, 20)) { // Try up to 20 words
      // Try both directions
      const directions: Direction[] = rng.nextBoolean() 
        ? ['across', 'down'] 
        : ['down', 'across'];

      for (const direction of directions) {
        const validPositions = findValidPositions(
          grid,
          direction,
          wordEntry.term.length,
          wordEntry.term
        );

        if (validPositions.length > 0) {
          // Pick random valid position
          const position = rng.pick(validPositions);

          const slot: WordSlot = {
            id: `word_${placedWords.length + 1}`,
            position,
            direction,
            length: wordEntry.term.length,
            wordEntry,
            number: wordNumber,
          };

          placeWord(grid, slot);
          placedWords.push(slot);
          
          // Success, break out of word loop
          break;
        }
      }

      // If we placed a word, break out of candidate loop
      if (placedWords.length > 0 && 
          placedWords[placedWords.length - 1].wordEntry === wordEntry) {
        break;
      }
    }
  }

  // Check if we have enough words
  if (placedWords.length < 40) {
    console.warn(`Only placed ${placedWords.length} words, retrying...`);
    return null;
  }

  // Number the grid
  numberGrid(grid, placedWords);

  // Mark unused cells as black
  markUnusedCellsBlack(grid);

  const puzzle: PuzzleDefinition = {
    date: dateKey,
    category,
    rows: constraints.rows,
    cols: constraints.cols,
    grid,
    words: placedWords,
    solutionWord: '', // No solution word in classic crosswords
    seed,
  };

  console.log(`Generated puzzle with ${placedWords.length} words`);
  
  return puzzle;
}

/**
 * Validate a puzzle definition
 */
export function validatePuzzle(puzzle: PuzzleDefinition): boolean {
  // Check grid dimensions
  if (puzzle.grid.length !== puzzle.rows) return false;
  if (puzzle.grid[0].length !== puzzle.cols) return false;

  // Check word count
  if (puzzle.words.length < 20) return false;

  // Check solution word length
  if (puzzle.solutionWord.length !== 8) return false;

  // Check that all cells are valid
  for (const row of puzzle.grid) {
    for (const cell of row) {
      if (cell.correctLetter && !/^[A-ZÄÖÜ]$/.test(cell.correctLetter)) {
        return false;
      }
    }
  }

  return true;
}
