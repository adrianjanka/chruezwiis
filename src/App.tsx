import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import CrosswordPage from './pages/CrosswordPage';
import InstructionsPage from './pages/InstructionsPage';
import { cleanupOldPuzzleStates } from './utils/storageUtils';

function App() {
  // Cleanup old puzzle states on app initialization
  useEffect(() => {
    cleanupOldPuzzleStates();
  }, []);

  return (
    <Router basename="/chruezwiis">
      <Layout>
        <Routes>
          <Route path="/" element={<CrosswordPage />} />
          <Route path="/anleitung" element={<InstructionsPage />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
