# Jingjiang App — Project Specification

## Overview

**Jingjiang App** — a web-only flashcard application for studying Mandarin Chinese pinyin and vocabulary. Hosted on **GitHub Pages** as a static single-page app, built and deployed via **GitHub Actions** on push to `main`. Core progression state is client-side only (React state), and the user-curated **Improvement Needed** list is cached in localStorage with versioned invalidation.

The app is a sibling of the Sawasdee (Thai) app and intentionally shares its UI, component structure, gesture system, and CSS so the two can later merge into a single multi-language app.

---

## Tech Stack

| Concern | Technology |
|---|---|
| Build tool | Vite |
| Language | TypeScript |
| UI library | React 19 (plain DOM) |
| Styling | CSS (src/styles.css) |
| State management | React Hooks (`useState`) |
| Audio | Pre-generated MP3s via Youdao TTS endpoint; Web Speech API fallback for files not yet generated |
| Test runner | Vitest |
| Component testing | @testing-library/react |
| Hosting | GitHub Pages |
| CI/CD | GitHub Actions (`.github/workflows/deploy.yml`) |

---

## File Structure

```
jingJiang/
├── index.html          # Vite HTML entry point
├── vite.config.ts      # Vite config (React plugin, base '/jingJiang/')
├── vitest.config.ts    # Vitest config (jsdom environment, setup file)
├── tsconfig.json       # TypeScript config
├── package.json        # Dependencies and scripts
├── README.md           # User-facing setup and usage instructions
├── PROJECT_SPEC.md     # This file
├── AGENTS.md           # Agent workflow rules
├── vocab.md            # User's rough pinyin:english word list (input for curation)
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy.yml  # GHA: build + deploy to GitHub Pages on push to main
├── public/
│   └── audio/          # Pre-generated MP3 files (edge-tts, zh-CN-XiaoxiaoNeural)
├── book/
│   ├── pinyin.json         # Source of truth: initials, finals, tones
│   ├── my_vocab.json       # Source of truth: user's own vocabulary (curated from vocab.md)
│   ├── generate.py         # JSON -> src/pinyin.ts + src/vocabulary.ts + audio manifest
│   ├── generate_audio.py   # Manifest -> MP3s in public/audio/ (only missing files)
│   └── audio_manifest.json # Generated filename -> hanzi text map
└── src/
    ├── main.tsx        # React DOM entry point
    ├── App.tsx         # Root router + Pinyin/Vocabulary/Improvement decks + Card components
    ├── App.test.tsx    # Full test suite
    ├── styles.css      # All styles (kept in sync with sawasdeeApp)
    ├── speech.ts       # speakChinese() — MP3 playback, Web Speech API fallback
    ├── setupTests.ts   # Vitest setup (cleanup after each test)
    ├── pinyin.ts       # GENERATED: PINYIN_INITIALS / PINYIN_FINALS / PINYIN_TONES
    ├── vocabulary.ts   # GENERATED: VOCABULARY + VOCABULARY_CATEGORIES
    └── utils.ts        # shuffleArray<T>() + autoFitStyle() pure functions
```

---

## Data Generation Pipeline

`src/pinyin.ts` and `src/vocabulary.ts` are **generated files** — never edit them by hand.

1. Edit `book/pinyin.json` or `book/my_vocab.json`.
2. `python3 book/generate.py` regenerates the TS files and `book/audio_manifest.json`.
   - Audio filenames are deterministic slugs derived from pinyin/english text (tone marks stripped, `ü` → `v`, non-alphanumerics → `-`), so unchanged content keeps its existing MP3.
   - Audio is deduplicated by spoken text across all decks (e.g. 一 from my-vocab and pinyin examples share one file).
3. `python3 book/generate_audio.py` synthesises any missing MP3s via `edge-tts` (voice `zh-CN-XiaoxiaoNeural`) into `public/audio/`.

---

## Data — `pinyin.ts` (generated)

### Interfaces

```ts
export type InitialGroup = 'Plosive' | 'Nasal' | 'Fricative' | 'Affricate' | 'Lateral' | 'Approximant';
export type FinalGroup = 'Simple' | 'Compound' | 'Nasal';
export type ToneName = 'First' | 'Second' | 'Third' | 'Fourth' | 'Neutral' | 'Sandhi';

export interface PinyinInitial {
  symbol: string;          // Pinyin initial, e.g. 'zh'
  syllable: string;        // Standalone syllable form, e.g. 'zhi'
  exampleHanzi: string;    // Hanzi demonstrating the sound, e.g. '知'
  examplePinyin: string;   // Pinyin with tone mark, e.g. 'zhī'
  exampleMeaning: string;  // English meaning, e.g. 'to know'
  group: InitialGroup;
  note?: string;           // Pronunciation hint, e.g. 'retroflex, tongue curled back'
  audio?: string;          // MP3 in public/audio/
  type: 'initial';
}

export interface PinyinFinal {
  symbol: string;          // Pinyin final, e.g. 'iang'
  exampleHanzi: string;
  examplePinyin: string;
  exampleMeaning: string;
  group: FinalGroup;
  note?: string;
  audio?: string;
  type: 'final';
}

export interface PinyinTone {
  ruleLabel: string;   // e.g. 'first tone · high and level'
  hanzi: string;       // Example syllable/word, e.g. '妈'
  pinyin: string;      // Pinyin with tone marks, e.g. 'mā'
  meaning: string;
  tone: ToneName;
  note?: string;
  audio?: string;
  type: 'tone';
}
```

### Content

- **23 initials** (b p m f d t n l g k h j q x zh ch sh r z c s y w), each with a standalone syllable, an example hanzi, and an articulation group.
- **36 finals** (7 simple: a o e er i u ü · 13 compound: ai ei ao ou ia ie iao iu ua uo uai ui üe · 16 nasal: an en ang eng ian in iang ing iong uan un uang ueng üan ün).
- **8 tone cards**: the four main tones + neutral tone on 妈/麻/马/骂/吗, plus three tone-sandhi rules (3rd+3rd → 2nd+3rd on 你好, 不 bù → bú before 4th tone on 不是, 一 yī → yí before 4th tone on 一样).

Every card has a pre-generated MP3 of its example hanzi.

---

## Data — `vocabulary.ts` (generated)

### Type

```ts
export type VocabularyCategory = 'my-vocab';

export type Grammar = 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition' | 'conjunction' | 'particle' | 'number' | 'phrase';

export interface VocabItem {
  english: string;              // English translation, e.g. 'hello'
  chinese: string;              // Hanzi, e.g. '你好'
  pinyin: string;               // Pinyin with tone marks, e.g. 'nǐ hǎo'
  grammar: Grammar;
  category: VocabularyCategory;
  audio?: string;               // MP3 in public/audio/
}
```

### Content — 140 vocabulary items

All items live in the **my-vocab** category ("My Vocab") — the user's own words, curated from `vocab.md` (rough pinyin, often without tones or with typos) into correct hanzi + tone-marked pinyin. Notable fixes: `ij` → 一 yī, `gi` → 七 qī, `shen de ma` → 真的吗 zhēn de ma, `bu you` → 没有 méi yǒu. New lines added to `vocab.md` get curated into `book/my_vocab.json` on the next content pass.

---

## Shared Type

```ts
// Defined and exported from App.tsx
export type FlashcardItem = PinyinInitial | PinyinFinal | PinyinTone;
export type QuizDirection = 'zh-to-en' | 'en-to-zh';
```

Discriminant chain in `Card`:

1. `item.type === 'initial'` → `PinyinInitial`
2. `item.type === 'final'` → `PinyinFinal`
3. else (`item.type === 'tone'`) → `PinyinTone`

---

## Speech — `speech.ts`

```ts
export function speakChinese(text: string, audioFile?: string): void
```

- If `audioFile` is provided, plays the corresponding MP3 from `public/audio/` (resolved against `import.meta.env.BASE_URL`).
- Otherwise falls back to the browser's Web Speech API (`lang = 'zh-CN'`).
- MP3s are generated incrementally via the Youdao dictionary TTS endpoint (`book/generate_audio.py`, no API key, works in mainland China). `generate.py` only assigns a card's `audio` field when the MP3 exists, so cards without a recording transparently use device TTS until their file is generated.

---

## Application Logic — `App.tsx`

### Architecture

| Component / Function | Role |
|---|---|
| `App` | Root screen router + cache-backed improvement selection state + toast notifications |
| `PinyinScreen` | Pinyin menu dispatching to initials/finals/tones `FlashcardDeck` |
| `FlashcardDeck` | Pinyin card deck with swipe navigation, double-tap improvement toggle, audio, detail toggle |
| `VocabularyDeck` | Category-first vocab deck with direction toggle (EN → ZH / ZH → EN) |
| `ImprovementDeck` | Replays user-selected cards from pinyin + vocabulary decks |
| `PlaceholderScreen` | "Coming soon" screen for Script and Writing modes |
| `Card`, `VocabCard` | Stateless renderers for pinyin and vocab card layouts |
| `useCardGestures` | Shared gesture hook (mouse/touch): swipe plus zone-aware tap detection |
| Cache helpers | `loadImprovementCache`, `saveImprovementCache` (versioned localStorage payload) |

### App Modes

```ts
type AppMode = 'HOME' | 'PINYIN' | 'VOCABULARY' | 'SCRIPT' | 'WRITING' | 'IMPROVEMENT';
```

Home menu order: **Pinyin** (first), Vocabulary, Script (placeholder), Writing (placeholder), Improvement Needed.

### Card Layouts

- **Initial/Final card** — large pinyin symbol on top (`.character`), example hanzi below (`.thai-name`, class name kept from sawasdeeApp for UI parity); hidden details: example pinyin, english meaning, articulation group (colour-coded), pronunciation note.
- **Tone card** — hanzi word (`.rule-word`), hidden details: pinyin, meaning, rule label, tone name (colour-coded), sandhi note.
- **Vocab card** — question line 1 (english or pinyin by direction), question line 2 (grammar or hanzi), solution lines mirrored.

Colour maps: `INITIAL_GROUP_COLORS`, `FINAL_GROUP_COLORS`, `TONE_COLORS`.

### Improvement Cache

- Storage key: `jingjiang-improvement-needed-cache`
- Payload shape: `{ version: number; ids: string[] }`
- Card IDs are stable content keys (`pinyin|initial|<symbol>`, `vocabulary|<category>|<audio>|<chinese>|<english>`).

### Gesture UX (All Decks)

- **Swipe left**: next card · **Swipe right**: previous card
- **Single tap (left/right zone)**: previous / next card
- **Single tap (middle zone)**: play card audio
- **Long press (middle zone)**: show/hide answer/details
- **Double tap (middle zone)**: toggle membership in Improvement Needed

Swipe completion listens for release events globally (`mouseup` / `touchend`). Inline card controls: `▶ Listen` + show/hide toggle.

---

## Test Suite — `App.test.tsx`

**64 passing tests** covering:

1. `shuffleArray`, `autoFitStyle`
2. Data normalisation (lowercase, no CJK in english/pinyin, no trailing full stops, valid grammar labels, every item has an MP3)
3. Home navigation (five modes, Pinyin first, placeholder screens, back navigation)
4. Improvement Needed double-tap add/remove, toast auto-hide, cache persistence across remount
5. Vocabulary deck flow (categories, direction toggle, reveal/hide, play audio, completion)
6. Pinyin deck rendering (symbol, group labels + colours, detail visibility, tone card colours)
7. Gesture navigation (swipe, zone taps, long press) and play-button audio calls

---

## Deployment

Static site to **GitHub Pages** via `.github/workflows/deploy.yml` on push to `main`: `npm ci` → `npm run ci` → `npm run build` → publish `dist/` to the `gh-pages` branch (`peaceiris/actions-gh-pages`). Repo Settings → Pages must be set to "Deploy from a branch" → `gh-pages` once (one-time bootstrap). Vite `base` is `/jingJiang/`.

---

## Commands

```bash
npm install                 # install dependencies
npm run dev                 # dev server
npm test                    # run tests
npm run typecheck           # type check
npm run ci                  # typecheck + tests
npm run build               # production build -> dist/
npm run preview             # preview production build
python3 book/generate.py        # JSON -> TS data + audio manifest
python3 book/generate_audio.py  # manifest -> missing MP3s
```

---

## Design Decisions

1. **Sibling parity with sawasdeeApp** — identical CSS classes, gesture logic, deck flow, and screen structure so the apps can merge into a multi-language app later.
2. **Generated data files** — content lives in `book/*.json`; `generate.py` produces typed TS with deterministic audio slugs. No hand-editing of `src/pinyin.ts` / `src/vocabulary.ts`.
3. **Pre-generated audio, incremental** — audio is synthesised offline via the Youdao dictionary TTS endpoint and shipped in `public/audio/`. `generate.py` only wires up MP3s that exist; the rest fall back to device zh-CN TTS until generated.
4. **Pinyin as the first mode** — home menu leads with Pinyin (initials / finals / tones); Script and Writing are explicit "Coming soon" placeholders until their content lands.
5. **TypeScript, web-only, Vite + React, plain CSS** — same stack and rationale as sawasdeeApp; no navigation library, views rendered conditionally via `mode` state.
6. **Non-mutating Fisher-Yates shuffle** — `shuffleArray` copies its input.
7. **Union discriminant** — `FlashcardItem` narrows via the `type` tag (`initial` / `final` / `tone`).
8. **Selective persistence** — deck progress stays in React state; only the Improvement Needed set is cached in localStorage with versioned invalidation.
9. **Full-height cards, opacity-based hide** — cards use `flex: 1`, detail labels toggle a `hidden` (opacity: 0) class so card height stays fixed.
10. **Gesture-first review flow** — swipe + zone-based taps reduce button friction on mobile.
11. **Audio dedup by spoken text** — identical hanzi across decks share one MP3 file.
12. **My Vocab only** — vocabulary comes solely from the user's own list (`vocab.md` curated into `book/my_vocab.json`); it grows as the user adds words.
