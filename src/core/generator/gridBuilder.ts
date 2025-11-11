/**
 * Crossword grid builder
 * Generates a valid 15x15 crossword grid with medium density
 */

import { Cell, Position, WordSlot, Direction } from '../types';
import { SeededRandom } from './prng';

export interface GridConstraints {
  rows: number;
  cols: number;
  minWordLength: number;
  maxWordLength: number;
  targetWordCount: number;
  maxBlackCells: number;
}

export const DEFAULT_CONSTRAINTS: GridConstraints = {
  rows: 15,
  cols: 15,
  minWordLength: 3,
  maxWordLength: 15,
  targetWordCount: 70, // NYT-style density: 60-80 words
  maxBlackCells: 50, // ~22% black cells (NYT standard)
};

/**
 * Initialize empty grid with all white cells
 */
export function createEmptyGrid(rows: number, cols: number): Cell[][] {
  const grid: Cell[][] = [];
  
  for (let row = 0; row < rows; row++) {
    grid[row] = [];
    for (let col = 0; col < cols; col++) {
      grid[row][col] = {
        position: { row, col },
        isBlack: false,
        userLetter: undefined,
        correctLetter: undefined,
        isSolutionCell: false,
        solutionIndex: undefined,
        wordIds: [],
      };
    }
  }
  
  return grid;
}

/**
 * Check if position is within grid bounds
 */
export function isInBounds(pos: Position, rows: number, cols: number): boolean {
  return pos.row >= 0 && pos.row < rows && pos.col >= 0 && pos.col < cols;
}

/**
 * Get cell at position (with bounds checking)
 */
export function getCell(grid: Cell[][], pos: Position): Cell | null {
  if (!isInBounds(pos, grid.length, grid[0].length)) return null;
  return grid[pos.row][pos.col];
}

/**
 * Set cell at position
 */
export function setCell(grid: Cell[][], pos: Position, cell: Cell): void {
  if (!isInBounds(pos, grid.length, grid[0].length)) return;
  grid[pos.row][pos.col] = cell;
}

/**
 * Check if a word can be placed at position in given direction
 */
export function canPlaceWord(
  grid: Cell[][],
  pos: Position,
  direction: Direction,
  length: number,
  word: string
): boolean {
  const { row, col } = pos;
  const rows = grid.length;
  const cols = grid[0].length;

  // Check bounds
  if (direction === 'across') {
    if (col + length > cols) return false;
  } else {
    if (row + length > rows) return false;
  }

  // Check each cell
  for (let i = 0; i < length; i++) {
    const cellPos: Position = 
      direction === 'across' 
        ? { row, col: col + i }
        : { row: row + i, col };
    
    const cell = getCell(grid, cellPos);
    if (!cell) return false;
    
    // Cell must be white (not black)
    if (cell.isBlack) return false;
    
    // If cell has a letter, it must match (allows intersections)
    if (cell.correctLetter && cell.correctLetter !== word[i]) {
      return false;
    }
  }

  // Check that word is isolated (not touching parallel words)
  // Check before start
  const beforePos: Position = 
    direction === 'across'
      ? { row, col: col - 1 }
      : { row: row - 1, col };
  const beforeCell = getCell(grid, beforePos);
  if (beforeCell && !beforeCell.isBlack && beforeCell.correctLetter) {
    return false;
  }

  // Check after end
  const afterPos: Position = 
    direction === 'across'
      ? { row, col: col + length }
      : { row: row + length, col };
  const afterCell = getCell(grid, afterPos);
  if (afterCell && !afterCell.isBlack && afterCell.correctLetter) {
    return false;
  }

  return true;
}

/**
 * Place a word on the grid (classic crossword - no clue cells)
 */
export function placeWord(
  grid: Cell[][],
  slot: WordSlot
): void {
  const { position, direction, wordEntry } = slot;
  const word = wordEntry.term;
  
  // Place word letters starting from position
  for (let i = 0; i < word.length; i++) {
    const cellPos: Position = 
      direction === 'across'
        ? { row: position.row, col: position.col + i }
        : { row: position.row + i, col: position.col };
    
    const cell = getCell(grid, cellPos);
    if (cell) {
      cell.correctLetter = word[i];
      cell.wordIds.push(slot.id);
    }
  }
}

/**
 * Find all valid positions for placing a word of given length
 */
export function findValidPositions(
  grid: Cell[][],
  direction: Direction,
  length: number,
  word: string
): Position[] {
  const positions: Position[] = [];
  const rows = grid.length;
  const cols = grid[0].length;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const pos = { row, col };
      if (canPlaceWord(grid, pos, direction, length, word)) {
        positions.push(pos);
      }
    }
  }

  return positions;
}

/**
 * Count how many cells are filled in the grid
 */
export function countFilledCells(grid: Cell[][]): number {
  let count = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell.correctLetter || cell.isBlack) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Get all empty white cells
 */
export function getEmptyCells(grid: Cell[][]): Position[] {
  const positions: Position[] = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      const cell = grid[row][col];
      if (!cell.isBlack && !cell.correctLetter) {
        positions.push({ row, col });
      }
    }
  }
  return positions;
}

/**
 * Mark solution cells (8 random filled cells)
 */
export function markSolutionCells(grid: Cell[][], rng: SeededRandom): string {
  const filledPositions: Position[] = [];
  
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      const cell = grid[row][col];
      if (cell.correctLetter && !cell.isBlack) {
        filledPositions.push({ row, col });
      }
    }
  }

  // Pick up to 8 random positions (or fewer if not enough cells)
  const targetCount = Math.min(8, filledPositions.length);
  const solutionPositions = rng.pickN(filledPositions, targetCount);
  let solutionWord = '';
  let actualIndex = 0;

  solutionPositions.forEach((pos) => {
    const cell = getCell(grid, pos);
    if (cell && cell.correctLetter) {
      cell.isSolutionCell = true;
      cell.solutionIndex = actualIndex;
      solutionWord += cell.correctLetter;
      actualIndex++;
    }
  });

  return solutionWord;
}

/**
 * Mark all unused cells (cells without correctLetter) as black
 */
export function markUnusedCellsBlack(grid: Cell[][]): void {
  for (const row of grid) {
    for (const cell of row) {
      // If the cell has no letter and is not already black, make it black
      if (!cell.correctLetter && !cell.isBlack) {
        cell.isBlack = true;
      }
    }
  }
}

/**
 * Number the grid (assign numbers to word start cells)
 */
export function numberGrid(grid: Cell[][], words: WordSlot[]): void {
  // Reset all numbers
  for (const row of grid) {
    for (const cell of row) {
      cell.number = undefined;
    }
  }

  // Group words by starting position
  const positionMap = new Map<string, number>();
  let nextNumber = 1;

  // Sort words by position (top to bottom, left to right)
  const sortedWords = [...words].sort((a, b) => {
    if (a.position.row !== b.position.row) {
      return a.position.row - b.position.row;
    }
    return a.position.col - b.position.col;
  });

  for (const word of sortedWords) {
    const key = `${word.position.row},${word.position.col}`;
    
    if (!positionMap.has(key)) {
      positionMap.set(key, nextNumber);
      word.number = nextNumber;
      
      const cell = getCell(grid, word.position);
      if (cell) {
        cell.number = nextNumber;
      }
      
      nextNumber++;
    } else {
      word.number = positionMap.get(key)!;
    }
  }
}
