import { PuzzleDefinition, Position, Direction } from '../../core/types';
import Cell from './Cell';
import styles from './Grid.module.css';

interface GridProps {
  puzzle: PuzzleDefinition;
  selectedCell: Position | null;
  selectedDirection: Direction;
  validationMap?: Map<string, 'correct' | 'incorrect'>;
  animatingCells?: Map<string, 'correct' | 'incorrect'>;
  onCellClick: (position: Position) => void;
}

function Grid({ puzzle, selectedCell, selectedDirection, validationMap, animatingCells, onCellClick }: GridProps) {
  const { grid, words } = puzzle;
  const cellSize = 40; // pixels

  // Safety check
  if (!grid || grid.length === 0 || !grid[0]) {
    return <div>Loading grid...</div>;
  }

  // Determine which cells are in the selected word
  const selectedWordCells = new Set<string>();
  if (selectedCell) {
    const selectedCellObj = grid[selectedCell.row][selectedCell.col];
    const relevantWords = words.filter(word => 
      selectedCellObj.wordIds.includes(word.id) && word.direction === selectedDirection
    );

    relevantWords.forEach(word => {
      // Add all cells in the word
      for (let i = 0; i < word.length; i++) {
        const cellPos = word.direction === 'across'
          ? { row: word.position.row, col: word.position.col + i }
          : { row: word.position.row + i, col: word.position.col };
        selectedWordCells.add(`${cellPos.row},${cellPos.col}`);
      }
    });
  }

  return (
    <div className={styles.gridContainer}>
      <div 
        className={styles.grid}
        style={{
          gridTemplateRows: `repeat(${grid.length}, ${cellSize}px)`,
          gridTemplateColumns: `repeat(${grid[0].length}, ${cellSize}px)`,
        }}
      >
        {/* Grid cells */}
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const pos = { row: rowIndex, col: colIndex };
            const cellKey = `${rowIndex},${colIndex}`;
            const isSelected = 
              selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const isInSelectedWord = selectedWordCells.has(cellKey);
            const validationState = validationMap?.get(cellKey);
            const animationState = animatingCells?.get(cellKey);

            return (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                cell={cell}
                isSelected={isSelected}
                isInSelectedWord={isInSelectedWord}
                validationState={validationState}
                animationState={animationState}
                onClick={() => onCellClick(pos)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

export default Grid;
