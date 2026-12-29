# AGENTS.md — Jingjiang App

Mandarin Chinese flashcard web app (Vite + React 19 + TypeScript), sibling of `~/hobby/sawasdeeApp` (Thai). The two apps share the same UI and architecture so they can be merged into a single multi-language app later — **keep components, CSS classes, gesture logic, and screen flow aligned with the sawasdeeApp codebase**.

## Golden rules

1. `PROJECT_SPEC.md` is the single source of truth — update it with every structural change.
2. After every code change run `npm run ci` (typecheck + tests). Both must pass. Logic/data changes need test updates.
3. **Data lives directly in TS.** `src/pinyin.ts` (initials / finals / tones) and `src/vocabulary.ts` (the user's vocabulary list) are hand-edited source files — no JSON, no generator scripts.
4. **Audio is device speech synthesis only — no MP3 files.** `speakChinese(text)` in `src/speech.ts` uses the browser's Web Speech API (`SpeechSynthesisUtterance`, `lang = 'zh-CN'`, preferring a Chinese voice from `getVoices()`). Never add audio files, `audio` fields, or a TTS generation step.
5. The user's own vocabulary arrives in `vocab.md` as rough `pinyin:english` lines (often without tones, with typos). Curate them into `src/vocabulary.ts`: fix pinyin, add tone marks, hanzi, grammar. A graded card shows only the pinyin symbol, example hanzi, example pinyin and meaning — no pronunciation hints or articulation groups.
6. Vocabulary has a single flat deck (no categories, no "All" button) — `VocabularyDeck` opens directly into the cards.

## Commands

```bash
npm run dev         # dev server
npm run ci          # typecheck + tests (run after every change)
npm run build       # production build -> dist/
```

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) runs `npm run ci` + build and publishes `dist/` to the `gh-pages` branch on every push to `main`. Vite `base` is `/jingJiang/` and must match the repo name (case-sensitive: the repo is `m10mi5/jingJiang`).
