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
| Audio | Device speech synthesis only (Web Speech API, `zh-CN`) — no MP3 files |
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
│       └── deploy.yml  # GHA: build + publish dist to gh-pages branch on push to main
├── book/
│   ├── pinyin.json     # Source of truth: initials, finals, tones
│   ├── my_vocab.json   # Source of truth: the user's vocabulary (curated from vocab.md)
│   └── generate.py     # JSON -> src/pinyin.ts + src/vocabulary.ts
└── src/
    ├── main.tsx        # React DOM entry point
    ├── App.tsx         # Root router + Pinyin/Vocabulary/Improvement decks + Card components
    ├── App.test.tsx    # Full test suite
    ├── styles.css      # All styles (kept in sync with sawasdeeApp)
    ├── speech.ts       # speakChinese() — Web Speech API wrapper (zh-CN)
    ├── setupTests.ts   # Vitest setup (cleanup after each test)
    ├── pinyin.ts       # GENERATED: PINYIN_INITIALS / PINYIN_FINALS / PINYIN_TONES
    ├── vocabulary.ts   # GENERATED: VOCABULARY
    └── utils.ts        # shuffleArray<T>() + autoFitStyle() pure functions
```

---

## Data Generation Pipeline

`src/pinyin.ts` and `src/vocabulary.ts` are **generated files** — never edit them by hand.

1. Edit `book/pinyin.json` or `book/my_vocab.json`.
2. `python3 book/generate.py` regenerates the TS files.

`.gitignore` excludes only `book/*.pdf` — the JSON sources and generator are tracked.

---

## Data — `pinyin.ts` (generated)

### Interfaces

```ts
export type ToneName = 'First' | 'Second' | 'Third' | 'Fourth' | 'Neutral' | 'Sandhi';

export interface PinyinInitial {
  symbol: string;          // Pinyin initial, e.g. 'zh'
  syllable: string;        // Standalone syllable form, e.g. 'zhi'
  exampleHanzi: string;    // Hanzi demonstrating the sound, e.g. '知'
  examplePinyin: string;   // Pinyin with tone mark, e.g. 'zhī'
  exampleMeaning: string;  // English meaning, e.g. 'to know'
  type: 'initial';
}

export interface PinyinFinal {
  symbol: string;          // Pinyin final, e.g. 'iang'
  exampleHanzi: string;
  examplePinyin: string;
  exampleMeaning: string;
  type: 'final';
}

export interface PinyinTone {
  ruleLabel: string;   // e.g. 'first tone · high and level'
  hanzi: string;       // Example syllable/word, e.g. '妈'
  pinyin: string;      // Pinyin with tone marks, e.g. 'mā'
  meaning: string;
  tone: ToneName;
  type: 'tone';
}
```

### Content

- **23 initials** (b p m f d t n l g k h j q x zh ch sh r z c s y w), each with a standalone syllable and an example hanzi.
- **36 finals** (7 simple: a o e er i u ü · 13 compound: ai ei ao ou ia ie iao iu ua uo uai ui üe · 16 nasal: an en ang ang eng ian in iang ing iong uan un uang ueng üan ün).
- **8 tone cards**: the four main tones + neutral tone on 妈/麻/马/骂/吗, plus three tone-sandhi rules (3rd+3rd → 2nd+3rd on 你好, 不 bù → bú before 4th tone on 不是, 一 yī → yí before 4th tone on 一样).

A pinyin card shows only the symbol, the example hanzi and (on reveal) the example pinyin and meaning — **no articulation-group labels and no pronunciation hints**.

---

## Data — `vocabulary.ts` (generated)

### Interfaces

```ts
export type Grammar = 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition' | 'conjunction' | 'particle' | 'number' | 'phrase';

export interface VocabItem {
  english: string;   // English translation, e.g. 'hello'
  chinese: string;   // Hanzi, e.g. '你好'
  pinyin: string;    // Pinyin with tone marks, e.g. 'nǐ hǎo'
  grammar: Grammar;
}
```

### Content — 140 vocabulary items

The user's own vocabulary only, curated from `vocab.md` (rough pinyin, often without tones or with typos) into correct hanzi + tone-marked pinyin. Notable fixes: `ij` → 一 yī, `gi` → 七 qī, `shen de ma` → 真的吗 zhēn de ma, `bu you` → 没有 méi yǒu, `zhe dao` → 知道 zhī dào, `zua tian` → 昨天 zuó tiān, `nou rou` → 牛肉 niú ròu, `zi shou jian` → 洗手间 xǐ shǒu jiān, `yao` → 幺 yāo (one in phone numbers).

There are **no vocabulary categories** — the vocabulary is a single flat deck that opens directly into the cards.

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
export function speakChinese(text: string): void
```

- Uses the device's Web Speech API (`SpeechSynthesisUtterance`, `lang = 'zh-CN'`).
- Picks a Chinese voice from `speechSynthesis.getVoices()` when one exists.
- Cancels any queued utterance before speaking.
- **No audio files / MP3s exist in this project** — the device voice is the only audio source.

---

## Application Logic — `App.tsx`

### Architecture

| Component / Function | Role |
|---|---|
| `App` | Root screen router + cache-backed improvement selection state + toast notifications |
| `PinyinScreen` | Pinyin menu dispatching to initials/finals/tones `FlashcardDeck` |
| `FlashcardDeck` | Pinyin card deck with swipe navigation, double-tap improvement toggle, audio, detail toggle |
| `VocabularyDeck` | Flat vocab deck (no categories) with direction toggle (EN → ZH / ZH → EN) |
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

- **Initial/Final card** — large pinyin symbol on top (`.character`), example hanzi below (`.thai-name`, class name kept from sawasdeeApp for UI parity); hidden details: example pinyin (`name-label`), english meaning (`meaning-label`).
- **Tone card** — hanzi word (`.rule-word`), hidden details: pinyin, meaning, rule label, tone name (colour-coded via `TONE_COLORS`).
- **Vocab card** — question line 1 (english or pinyin by direction), question line 2 (grammar or hanzi), solution lines mirrored.

### Improvement Cache

- Storage key: `jingjiang-improvement-needed-cache`
- Payload shape: `{ version: number; ids: string[] }`
- Card IDs are stable content keys (`pinyin|initial|<symbol>`, `pinyin|final|<symbol>`, `pinyin|tone|<hanzi>|<ruleLabel>`, `vocabulary|<chinese>|<english>`).

### Gesture UX (All Decks)

- **Swipe left**: next card · **Swipe right**: previous card
- **Single tap (left/right zone)**: previous / next card
- **Single tap (middle zone)**: speak card text via `speakChinese`
- **Long press (middle zone)**: show/hide answer/details
- **Double tap (middle zone)**: toggle membership in Improvement Needed

Swipe completion listens for release events globally (`mouseup` / `touchend`). Inline card controls: `▶ Listen` + show/hide toggle.

---

## Test Suite — `App.test.tsx`

**58 passing tests** covering:

1. `shuffleArray`, `autoFitStyle`
2. Data normalisation (lowercase, no CJK in english/pinyin, no trailing full stops, valid grammar labels)
3. Home navigation (five modes, Pinyin first, direct vocabulary deck with no category screen, placeholder screens, back navigation)
4. Improvement Needed double-tap add/remove, toast auto-hide, cache persistence across remount
5. Vocabulary deck flow (direct deck entry, direction toggle, reveal/hide, speak, completion, autoFit)
6. Pinyin deck rendering (symbol, no group/hint labels, detail visibility, tone card colours)
7. Gesture navigation (swipe, zone taps, long press) and play-button speech calls

---

## Deployment

Static site to **GitHub Pages** via `.github/workflows/deploy.yml` on push to `main`: `npm ci` → `npm run ci` → `npm run build` → publish `dist/` to the `gh-pages` branch (`peaceiris/actions-gh-pages`). Repo Settings → Pages must be set to "Deploy from a branch" → `gh-pages` /(root). Vite `base` is `/jingJiang/` (case-sensitive, matching the repo name).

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
python3 book/generate.py    # JSON -> TS data
```

---

## Design Decisions

1. **Sibling parity with sawasdeeApp** — identical CSS classes, gesture logic, deck flow, and screen structure so the apps can merge into a multi-language app later.
2. **Generated data files** — content lives in `book/*.json`; `generate.py` produces typed TS. No hand-editing of `src/pinyin.ts` / `src/vocabulary.ts`.
3. **Device speech synthesis only** — `speakChinese()` wraps the Web Speech API (`zh-CN`); no MP3s, no audio fields, no offline TTS step. Works everywhere as long as the device has a Chinese voice.
4. **Pinyin as the first mode** — home menu leads with Pinyin (initials / finals / tones); Script and Writing are explicit "Coming soon" placeholders until their content lands.
5. **Minimal pinyin cards** — no articulation groups or pronunciation hints; the card teaches symbol → example hanzi/pinyin/meaning only.
6. **Flat vocabulary** — vocabulary is the user's own list (`vocab.md` curated into `book/my_vocab.json`). No categories, no "All" button; `VocabularyDeck` opens straight into the shuffled deck.
7. **TypeScript, web-only, Vite + React, plain CSS** — same stack and rationale as sawasdeeApp; no navigation library, views rendered conditionally via `mode` state.
8. **Non-mutating Fisher-Yates shuffle** — `shuffleArray` copies its input.
9. **Union discriminant** — `FlashcardItem` narrows via the `type` tag (`initial` / `final` / `tone`).
10. **Selective persistence** — deck progress stays in React state; only the Improvement Needed set is cached in localStorage with versioned invalidation.
11. **Full-height cards, opacity-based hide** — cards use `flex: 1`, detail labels toggle a `hidden` (opacity: 0) class so card height stays fixed.
12. **Gesture-first review flow** — swipe + zone-based taps reduce button friction on mobile.
