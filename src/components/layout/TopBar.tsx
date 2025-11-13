import { Link } from 'react-router-dom';
import styles from './TopBar.module.css';

function TopBar() {
  return (
    <header className={styles.topBar}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <img src="./favicon.svg" alt="" className={styles.logoIcon} />
          chrüzwiis
        </Link>
        <nav className={styles.nav}>
          <Link to="/anleitung" className={styles.navLink}>Anleitung</Link>
        </nav>
      </div>
    </header>
  );
}

export default TopBar;
