/**
 * Core type definitions for chrüzwiis crossword puzzle
 */

export type Direction = 'across' | 'down';

export type Category = 'allgemein' | 'kunst-kultur' | 'natur-umwelt' | 'technologie-medien';

export interface Position {
  row: number;
  col: number;
}

export interface WordEntry {
  /** The answer word (uppercase, German characters allowed) */
  term: string;
  /** The clue text */
  clue: string;
  /** Word length (computed from term) */
  length: number;
  /** Difficulty level */
  difficulty: 'leicht' | 'mittel' | 'schwer';
  /** Tags for categorization */
  tags: string[];
}

export interface WordSlot {
  /** Unique identifier for this word slot */
  id: string;
  /** Starting position in grid */
  position: Position;
  /** Direction of word */
  direction: Direction;
  /** Length of word */
  length: number;
  /** The word entry used for this slot */
  wordEntry: WordEntry;
  /** Number label (e.g., "1", "2") */
  number: number;
}

export interface Cell {
  /** Position in grid */
  position: Position;
  /** Is this a black/blocked cell? */
  isBlack: boolean;
  /** Number label (if word starts here) */
  number?: number;
  /** User's input letter (uppercase) */
  userLetter?: string;
  /** Correct letter for this cell */
  correctLetter?: string;
  /** Is this cell part of the solution word? */
  isSolutionCell: boolean;
  /** Solution word index (0-7) if isSolutionCell */
  solutionIndex?: number;
  /** Word IDs that use this cell */
  wordIds: string[];
}

export interface PuzzleDefinition {
  /** Date key (YYYYMMDD) */
  date: string;
  /** Category for this puzzle */
  category: Category;
  /** Grid dimensions */
  rows: number;
  cols: number;
  /** 2D array of cells */
  grid: Cell[][];
  /** All word slots in puzzle */
  words: WordSlot[];
  /** The 8-letter solution word */
  solutionWord: string;
  /** Seed used for generation (for reproducibility) */
  seed: number;
}

export interface ValidationState {
  /** Map of word ID to validation status per cell */
  wordValidation: Map<string, boolean[]>;
  /** Overall puzzle completion percentage */
  completionPercent: number;
  /** Is puzzle fully solved? */
  isSolved: boolean;
}

export interface PuzzleState {
  /** The puzzle definition */
  puzzle: PuzzleDefinition;
  /** User's current grid state */
  userGrid: Cell[][];
  /** Validation state */
  validation: ValidationState;
  /** Currently selected cell */
  selectedCell: Position | null;
  /** Current word direction */
  selectedDirection: Direction;
}
