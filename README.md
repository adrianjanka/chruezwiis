# chrüzwiis 🧩

A daily crossword puzzle web application in German (Swiss German: "Kreuzweis" = crosswise).

**Live Features:**
- 🎯 New puzzle every day, deterministic & reproducible
- 🗂️ Four categories: Allgemein, Kunst & Kultur, Natur & Umwelt, Technologie & Medien
- ✅ Real-time validation with visual feedback (green/red)
- 💾 Progress auto-saved locally (no login required)
- 🔗 Shareable category URLs (e.g., `/?category=kunst-kultur`)
- ⌨️ Full keyboard navigation
- ✓ Completed words disappear from clues list
- 🎉 8-letter solution word reveals as you play

---

## Tech Stack

- **React** 18.3 + **TypeScript** 5.5 (strict mode)
- **Vite** 5.4 (build tool)
- **React Router** 6.26 (routing)
- **CSS Modules** with CSS Variables (styling)
- **localStorage** (client-side persistence)

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

The production build will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/       # React components
│   ├── layout/      # Layout components (TopBar, Layout)
│   ├── crossword/   # Crossword-specific components
│   └── ui/          # Reusable UI components
├── core/            # Core logic
│   ├── types.ts     # TypeScript type definitions
│   ├── generator/   # Puzzle generation logic
│   └── validation.ts
├── hooks/           # Custom React hooks
├── pages/           # Page components (routing)
├── utils/           # Utility functions
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles & CSS variables
```

## Features

### Core Gameplay
- ✅ **Daily puzzles:** Deterministic generation (same date → same puzzle)
- ✅ **4 Categories:** Allgemein, Kunst & Kultur, Natur & Umwelt, Technologie & Medien
- ✅ **Real-time validation:** Green for correct, red for incorrect letters
- ✅ **8-letter Lösungswort:** Solution word revealed as you solve
- ✅ **Smart clues:** Correctly solved words disappear from clue list
- ✅ **Category checkmarks:** Visual indicator for completed puzzles

### User Experience
- ⌨️ **Full keyboard navigation:** Arrow keys, typing, backspace
- 💾 **Auto-save:** Progress saved locally after every input
- 🔗 **Deep linking:** Share URLs like `/?category=kunst-kultur`
- 🔄 **Browser navigation:** Back/forward buttons work
- 📱 **Responsive:** Works on desktop (mobile is secondary)

### Developer Features
- 🔧 **Debug buttons (dev mode only):**
  - Clear progress
  - Auto-complete crossword
- 📊 **localStorage management:** 7-day auto-cleanup
- 🎨 **CSS Variables:** Easy theming
- 🧪 **Type-safe:** Strict TypeScript

---

## 📦 Wordlists & Data

### Current Wordlist Structure

Wordlists are stored in `src/words/*.json`:
```
src/words/
├── classic.json          # Main wordlist (~3000 entries)
├── culture.json          # Kunst & Kultur specific
├── nature.json           # Natur & Umwelt specific
├── sport.json            # Sport specific
└── tech.json             # Technologie & Medien specific
```

### JSON Format

Each wordlist file follows this schema:

```json
{
  "version": "1.0.0",
  "category": "allgemein",
  "entries": [
    {
      "term": "COMPUTER",
      "clue": "Elektronisches Gerät zur Datenverarbeitung",
      "difficulty": "leicht",
      "tags": ["technologie", "alltag"]
    }
  ]
}
```

**Field Descriptions:**
- `term`: Answer (uppercase, German characters: Ä, Ö, Ü allowed; no ß)
- `clue`: The hint text shown to players
- `difficulty`: `"leicht"`, `"mittel"`, or `"schwer"`
- `tags`: Array of strings for categorization

### Adding New Words

1. Open the appropriate category file in `src/words/`
2. Add entry to the `entries` array:
   ```json
   {
     "term": "KREUZWORT",
     "clue": "Rätselart mit waagrechten und senkrechten Begriffen",
     "difficulty": "mittel",
     "tags": ["sprache", "rätsel"]
   }
   ```
3. Save and rebuild: `npm run build`

**Character Rules:**
- ✅ Use uppercase: `KÄSE`, `ÖKONOM`, `ÜBUNG`
- ❌ No ß (use SS): `STRASSE` not `STRAßE`
- ✅ Length: 3-15 characters recommended
- ✅ No spaces, hyphens, or special characters

---

## 🔌 External API Integration

### Current Implementation

Words are loaded from local JSON files via `wordlistLoader.ts`:

```typescript
// src/core/wordlistLoader.ts
export async function loadWordlist(category: Category): Promise<WordEntry[]> {
  const wordlistMap: Record<Category, string> = {
    'allgemein': '/words/classic.json',
    'kunst-kultur': '/words/culture.json',
    // ...
  };
  
  const response = await fetch(wordlistMap[category]);
  const data = await response.json();
  return data.entries;
}
```

### Adapter Pattern for External APIs

To connect an external word API, create an adapter:

**Example: REST API Adapter**

```typescript
// src/core/adapters/apiWordlistAdapter.ts
import { Category, WordEntry } from '../types';

export async function loadWordlistFromAPI(category: Category): Promise<WordEntry[]> {
  const response = await fetch(`https://api.example.com/words?category=${category}`, {
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_API_KEY}`
    }
  });
  
  const data = await response.json();
  
  // Transform API response to WordEntry format
  return data.words.map((word: any) => ({
    term: word.answer.toUpperCase(),
    clue: word.hint,
    difficulty: word.level || 'mittel',
    tags: word.categories || [],
    length: word.answer.length
  }));
}
```

**Then update `wordlistLoader.ts`:**

```typescript
import { loadWordlistFromAPI } from './adapters/apiWordlistAdapter';

export async function loadWordlist(category: Category): Promise<WordEntry[]> {
  // Use environment variable to switch between local/API
  if (import.meta.env.VITE_USE_API === 'true') {
    return loadWordlistFromAPI(category);
  }
  
  // Fallback to local JSON
  // ... existing code
}
```

**Environment setup (`.env`):**
```bash
VITE_USE_API=true
VITE_API_KEY=your_api_key_here
```

**API Requirements:**
- Must return at least 100 words per category
- Must include `term`, `clue`, and optionally `difficulty`, `tags`
- Should handle errors gracefully (fallback to local wordlist)

---

## 🎨 Customization

### Adding a New Category

1. **Update type definition** (`src/core/types.ts`):
   ```typescript
   export type Category = 'allgemein' | 'kunst-kultur' | 'natur-umwelt' | 'technologie-medien' | 'sport';
   ```

2. **Add category label** (`src/components/ui/CategoryPills.tsx`):
   ```typescript
   const CATEGORIES: { id: Category; label: string }[] = [
     // ... existing
     { id: 'sport', label: 'Sport' },
   ];
   ```

3. **Create wordlist** (`src/words/sport.json`):
   ```json
   {
     "version": "1.0.0",
     "category": "sport",
     "entries": [ /* ... */ ]
   }
   ```

4. **Update loader** (`src/core/wordlistLoader.ts`):
   ```typescript
   const wordlistMap: Record<Category, string> = {
     // ... existing
     'sport': '/words/sport.json',
   };
   ```

### Theming / Colors

All colors are defined as CSS variables in `src/index.css`:

```css
:root {
  --color-primary: #dc2626;        /* Red accent */
  --color-bg: #FAF9F6;             /* Beige background */
  --color-text: #18181b;           /* Dark text */
  --color-cell-correct: #22c55e;   /* Green validation */
  --color-cell-incorrect: #ef4444; /* Red validation */
  /* ... */
}
```

Change these values to customize the entire app's appearance.

### Grid Size

Modify in `src/core/generator/gridBuilder.ts`:

```typescript
export const GRID_SIZE = 15; // Change to 13, 17, etc.
```

**Note:** Larger grids may require more words in wordlists.

---

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

Output: `dist/` folder (optimized, minified)

### Deployment Platforms

**Vercel (recommended):**
```bash
npm install -g vercel
vercel --prod
```

**Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

**GitHub Pages:**
1. Set `base: '/repo-name/'` in `vite.config.ts`
2. Build: `npm run build`
3. Deploy `dist/` folder to `gh-pages` branch

**Static Server:**
```bash
npm run preview  # Test locally
# Then copy dist/ to your web server
```

### Environment Variables (Production)

Create `.env.production`:
```bash
VITE_USE_API=true
VITE_API_KEY=your_production_key
VITE_API_URL=https://api.yoursite.com
```

### Server Configuration

**For category deep linking to work:**

Add rewrite rules to serve `index.html` for all routes:

**Vercel (`vercel.json`):**
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Netlify (`_redirects` in `public/`):**
```
/*    /index.html   200
```

**Apache (`.htaccess`):**
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```

---

## 🧪 Testing

### Manual Testing Checklist

**Gameplay:**
- [ ] Fill in a word correctly → Green animation
- [ ] Fill in a word incorrectly → Red animation
- [ ] Completed word disappears from clues
- [ ] Edit completed word → Clue reappears
- [ ] Solution word fills in as you solve
- [ ] Complete puzzle → "Herzlichen Glückwunsch" banner

**Persistence:**
- [ ] Fill in letters → Refresh page → Letters persist
- [ ] Switch categories → Return → Progress restored
- [ ] Complete puzzle → Checkmark appears on category pill
- [ ] Next day → New puzzle, old data cleaned up

**Navigation:**
- [ ] Click category → URL updates
- [ ] Browser back button → Previous category
- [ ] Share link `/?category=kunst-kultur` → Opens correct category
- [ ] Tab key → Focus visible on all interactive elements

**Debug (dev mode only):**
- [ ] "Clear Progress" button → Resets puzzle
- [ ] "Complete Crossword" button → Auto-fills, triggers solved animation

---

## 📝 Known Limitations

- **Mobile:** Layout is optimized for desktop; mobile is functional but not ideal
- **Grid size:** Fixed 15×15 grid (not configurable per puzzle)
- **Wordlist size:** Requires ~100+ words per category for good variety
- **Browser storage:** Limited to ~5-10MB localStorage (sufficient for weeks of puzzles)
- **No undo:** Once you delete a letter, validation state may change
- **No hints system:** Players must rely on clues only

---

## 🛠️ Troubleshooting

**Problem:** Puzzle doesn't generate
- Check console for errors
- Verify wordlist JSON is valid
- Ensure wordlist has enough words (100+ recommended)

**Problem:** Validation doesn't work
- Clear localStorage: Dev Tools → Application → Local Storage → Clear
- Refresh page

**Problem:** URL parameters don't work
- Ensure server has rewrite rules (see Deployment section)
- Check that category name matches exactly: `kunst-kultur` not `kunstKultur`

**Problem:** Category checkmark doesn't appear
- Complete the entire puzzle (all words correct)
- Refresh page to see checkmark

---

## 📚 Architecture Notes

### Generator Algorithm

1. Seed PRNG with `YYYYMMDD + category`
2. Select random words from wordlist
3. Place words in grid using crossword placement algorithm:
   - Try to intersect words at common letters
   - Ensure single connected component (no isolated words)
   - Retry with different word selection if placement fails
4. Select 8 random cells for Lösungswort
5. Cache puzzle definition (deterministic)

### State Management

- **Puzzle state:** `usePuzzleState` hook
- **Validation state:** `validationMap` (cell → correct/incorrect)
- **Completed words:** `completedWordIds` (Set of word IDs)
- **Persistence:** `storageUtils` (localStorage wrapper)

### File Organization

```
src/
├── components/         # UI components
│   ├── crossword/     # Grid, Cell, CluesList, SolutionWord
│   ├── layout/        # Layout, TopBar
│   └── ui/            # CategoryPills
├── core/              # Business logic
│   ├── generator/     # gridBuilder, dailyPuzzle, prng
│   ├── types.ts       # TypeScript definitions
│   ├── validation.ts  # Validation logic
│   └── wordlistLoader.ts
├── hooks/             # React hooks
│   ├── usePuzzleState.ts
│   └── useKeyboardNav.ts
├── pages/             # Route components
│   ├── CrosswordPage.tsx
│   └── InstructionsPage.tsx
├── utils/             # Helpers
│   ├── dateUtils.ts
│   └── storageUtils.ts
└── words/             # JSON wordlists
```

---

## 🤝 Contributing

This is a personal project. If you have suggestions:
1. Open an issue with your idea
2. Provide example wordlist entries (if applicable)
3. Test thoroughly before suggesting changes

---

## 📄 License

All rights reserved © 2025 chrüzwiis

---

## 🎉 Acknowledgments

Built with ❤️ using modern web technologies. Special thanks to the React and Vite communities.
