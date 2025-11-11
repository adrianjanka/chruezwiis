import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Category, PuzzleDefinition, Position } from '../core/types';
import CategoryPills from '../components/ui/CategoryPills';
import Grid from '../components/crossword/Grid';
import CluesList from '../components/crossword/CluesList';
import { generateDailyPuzzle } from '../core/generator/dailyPuzzle';
import { getCurrentDateKey } from '../utils/dateUtils';
import { usePuzzleState } from '../hooks/usePuzzleState';
import { useKeyboardNav } from '../hooks/useKeyboardNav';
import { validateWord, getWordsAtCell, isPuzzleSolved } from '../core/validation';
import { loadPuzzleState, savePuzzleState, clearPuzzleState } from '../utils/storageUtils';
import styles from './CrosswordPage.module.css';

const VALID_CATEGORIES: Category[] = ['allgemein', 'kunst-kultur', 'natur-umwelt', 'technologie-medien'];

function CrosswordPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize category from URL or default to 'allgemein'
  const getCategoryFromUrl = (): Category => {
    const categoryParam = searchParams.get('category');
    if (categoryParam && VALID_CATEGORIES.includes(categoryParam as Category)) {
      return categoryParam as Category;
    }
    return 'allgemein';
  };
  
  const [selectedCategory, setSelectedCategory] = useState<Category>(getCategoryFromUrl());
  const [puzzle, setPuzzle] = useState<PuzzleDefinition | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [validationMap, setValidationMap] = useState<Map<string, 'correct' | 'incorrect'>>(new Map());
  const [animatingCells, setAnimatingCells] = useState<Map<string, 'correct' | 'incorrect'>>(new Map());
  const [isSolved, setIsSolved] = useState(false);
  const [completedWordIds, setCompletedWordIds] = useState<Set<string>>(new Set());

  const puzzleState = usePuzzleState(puzzle, validationMap, isSolved);

  // Update URL when category changes
  const handleCategoryChange = useCallback((category: Category) => {
    setSelectedCategory(category);
    setSearchParams({ category });
  }, [setSearchParams]);

  // Sync category with URL params when user uses browser back/forward
  useEffect(() => {
    const urlCategory = getCategoryFromUrl();
    if (urlCategory !== selectedCategory) {
      setSelectedCategory(urlCategory);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  // Validate words when user grid changes
  useEffect(() => {
    if (!puzzle || puzzleState.userGrid.length === 0) return;

    // Get words to validate based on selected cell or validate all if needed
    const wordsToValidate = puzzleState.selectedCell 
      ? getWordsAtCell(puzzle, puzzleState.selectedCell)
      : [];
    
    if (wordsToValidate.length === 0 && !puzzleState.selectedCell) return;

    const newAnimatingCells = new Map<string, 'correct' | 'incorrect'>();
    const validationUpdates = new Map<string, 'correct' | 'incorrect'>();
    const newCompletedWords = new Set<string>(completedWordIds);

    // Validate only the words at the current cell
    wordsToValidate.forEach(word => {
      const validation = validateWord(puzzle, word, puzzleState.userGrid);
      
      // Only show validation if word is complete
      if (validation.isComplete) {
        // Determine if any letters are correct
        const hasAnyCorrect = validation.cells.some(cell => cell.isCorrect);
        
        // Check if the entire word is correct
        const isWholeWordCorrect = validation.isCorrect;
        
        // Update completed words set
        if (isWholeWordCorrect) {
          newCompletedWords.add(word.id);
        } else {
          newCompletedWords.delete(word.id);
        }
        
        validation.cells.forEach(cell => {
          const key = `${cell.row},${cell.col}`;
          const validationState = cell.isCorrect ? 'correct' : 'incorrect';
          
          // Store validation update
          validationUpdates.set(key, validationState);
          
          // Animate every completed word
          // If the whole word is correct OR at least one letter is correct, show green for correct cells
          // If a specific cell is correct, animate it green
          // If all cells are wrong, animate all cells red
          if (cell.isCorrect) {
            newAnimatingCells.set(key, 'correct');
          } else if (!hasAnyCorrect) {
            // Only animate incorrect cells red if NO letters are correct
            newAnimatingCells.set(key, 'incorrect');
          }
        });
      }
    });
    
    // Check if any previously completed words are now incomplete/incorrect
    completedWordIds.forEach(wordId => {
      const word = puzzle.words.find(w => w.id === wordId);
      if (word) {
        const validation = validateWord(puzzle, word, puzzleState.userGrid);
        if (!validation.isComplete || !validation.isCorrect) {
          newCompletedWords.delete(wordId);
        }
      }
    });
    
    // Update completed words state if changed
    if (newCompletedWords.size !== completedWordIds.size || 
        ![...newCompletedWords].every(id => completedWordIds.has(id))) {
      setCompletedWordIds(newCompletedWords);
    }
    
    // Update validation map once with all changes
    if (validationUpdates.size > 0) {
      setValidationMap(prev => {
        const updated = new Map(prev);
        validationUpdates.forEach((value, key) => {
          updated.set(key, value);
        });
        return updated;
      });
    }
    
    // Set animating cells if any
    if (newAnimatingCells.size > 0) {
      setAnimatingCells(newAnimatingCells);
      
      // Clear animations after 500ms
      setTimeout(() => {
        setAnimatingCells(new Map());
      }, 500);
    }
    
    // Check if puzzle is fully solved
    if (isPuzzleSolved(puzzle, puzzleState.userGrid)) {
      setIsSolved(true);
      console.log('🎉 Puzzle solved!');
    }
  }, [puzzle, puzzleState.userGrid, puzzleState.selectedCell, completedWordIds]);

  // Save validation state and isSolved flag when they change
  useEffect(() => {
    if (!puzzle) return;
    
    // Convert validationMap to plain object
    const validationObj: Record<string, 'correct' | 'incorrect'> = {};
    validationMap.forEach((value, key) => {
      validationObj[key] = value;
    });
    
    // Save to localStorage (debounced via setTimeout)
    const timer = setTimeout(() => {
      savePuzzleState(puzzle.date, puzzle.category, {
        userGrid: puzzleState.userGrid,
        validationMap: validationObj,
        isSolved,
      });
    }, 300);
    
    return () => clearTimeout(timer);
  }, [puzzle, validationMap, isSolved, puzzleState.userGrid]);

  // Keyboard navigation
  useKeyboardNav({
    puzzle,
    selectedCell: puzzleState.selectedCell,
    selectedDirection: puzzleState.selectedDirection,
    setSelectedCell: puzzleState.setSelectedCell,
    setSelectedDirection: puzzleState.setSelectedDirection,
    setUserLetter: puzzleState.setUserLetter,
    clearUserLetter: puzzleState.clearUserLetter,
  });

  // Generate puzzle when category changes
  useEffect(() => {
    setLoading(true);
    setError(null);

    try {
      const dateKey = getCurrentDateKey();
      console.log(`Generating puzzle for ${dateKey}, category: ${selectedCategory}`);
      
      const generatedPuzzle = generateDailyPuzzle(dateKey, selectedCategory);
      setPuzzle(generatedPuzzle);
      
      console.log('✅ Puzzle generated:', {
        words: generatedPuzzle.words.length,
        solutionWord: generatedPuzzle.solutionWord,
      });
      
      // Try to restore validation state and isSolved flag from localStorage
      const stored = loadPuzzleState(dateKey, selectedCategory);
      if (stored) {
        // Restore validation map
        if (stored.validationMap) {
          const restoredMap = new Map<string, 'correct' | 'incorrect'>();
          Object.entries(stored.validationMap).forEach(([key, value]) => {
            restoredMap.set(key, value);
          });
          setValidationMap(restoredMap);
          
          // Rebuild completedWordIds from stored user grid
          // We need to validate all words to see which are complete and correct
          const restoredCompletedWords = new Set<string>();
          if (stored.userGrid) {
            generatedPuzzle.words.forEach(word => {
              const validation = validateWord(generatedPuzzle, word, stored.userGrid);
              if (validation.isComplete && validation.isCorrect) {
                restoredCompletedWords.add(word.id);
              }
            });
          }
          setCompletedWordIds(restoredCompletedWords);
        }
        
        // Restore isSolved flag
        setIsSolved(stored.isSolved);
        
        if (stored.isSolved) {
          console.log('✅ Restored completed puzzle');
        }
      } else {
        // No stored data, reset completed words
        setCompletedWordIds(new Set());
      }
    } catch (err) {
      console.error('Failed to generate puzzle:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  const handleCellClick = useCallback((position: Position) => {
    if (!puzzle) return;

    // If clicking the same cell, toggle direction
    if (puzzleState.selectedCell?.row === position.row && 
        puzzleState.selectedCell?.col === position.col) {
      puzzleState.setSelectedDirection(
        puzzleState.selectedDirection === 'across' ? 'down' : 'across'
      );
    } else {
      puzzleState.setSelectedCell(position);
      
      // Auto-select direction based on words at this cell
      const wordsAtCell = getWordsAtCell(puzzle, position);
      if (wordsAtCell.length === 1) {
        puzzleState.setSelectedDirection(wordsAtCell[0].direction);
      }
    }
  }, [puzzle, puzzleState]);

  // DEBUG: Clear progress
  const handleClearProgress = useCallback(() => {
    if (!puzzle) return;
    
    if (confirm('Fortschritt für dieses Rätsel wirklich löschen?')) {
      clearPuzzleState(puzzle.date, puzzle.category);
      
      // Reset local state
      setValidationMap(new Map());
      setIsSolved(false);
      setCompletedWordIds(new Set());
      
      // Reload puzzle to get fresh grid
      const generatedPuzzle = generateDailyPuzzle(puzzle.date, selectedCategory);
      setPuzzle(generatedPuzzle);
      
      console.log('🔧 DEBUG: Cleared puzzle progress');
    }
  }, [puzzle, selectedCategory]);

  // DEBUG: Complete crossword
  const handleCompleteCrossword = useCallback(() => {
    if (!puzzle) return;
    
    if (confirm('Rätsel automatisch ausfüllen?')) {
      puzzleState.autoCompletePuzzle();
      console.log('🔧 DEBUG: Completing crossword...');
    }
  }, [puzzle, puzzleState]);

  return (
    <div className={styles.page}>
      <CategoryPills
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategoryChange}
      />
      
      {/* DEBUG buttons - only show in development */}
      {import.meta.env.DEV && puzzle && (
        <div className={styles.debugButtons}>
          <button onClick={handleClearProgress} className={styles.debugButton}>
            🔧 Clear Progress
          </button>
          <button onClick={handleCompleteCrossword} className={styles.debugButton}>
            ✨ Complete Crossword
          </button>
        </div>
      )}
      
      {loading && (
        <div className={styles.loadingContainer}>
          <p>Generiere Rätsel...</p>
        </div>
      )}

      {error && (
        <div className={styles.errorContainer}>
          <h3>Fehler bei der Generierung</h3>
          <pre className={styles.errorMessage}>{error}</pre>
        </div>
      )}

      {puzzle && !loading && !error && (
        <>
          {isSolved && (
            <div className={styles.solvedBanner}>
              <h2>Herzlichen Glückwunsch!</h2>
              <p>Du hast das Rätsel gelöst!</p>
            </div>
          )}

          <div className={styles.puzzleLayout}>
            <CluesList
              words={puzzle.words}
              direction="across"
              title="WAAGRECHT"
              selectedWordId={
                puzzleState.selectedCell
                  ? puzzle.words.find(w => {
                      const cell = puzzle.grid[puzzleState.selectedCell!.row][puzzleState.selectedCell!.col];
                      return cell.wordIds.includes(w.id) && w.direction === puzzleState.selectedDirection;
                    })?.id
                  : undefined
              }
              onClueClick={(wordId) => {
                const word = puzzle.words.find(w => w.id === wordId);
                if (word) {
                  puzzleState.setSelectedCell(word.position);
                  puzzleState.setSelectedDirection(word.direction);
                }
              }}
              completedWordIds={completedWordIds}
            />

            <Grid
              puzzle={{ ...puzzle, grid: puzzleState.userGrid }}
              selectedCell={puzzleState.selectedCell}
              selectedDirection={puzzleState.selectedDirection}
              validationMap={validationMap}
              animatingCells={animatingCells}
              onCellClick={handleCellClick}
            />

            <CluesList
              words={puzzle.words}
              direction="down"
              title="SENKRECHT"
              selectedWordId={
                puzzleState.selectedCell
                  ? puzzle.words.find(w => {
                      const cell = puzzle.grid[puzzleState.selectedCell!.row][puzzleState.selectedCell!.col];
                      return cell.wordIds.includes(w.id) && w.direction === puzzleState.selectedDirection;
                    })?.id
                  : undefined
              }
              onClueClick={(wordId) => {
                const word = puzzle.words.find(w => w.id === wordId);
                if (word) {
                  puzzleState.setSelectedCell(word.position);
                  puzzleState.setSelectedDirection(word.direction);
                }
              }}
              completedWordIds={completedWordIds}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default CrosswordPage;
