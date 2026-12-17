# AGENTS.md — Jingjiang App

Mandarin Chinese flashcard web app (Vite + React 19 + TypeScript), sibling of `~/hobby/sawasdeeApp` (Thai). The two apps share the same UI and architecture so they can be merged into a single multi-language app later — **keep components, CSS classes, gesture logic, and screen flow aligned with the sawasdeeApp codebase**.

## Golden rules

1. `PROJECT_SPEC.md` is the single source of truth — update it with every structural change.
2. After every code change run `npm run ci` (typecheck + tests). Both must pass. Logic/data changes need test updates.
3. **Data files are generated.** Never edit `src/pinyin.ts` or `src/vocabulary.ts` by hand:
   - Edit `book/pinyin.json` (initials / finals / tones) or `book/my_vocab.json` (user's own vocabulary list, curated from `vocab.md`).
   - Run `python3 book/generate.py` to regenerate the TS files and `book/audio_manifest.json`.
   - Run `python3 book/generate_audio.py` to synthesise any missing MP3s (edge-tts, voice `zh-CN-XiaoxiaoNeural`) into `public/audio/`.
4. **Audio is pre-generated incrementally.** `generate.py` only sets a card's `audio` field when the MP3 already exists in `public/audio/`; cards without one fall back to device zh-CN TTS (`speakChinese()`). Finish pending files with `python3 book/generate_audio.py` whenever convenient, then re-run `generate.py`. Goal: every card has a pre-generated MP3.
5. The user's own vocabulary arrives in `vocab.md` as rough `pinyin:english` lines (often without tones, with typos). Curate them into `book/my_vocab.json` (category `my-vocab`): fix pinyin, add tone marks, hanzi, grammar. Then regenerate + regenerate audio.

## Commands

```bash
npm run dev         # dev server
npm run ci          # typecheck + tests (run after every change)
npm run build       # production build -> dist/
python3 book/generate.py        # JSON -> TS data + audio manifest
python3 book/generate_audio.py  # manifest -> MP3s (only missing files)
```

## Deployment

GitHub Actions (`.github/workflows/deploy.yml`) runs `npm run ci` + build and publishes `dist/` to the `gh-pages` branch on every push to `main`. Vite `base` is `/jingjiang/` and must match the repo name.
