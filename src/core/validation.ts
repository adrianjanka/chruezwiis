/**
 * Validation logic for crossword answers
 */

import { Cell, WordSlot, PuzzleDefinition } from './types';

export interface CellValidation {
  row: number;
  col: number;
  isCorrect: boolean;
  letter: string;
}

export interface WordValidation {
  wordId: string;
  isComplete: boolean;
  isCorrect: boolean;
  cells: CellValidation[];
}

/**
 * Check if a word is completely filled
 */
export function isWordComplete(
  _puzzle: PuzzleDefinition,
  word: WordSlot,
  userGrid: Cell[][]
): boolean {
  const { position, direction, length } = word;
  
  for (let i = 0; i < length; i++) {
    const cellPos = direction === 'across'
      ? { row: position.row, col: position.col + i }
      : { row: position.row + i, col: position.col };
    
    const cell = userGrid[cellPos.row]?.[cellPos.col];
    if (!cell || !cell.userLetter) {
      return false;
    }
  }
  
  return true;
}

/**
 * Validate a word and return validation results for each cell
 */
export function validateWord(
  puzzle: PuzzleDefinition,
  word: WordSlot,
  userGrid: Cell[][]
): WordValidation {
  const { position, direction, length, wordEntry } = word;
  const cells: CellValidation[] = [];
  let allCorrect = true;
  
  for (let i = 0; i < length; i++) {
    const cellPos = direction === 'across'
      ? { row: position.row, col: position.col + i }
      : { row: position.row + i, col: position.col };
    
    const cell = userGrid[cellPos.row]?.[cellPos.col];
    const correctLetter = wordEntry.term[i];
    const userLetter = cell?.userLetter || '';
    const isCorrect = userLetter === correctLetter;
    
    if (!isCorrect) {
      allCorrect = false;
    }
    
    cells.push({
      row: cellPos.row,
      col: cellPos.col,
      isCorrect,
      letter: userLetter,
    });
  }
  
  const isComplete = isWordComplete(puzzle, word, userGrid);
  
  return {
    wordId: word.id,
    isComplete,
    isCorrect: allCorrect && isComplete,
    cells,
  };
}

/**
 * Get validation state for all words in puzzle
 */
export function validatePuzzle(
  puzzle: PuzzleDefinition,
  userGrid: Cell[][]
): WordValidation[] {
  return puzzle.words.map(word => validateWord(puzzle, word, userGrid));
}

/**
 * Check if entire puzzle is solved
 */
export function isPuzzleSolved(
  puzzle: PuzzleDefinition,
  userGrid: Cell[][]
): boolean {
  const validations = validatePuzzle(puzzle, userGrid);
  return validations.every(v => v.isCorrect);
}

/**
 * Get words that contain a specific cell
 */
export function getWordsAtCell(
  puzzle: PuzzleDefinition,
  position: { row: number; col: number }
): WordSlot[] {
  return puzzle.words.filter(word => {
    const { position: wordPos, direction, length } = word;
    
    for (let i = 0; i < length; i++) {
      const cellPos = direction === 'across'
        ? { row: wordPos.row, col: wordPos.col + i }
        : { row: wordPos.row + i, col: wordPos.col };
      
      if (cellPos.row === position.row && cellPos.col === position.col) {
        return true;
      }
    }
    
    return false;
  });
}
