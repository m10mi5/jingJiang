<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:ff512f,100:dd2476&height=220&section=header&text=Jingjiang%20App&fontSize=52&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Mandarin%20Flashcards%20for%20Pinyin%20and%20Vocabulary&descSize=16&descAlignY=62" alt="Jingjiang App banner" />

<p>
	<img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=111111" alt="React 19" />
	<img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=ffffff" alt="TypeScript 5.8" />
	<img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff" alt="Vite 6" />
	<img src="https://img.shields.io/badge/Vitest-3-6E9F18?style=for-the-badge&logo=vitest&logoColor=ffffff" alt="Vitest 3" />
</p>

<p>
	<img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=20&pause=1200&color=DD2476&center=true&vCenter=true&width=700&lines=Swipe.+Tap.+Listen.+Repeat.;Build+your+Improvement+Needed+deck+as+you+learn." alt="Animated title text" />
</p>

</div>

---

```text
+----------------------------------------------------------------------------------+
| SWIPE LEFT -> NEXT | SWIPE RIGHT -> PREVIOUS                                     |
| TAP LEFT -> PREVIOUS | TAP RIGHT -> NEXT                                         |
| TAP CENTER -> LISTEN | LONG PRESS CENTER -> SHOW/HIDE                            |
| DOUBLE TAP CENTER -> IMPROVEMENT NEEDED                                          |
+----------------------------------------------------------------------------------+
```

## What You Can Practice

- Pinyin: initials, finals, and tones (with example words)
- Vocabulary: category-based cards with direction toggle (EN → ZH / ZH → EN)
- Script and Writing: coming soon
- Improvement Needed: your personal review deck built from marked cards

## Audio

Audio is synthesised ahead of time via the NetEase Youdao dictionary voice endpoint (`book/generate_audio.py`) and shipped in `public/audio/`. Generation is incremental — cards whose MP3 hasn't been generated yet fall back to your device's Chinese speech synthesis. Run `python3 book/generate_audio.py` followed by `python3 book/generate.py` to fill in the rest.

## Requirements

- Node.js 20+
- npm
- Python 3 + `pip install edge-tts` (only for regenerating audio)

## Quick Start

```bash
npm install
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173).

## How To Use The App

1. Pick a mode from the home screen: Pinyin, Vocabulary, Script, Writing, or Improvement Needed.
2. Interact with cards using gestures:
   - Swipe left: next card
   - Swipe right: previous card
   - Single tap left/right side: previous / next card
   - Single tap center: play audio
   - Long press center: show or hide details/answer
   - Double tap center: add/remove from Improvement Needed
3. In-card controls: ▶ Listen and Show/Hide Details or Solution.
4. Deck controls below the card: Previous / Next, Back to Start / Shuffle Deck, Back to Menu or Categories.

## Updating Content

```bash
# edit book/pinyin.json or book/my_vocab.json, then:
python3 book/generate.py        # regenerate src/*.ts + audio manifest
python3 book/generate_audio.py  # synthesise missing MP3s
npm run ci                      # verify
```

New words jotted into `vocab.md` get curated into `book/my_vocab.json` (correct tones + hanzi) on the next content pass.

## Development Commands

```bash
npm run dev       # start development server
npm run build     # typecheck + production build
npm run preview   # preview production build
npm run test      # run tests
npm run typecheck # run TypeScript checks
npm run ci        # typecheck + tests
```

## Deployment

Deployment is automated with GitHub Actions and published to GitHub Pages on pushes to main.
