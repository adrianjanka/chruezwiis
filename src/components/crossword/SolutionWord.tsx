import styles from './SolutionWord.module.css';

interface SolutionWordProps {
  solutionWord: string;
  userLetters: (string | undefined)[];
}

function SolutionWord({ solutionWord, userLetters }: SolutionWordProps) {
  // Only show boxes for letters that exist (filter out undefined solution letters)
  const actualLetters = solutionWord.split('').filter(letter => letter !== undefined && letter !== '');
  
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Lösungswort</h3>
      <div className={styles.boxes}>
        {actualLetters.map((correctLetter, index) => {
          const userLetter = userLetters[index];
          const isCorrect = userLetter === correctLetter;
          const isFilled = userLetter !== undefined;

          return (
            <div 
              key={index} 
              className={`${styles.box} ${isFilled ? (isCorrect ? styles.correct : styles.incorrect) : ''}`}
            >
              <div className={styles.letter}>
                {userLetter || ''}
              </div>
              <div className={styles.number}>{index + 1}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SolutionWord;
