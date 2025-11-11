import { ReactNode } from 'react';
import TopBar from './TopBar';
import styles from './Layout.module.css';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <div className={styles.layout}>
      <TopBar />
      <main className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>
        © 2025 chrüzwiis. Alle Rechte vorbehalten.
      </footer>
    </div>
  );
}

export default Layout;
