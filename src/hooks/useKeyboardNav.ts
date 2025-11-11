/**
 * Keyboard navigation hook for crossword grid
 */

import { useEffect, useCallback } from 'react';
import { Position, Direction, PuzzleDefinition } from '../core/types';

interface UseKeyboardNavProps {
  puzzle: PuzzleDefinition | null;
  selectedCell: Position | null;
  selectedDirection: Direction;
  setSelectedCell: (pos: Position | null) => void;
  setSelectedDirection: (dir: Direction) => void;
  setUserLetter: (pos: Position, letter: string) => void;
  clearUserLetter: (pos: Position) => void;
  onValidateWord?: (wordId: string) => void;
}

export function useKeyboardNav({
  puzzle,
  selectedCell,
  selectedDirection,
  setSelectedCell,
  setSelectedDirection,
  setUserLetter,
  clearUserLetter,
}: UseKeyboardNavProps) {
  
  // Find next valid cell in direction
  const findNextCell = useCallback((pos: Position, direction: Direction, steps: number = 1): Position | null => {
    if (!puzzle) return null;
    
    const { grid } = puzzle;
    let newRow = pos.row;
    let newCol = pos.col;

    for (let i = 0; i < steps; i++) {
      if (direction === 'across') {
        newCol += 1;
      } else {
        newRow += 1;
      }

      // Check bounds
      if (newRow < 0 || newRow >= grid.length || newCol < 0 || newCol >= grid[0].length) {
        return null;
      }

      const cell = grid[newRow][newCol];
      
      // Skip black cells
      if (cell.isBlack) {
        return null;
      }
    }

    return { row: newRow, col: newCol };
  }, [puzzle]);

  // Find previous valid cell in direction
  const findPrevCell = useCallback((pos: Position, direction: Direction): Position | null => {
    if (!puzzle) return null;
    
    const { grid } = puzzle;
    let newRow = pos.row;
    let newCol = pos.col;

    if (direction === 'across') {
      newCol -= 1;
    } else {
      newRow -= 1;
    }

    // Check bounds
    if (newRow < 0 || newRow >= grid.length || newCol < 0 || newCol >= grid[0].length) {
      return null;
    }

    const cell = grid[newRow][newCol];
    
    // Skip black cells
    if (cell.isBlack) {
      return null;
    }

    return { row: newRow, col: newCol };
  }, [puzzle]);

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!selectedCell || !puzzle) return;

    // Arrow keys - navigation
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || 
        e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      
      let newPos: Position | null = null;
      
      if (e.key === 'ArrowRight') {
        newPos = findNextCell(selectedCell, 'across');
      } else if (e.key === 'ArrowLeft') {
        newPos = findPrevCell(selectedCell, 'across');
      } else if (e.key === 'ArrowDown') {
        newPos = findNextCell(selectedCell, 'down');
      } else if (e.key === 'ArrowUp') {
        newPos = findPrevCell(selectedCell, 'down');
      }

      if (newPos) {
        setSelectedCell(newPos);
      }
      return;
    }

    // Backspace - delete in direction starting with current cell
    if (e.key === 'Backspace') {
      e.preventDefault();
      
      // Delete current cell's letter
      clearUserLetter(selectedCell);
      
      // Move to previous cell in the current direction
      const prevPos = findPrevCell(selectedCell, selectedDirection);
      if (prevPos) {
        setSelectedCell(prevPos);
      }
      
      return;
    }

    // Letter keys - input
    if (/^[a-zA-ZäöüÄÖÜ]$/.test(e.key)) {
      e.preventDefault();
      
      // Map umlauts to their two-letter equivalents
      let letter = e.key.toUpperCase();
      if (letter === 'Ä') letter = 'AE';
      else if (letter === 'Ö') letter = 'OE';
      else if (letter === 'Ü') letter = 'UE';
      
      setUserLetter(selectedCell, letter);
      
      // Auto-advance to next cell
      const nextPos = findNextCell(selectedCell, selectedDirection);
      if (nextPos) {
        setSelectedCell(nextPos);
      }
      
      return;
    }

    // Space - toggle direction
    if (e.key === ' ') {
      e.preventDefault();
      setSelectedDirection(selectedDirection === 'across' ? 'down' : 'across');
      return;
    }
  }, [
    selectedCell,
    selectedDirection,
    puzzle,
    setSelectedCell,
    setSelectedDirection,
    setUserLetter,
    clearUserLetter,
    findNextCell,
    findPrevCell,
  ]);

  // Attach keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
