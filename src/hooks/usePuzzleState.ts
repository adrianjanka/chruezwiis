/**
 * Custom hook for managing puzzle state
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { PuzzleDefinition, Position, Direction, Cell } from '../core/types';
import { loadPuzzleState, savePuzzleState } from '../utils/storageUtils';

export interface PuzzleStateHook {
  userGrid: Cell[][];
  selectedCell: Position | null;
  selectedDirection: Direction;
  setSelectedCell: (pos: Position | null) => void;
  setSelectedDirection: (dir: Direction) => void;
  setUserLetter: (pos: Position, letter: string) => void;
  clearUserLetter: (pos: Position) => void;
  getSolutionLetters: () => (string | undefined)[];
  loadedFromStorage: boolean;
  autoCompletePuzzle: () => void;
}

export function usePuzzleState(
  puzzle: PuzzleDefinition | null,
  validationMap?: Map<string, 'correct' | 'incorrect'>,
  isSolved?: boolean
): PuzzleStateHook {
  // Initialize user grid as a copy of puzzle grid
  const [userGrid, setUserGrid] = useState<Cell[][]>([]);
  const [loadedFromStorage, setLoadedFromStorage] = useState(false);

  const [selectedCell, setSelectedCell] = useState<Position | null>(null);
  const [selectedDirection, setSelectedDirection] = useState<Direction>('across');

  // Debounce timer for saving to localStorage
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Update user grid when puzzle changes (with localStorage restore)
  useEffect(() => {
    if (!puzzle || !puzzle.grid) {
      setUserGrid([]);
      setLoadedFromStorage(false);
      return;
    }
    
    // Try to restore from localStorage
    const stored = loadPuzzleState(puzzle.date, puzzle.category);
    
    if (stored && stored.userGrid) {
      // Validate that stored grid matches puzzle structure
      if (stored.userGrid.length === puzzle.grid.length &&
          stored.userGrid[0]?.length === puzzle.grid[0]?.length) {
        
        // Merge stored userLetters into puzzle grid
        const restoredGrid = puzzle.grid.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            const storedCell = stored.userGrid[rowIdx]?.[colIdx];
            return {
              ...cell,
              userLetter: storedCell?.userLetter,
            };
          })
        );
        
        setUserGrid(restoredGrid);
        setLoadedFromStorage(true);
        console.log(`✅ Restored puzzle state for ${puzzle.date} / ${puzzle.category}`);
        return;
      }
    }
    
    // No valid stored state, initialize fresh
    setUserGrid(
      puzzle.grid.map(row => 
        row.map(cell => ({ ...cell, userLetter: undefined }))
      )
    );
    setLoadedFromStorage(false);
  }, [puzzle]);

  // Debounced save to localStorage
  const debouncedSave = useCallback(() => {
    if (!puzzle) return;
    
    // Clear existing timer
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    
    // Set new timer
    saveTimerRef.current = setTimeout(() => {
      // Convert validationMap to plain object for serialization
      const validationObj: Record<string, 'correct' | 'incorrect'> = {};
      if (validationMap) {
        validationMap.forEach((value, key) => {
          validationObj[key] = value;
        });
      }
      
      savePuzzleState(puzzle.date, puzzle.category, {
        userGrid,
        validationMap: validationObj,
        isSolved: isSolved || false,
      });
    }, 300); // 300ms debounce
  }, [puzzle, userGrid, validationMap, isSolved]);

  // Set a letter in the user grid
  const setUserLetter = useCallback((pos: Position, letter: string) => {
    setUserGrid(prev => {
      const newGrid = prev.map(row => row.map(cell => ({ ...cell })));
      if (pos.row >= 0 && pos.row < newGrid.length && 
          pos.col >= 0 && pos.col < newGrid[0].length) {
        newGrid[pos.row][pos.col].userLetter = letter.toUpperCase();
      }
      return newGrid;
    });
    debouncedSave();
  }, [debouncedSave]);

  // Clear a letter from the user grid
  const clearUserLetter = useCallback((pos: Position) => {
    setUserGrid(prev => {
      const newGrid = prev.map(row => row.map(cell => ({ ...cell })));
      if (pos.row >= 0 && pos.row < newGrid.length && 
          pos.col >= 0 && pos.col < newGrid[0].length) {
        newGrid[pos.row][pos.col].userLetter = undefined;
      }
      return newGrid;
    });
    debouncedSave();
  }, [debouncedSave]);

  // Get solution word letters from user grid
  const getSolutionLetters = useCallback((): (string | undefined)[] => {
    if (!puzzle) return [];
    
    const solutionCells: { letter: string | undefined; index: number }[] = [];
    
    for (const row of userGrid) {
      for (const cell of row) {
        if (cell.isSolutionCell && cell.solutionIndex !== undefined) {
          solutionCells.push({
            letter: cell.userLetter,
            index: cell.solutionIndex,
          });
        }
      }
    }

    // Sort by index and return letters
    solutionCells.sort((a, b) => a.index - b.index);
    return solutionCells.map(sc => sc.letter);
  }, [puzzle, userGrid]);

  // DEBUG: Auto-complete the entire puzzle with correct answers
  const autoCompletePuzzle = useCallback(() => {
    if (!puzzle) return;
    
    setUserGrid(prev => {
      const newGrid = prev.map(row => row.map(cell => ({ ...cell })));
      
      // Fill in all correct letters
      for (let row = 0; row < newGrid.length; row++) {
        for (let col = 0; col < newGrid[row].length; col++) {
          const cell = newGrid[row][col];
          if (!cell.isBlack && cell.correctLetter) {
            cell.userLetter = cell.correctLetter;
          }
        }
      }
      
      return newGrid;
    });
    
    debouncedSave();
    console.log('🔧 DEBUG: Auto-completed puzzle');
  }, [puzzle, debouncedSave]);

  return {
    userGrid,
    selectedCell,
    selectedDirection,
    setSelectedCell,
    setSelectedDirection,
    setUserLetter,
    clearUserLetter,
    getSolutionLetters,
    loadedFromStorage,
    autoCompletePuzzle,
  };
}
