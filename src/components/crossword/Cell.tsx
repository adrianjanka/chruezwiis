import { Cell as CellType } from '../../core/types';
import styles from './Cell.module.css';

interface CellProps {
  cell: CellType;
  isSelected: boolean;
  isInSelectedWord: boolean;
  validationState?: 'correct' | 'incorrect' | null;
  animationState?: 'correct' | 'incorrect' | null;
  onClick: () => void;
}

function Cell({ cell, isSelected, isInSelectedWord, animationState, onClick }: CellProps) {
  const { position, isBlack, userLetter, number } = cell;

  if (isBlack) {
    return (
      <div 
        className={styles.cell} 
        data-row={position.row} 
        data-col={position.col}
      >
        <div className={styles.blackCell} />
      </div>
    );
  }

  // Regular answer cell with optional number
  return (
    <div
      className={`${styles.cell} ${isSelected ? styles.selected : ''} ${isInSelectedWord ? styles.inWord : ''} ${
        animationState === 'correct' ? styles.correct : ''
      } ${animationState === 'incorrect' ? styles.incorrect : ''}`}
      data-row={position.row}
      data-col={position.col}
      onClick={onClick}
    >
      {/* Cell number in top-left corner */}
      {number !== undefined && (
        <div className={styles.cellNumber}>{number}</div>
      )}

      {/* User's letter */}
      {userLetter && (
        <div className={styles.letter}>{userLetter}</div>
      )}
    </div>
  );
}

export default Cell;
