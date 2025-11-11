# Contributing to chrüzwiis

Thank you for your interest in contributing! This document provides guidelines for adding content and features.

## Adding Wordlist Entries

### Prerequisites
- Words must be in German
- Uppercase only (Ä, Ö, Ü allowed; no ß)
- Length: 3-15 characters recommended
- No spaces or special characters

### Process

1. **Choose the correct category file:**
   - General knowledge → `src/words/classic.json`
   - Art & Culture → `src/words/culture.json`
   - Nature & Environment → `src/words/nature.json`
   - Technology & Media → `src/words/tech.json`

2. **Add entry to the `entries` array:**
   ```json
   {
     "term": "DATENBANK",
     "clue": "System zur strukturierten Speicherung von Informationen",
     "difficulty": "mittel",
     "tags": ["technologie", "computer", "daten"]
   }
   ```

3. **Validate your entry:**
   - Run `npm run build` to check for errors
   - Test in dev mode: `npm run dev`
   - Verify word appears in puzzle generation

### Quality Guidelines

**Good Clues:**
- ✅ Clear and unambiguous
- ✅ Appropriate difficulty level
- ✅ No cultural or regional bias
- ✅ Family-friendly content

**Bad Clues:**
- ❌ Too vague: "Ein Ding" 
- ❌ Too specific: "Stadt mit 47.123 Einwohnern"
- ❌ Offensive content
- ❌ Brand names (unless very well-known)

**Example Good Entries:**
```json
{
  "term": "BEETHOVEN",
  "clue": "Komponist der 9. Symphonie",
  "difficulty": "leicht",
  "tags": ["musik", "komponist", "klassik"]
},
{
  "term": "PHOTOSYNTHESE",
  "clue": "Prozess der Pflanzen zur Umwandlung von Licht in Energie",
  "difficulty": "schwer",
  "tags": ["biologie", "pflanzen", "wissenschaft"]
}
```

## Code Contributions

### Setup Development Environment

```bash
git clone <your-fork>
cd chruezwiis
npm install
npm run dev
```

### Code Style
- Use TypeScript strict mode
- Follow existing naming conventions
- Add comments for complex logic
- Keep components small and focused

### Testing Your Changes
- Test on desktop browsers (Chrome, Firefox, Safari)
- Verify localStorage persistence
- Check keyboard navigation works
- Test with different categories

## Reporting Issues

**Before creating an issue:**
- Check existing issues
- Try clearing localStorage
- Verify it happens in latest version

**Include in your report:**
- Browser and version
- Steps to reproduce
- Expected vs actual behavior
- Console errors (if any)

## Questions?

Open a discussion or issue on GitHub!
