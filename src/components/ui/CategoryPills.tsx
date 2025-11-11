import { Category } from '../../core/types';
import { isCategorySolved } from '../../utils/storageUtils';
import styles from './CategoryPills.module.css';

interface CategoryPillsProps {
  selectedCategory: Category;
  onSelectCategory: (category: Category) => void;
}

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'allgemein', label: 'Allgemein' },
  { id: 'kunst-kultur', label: 'Kunst & Kultur' },
  { id: 'natur-umwelt', label: 'Natur & Umwelt' },
  { id: 'technologie-medien', label: 'Technologie & Medien' },
];

function CategoryPills({ selectedCategory, onSelectCategory }: CategoryPillsProps) {
  return (
    <div className={styles.container}>
      {CATEGORIES.map((cat) => {
        const isSolved = isCategorySolved(cat.id);
        
        return (
          <button
            key={cat.id}
            className={`${styles.pill} ${selectedCategory === cat.id ? styles.active : ''} ${isSolved ? styles.solved : ''}`}
            onClick={() => onSelectCategory(cat.id)}
          >
            {cat.label}
            {isSolved && <span className={styles.checkmark}>✓</span>}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryPills;
