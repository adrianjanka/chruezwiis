import { WordSlot, Direction } from '../../core/types';
import styles from './CluesList.module.css';

interface CluesListProps {
  words: WordSlot[];
  direction: Direction;
  title: string;
  selectedWordId?: string;
  onClueClick: (wordId: string) => void;
  completedWordIds?: Set<string>;
}

function CluesList({ words, direction, title, selectedWordId, onClueClick, completedWordIds }: CluesListProps) {
  // Deduplicate words by their unique id
  // Use a combination of number and direction as the unique key since that's what should be unique
  const uniqueWords = Array.from(
    new Map(
      words.map(word => [`${word.number}-${word.direction}`, word])
    ).values()
  );
  
  const filteredWords = uniqueWords
    .filter(w => w.direction === direction)
    .filter(w => !completedWordIds || !completedWordIds.has(w.id)) // Hide completed words
    .sort((a, b) => (a.number || 0) - (b.number || 0));

  return (
    <div className={styles.cluesSection}>
      <h3 className={styles.cluesTitle}>{title}</h3>
      <ul className={styles.cluesList}>
        {filteredWords.map(word => (
          <li
            key={word.id}
            className={`${styles.clueItem} ${selectedWordId === word.id ? styles.selected : ''}`}
            onClick={() => onClueClick(word.id)}
          >
            <span className={styles.clueNumber}>{word.number}.</span>
            <span className={styles.clueText}>{word.wordEntry.clue}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CluesList;
