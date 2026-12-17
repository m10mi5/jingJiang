# Copilot Instructions

## Keeping the project spec up to date

`PROJECT_SPEC.md` is the single source of truth for this project's architecture, data structures, components, and test suite.

**After every change that modifies any of the following, update `PROJECT_SPEC.md` before finishing:**

- File structure (new or removed files)
- TypeScript interfaces or union types (`PinyinInitial`, `PinyinFinal`, `PinyinTone`, `VocabItem`, `FlashcardItem`, etc.)
- Data arrays (`PINYIN_INITIALS`, `PINYIN_FINALS`, `PINYIN_TONES`, `VOCABULARY`, or any new deck)
- Component hierarchy or props (`App`, `FlashcardDeck`, `VocabularyDeck`, `Card`, or any new component)
- State variables or derived values
- UI screens, buttons, or navigation flow
- Test groups, test counts, or test assertions
- New design decisions worth documenting

Keep the spec accurate and self-contained — a developer reading only `PROJECT_SPEC.md` should be able to understand the entire codebase.

---

## Data files are generated

Never edit `src/pinyin.ts` or `src/vocabulary.ts` directly. Edit the JSON sources in `book/` (`pinyin.json`, `vocabulary.json`, `my_vocab.json`), then run:

```bash
python3 book/generate.py        # regenerate TS + audio manifest
python3 book/generate_audio.py  # synthesise missing MP3s (edge-tts)
```

The user's rough word list `vocab.md` is curated into `book/my_vocab.json` (fix tones, add hanzi and grammar) — never wired in raw.

---

## Audio policy

Every card ships a pre-generated MP3 in `public/audio/` synthesised with edge-tts (`zh-CN-XiaoxiaoNeural`). Do not add features that depend on the browser's speech synthesis — `speakChinese()`'s Web Speech API path is a last-resort fallback only.

---

## Running tests after every change

**After every code change, run the full CI suite before finishing:**

```bash
npm run ci
```

This runs `tsc --noEmit` (type check) followed by the Vitest test suite. Both must pass before the task is considered complete.

- If the type check fails, fix the type errors before finishing.
- If any test fails, fix it as part of the same task — do not leave the suite in a failing state.
- **Any change to logic, data, or behaviour must include corresponding test additions or updates.** Do not ship logic changes without test coverage.
- If new behaviour is added, add tests for it. If existing behaviour changes, update the tests that cover it. If behaviour is removed, delete the tests for it.
