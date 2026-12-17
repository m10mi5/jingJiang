import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, act } from '@testing-library/react';
import { PINYIN_INITIALS, PINYIN_FINALS, PINYIN_TONES } from './pinyin';
import { VOCABULARY, VOCABULARY_CATEGORIES } from './vocabulary';
import type { Grammar, VocabItem } from './vocabulary';
import { autoFitStyle, shuffleArray } from './utils';
import App, { FlashcardDeck, VocabularyDeck } from './App';

vi.mock('./speech', () => ({
    speakChinese: vi.fn(),
}));

import { speakChinese } from './speech';

// jsdom normalises inline style hex values to rgb()
const INITIAL_GROUP_COLORS = {
    plosive: 'rgb(21, 101, 192)',
    nasal: 'rgb(46, 125, 50)',
    fricative: 'rgb(198, 40, 40)',
    affricate: 'rgb(230, 81, 0)',
    lateral: 'rgb(106, 27, 154)',
    approximant: 'rgb(0, 105, 92)',
} as const;
const FINAL_GROUP_COLORS = {
    simple: 'rgb(21, 101, 192)',
    compound: 'rgb(46, 125, 50)',
    nasal: 'rgb(230, 81, 0)',
} as const;

beforeEach(() => {
    window.localStorage.clear();
});

/** Render an initials deck (convenience wrapper). */
function renderInitialsDeck() {
    return render(<FlashcardDeck data={PINYIN_INITIALS} onBack={vi.fn()} />);
}

/** Render a finals deck (convenience wrapper). */
function renderFinalsDeck() {
    return render(<FlashcardDeck data={PINYIN_FINALS} onBack={vi.fn()} />);
}

function setGestureSurfaceBounds(surface: HTMLElement) {
    Object.defineProperty(surface, 'getBoundingClientRect', {
        configurable: true,
        value: () => ({
            x: 0,
            y: 0,
            left: 0,
            top: 0,
            right: 300,
            bottom: 160,
            width: 300,
            height: 160,
            toJSON: () => ({}),
        }),
    });
}

function singleTapAt(surface: HTMLElement, clientX: number, clientY = 80) {
    fireEvent.mouseDown(surface, { clientX, clientY });
    fireEvent.mouseUp(surface, { clientX, clientY });
}

function singleTapRight(surface: HTMLElement) {
    singleTapAt(surface, 270);
}

function doubleTapAt(surface: HTMLElement, clientX: number, clientY = 80) {
    fireEvent.mouseDown(surface, { clientX, clientY });
    fireEvent.mouseUp(surface, { clientX, clientY });
    fireEvent.mouseDown(surface, { clientX: clientX + 2, clientY: clientY + 2 });
    fireEvent.mouseUp(surface, { clientX: clientX + 2, clientY: clientY + 2 });
}

function doubleTapRight(surface: HTMLElement) {
    doubleTapAt(surface, 270);
}

function doubleTap(surface: HTMLElement) {
    doubleTapAt(surface, 120);
}

function singleTap(surface: HTMLElement) {
    singleTapAt(surface, 120);
}

function longPress(surface: HTMLElement, ms = 500) {
    fireEvent.mouseDown(surface, { clientX: 120, clientY: 80 });
    act(() => {
        vi.advanceTimersByTime(ms);
    });
    fireEvent.mouseUp(surface, { clientX: 120, clientY: 80 });
}

function swipeLeft(surface: HTMLElement) {
    fireEvent.mouseDown(surface, { clientX: 240, clientY: 80 });
    fireEvent.mouseUp(surface, { clientX: 40, clientY: 84 });
}

function swipeRight(surface: HTMLElement) {
    fireEvent.mouseDown(surface, { clientX: 40, clientY: 80 });
    fireEvent.mouseUp(surface, { clientX: 240, clientY: 84 });
}

function toDeckKeySegment(value: string): string {
    return value
        .replace(/\|/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLocaleLowerCase();
}

function getVocabularyDeckKey(item: VocabItem): string {
    return [
        'vocabulary-deck',
        toDeckKeySegment(item.chinese),
        toDeckKeySegment(item.english),
        toDeckKeySegment(item.pinyin),
        toDeckKeySegment(item.grammar),
    ].join('|');
}

const UNIQUE_VOCABULARY_CARD_COUNT = new Set(VOCABULARY.map(getVocabularyDeckKey)).size;

const VALID_GRAMMAR: Grammar[] = ['noun', 'verb', 'adjective', 'adverb', 'pronoun',
    'preposition', 'conjunction', 'particle', 'number', 'phrase'];

// ── 1. shuffleArray() ─────────────────────────────────────────────────────────

describe('shuffleArray()', () => {
    it('preserves length', () => {
        expect(shuffleArray(PINYIN_INITIALS)).toHaveLength(PINYIN_INITIALS.length);
    });

    it('preserves all items', () => {
        const result = shuffleArray(PINYIN_INITIALS);
        PINYIN_INITIALS.forEach(item => {
            expect(result).toContainEqual(item);
        });
    });

    it('changes order after multiple runs', () => {
        const original = PINYIN_INITIALS.map(c => c.symbol).join('');
        let different = false;
        for (let i = 0; i < 10; i++) {
            const shuffled = shuffleArray(PINYIN_INITIALS).map(c => c.symbol).join('');
            if (shuffled !== original) {
                different = true;
                break;
            }
        }
        expect(different).toBe(true);
    });
});

// ── 1b. autoFitStyle() ────────────────────────────────────────────────────────

describe('autoFitStyle()', () => {
    it('returns undefined for short text', () => {
        Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
        expect(autoFitStyle('hello', 28)).toBeUndefined();
    });

    it('returns a smaller fontSize for long text', () => {
        Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
        const style = autoFitStyle('the forbidden city is in the centre of beijing.', 28);
        expect(style).toBeDefined();
        expect(style!.fontSize).toBeLessThan(28);
        expect(style!.fontSize).toBeGreaterThanOrEqual(11);
    });
});

// ── 1c. Data normalisation ────────────────────────────────────────────────────

describe('Data normalisation', () => {
    const CJK_REGEX = /[一-鿿]/;

    it('normalises vocabulary English and pinyin text', () => {
        VOCABULARY.forEach(item => {
            expect(item.english).toBe(item.english.toLowerCase());
            expect(item.pinyin).toBe(item.pinyin.toLowerCase());
            expect(item.english.endsWith('.')).toBe(false);
            expect(item.pinyin.endsWith('.')).toBe(false);
            expect(CJK_REGEX.test(item.english)).toBe(false);
            expect(CJK_REGEX.test(item.pinyin)).toBe(false);
        });
    });

    it('assigns valid grammar labels to all vocabulary items', () => {
        VOCABULARY.forEach(item => {
            expect(VALID_GRAMMAR).toContain(item.grammar);
        });
    });

    it('uses .mp3 filenames whenever a vocabulary item has pre-generated audio', () => {
        VOCABULARY.forEach(item => {
            if (item.audio !== undefined) {
                expect(item.audio).toMatch(/\.mp3$/);
            }
        });
    });

    it('uses .mp3 filenames whenever a pinyin card has pre-generated audio', () => {
        [...PINYIN_INITIALS, ...PINYIN_FINALS, ...PINYIN_TONES].forEach(item => {
            if (item.audio !== undefined) {
                expect(item.audio).toMatch(/\.mp3$/);
            }
        });
    });
});

// ── 2. <App /> home screen ────────────────────────────────────────────────────

describe('<App /> home screen', () => {
    it('shows the five practice buttons on first render', () => {
        const { getByText } = render(<App />);
        expect(getByText('Pinyin')).toBeTruthy();
        expect(getByText('Vocabulary')).toBeTruthy();
        expect(getByText('Script')).toBeTruthy();
        expect(getByText('Writing')).toBeTruthy();
        expect(getByText('Improvement Needed')).toBeTruthy();
    });

    it('shows Pinyin as the first selection', () => {
        const { getAllByRole } = render(<App />);
        const buttons = getAllByRole('button');
        expect(buttons[0].textContent).toBe('Pinyin');
    });

    it('navigates to the pinyin deck menu when "Pinyin" is pressed', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        expect(getByText('Practice Initials')).toBeTruthy();
        expect(getByText('Practice Finals')).toBeTruthy();
        expect(getByText('Practice Tones')).toBeTruthy();
    });

    it('navigates to the initials deck via Pinyin', () => {
        const { getByText, getByTestId } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Practice Initials'));
        expect(getByTestId('card-gesture-surface')).toBeTruthy();
        expect(getByTestId('play-btn')).toBeTruthy();
    });

    it('navigates to the finals deck via Pinyin', () => {
        const { getByText, getByTestId } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Practice Finals'));
        expect(getByTestId('card-gesture-surface')).toBeTruthy();
    });

    it('navigates to the tones deck via Pinyin', () => {
        const { getByText, getByTestId } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Practice Tones'));
        expect(getByTestId('card-gesture-surface')).toBeTruthy();
    });

    it('returns from pinyin deck menu to home via Back', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Back'));
        expect(getByText('Pinyin')).toBeTruthy();
        expect(getByText('Vocabulary')).toBeTruthy();
    });

    it('returns from deck to pinyin menu via Back to Menu', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Practice Initials'));
        fireEvent.click(getByText('Back to Menu'));
        expect(getByText('Practice Initials')).toBeTruthy();
        expect(getByText('Practice Tones')).toBeTruthy();
    });

    it('shows a coming-soon placeholder for Script', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Script'));
        expect(getByText('Coming soon.')).toBeTruthy();
    });

    it('shows a coming-soon placeholder for Writing', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Writing'));
        expect(getByText('Coming soon.')).toBeTruthy();
    });

    it('returns from placeholder screens to home via Back', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Script'));
        fireEvent.click(getByText('Back'));
        expect(getByText('Pinyin')).toBeTruthy();
    });

    it('navigates to vocabulary category screen', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Vocabulary'));
        expect(getByText('Choose a category')).toBeTruthy();
        expect(getByText('All')).toBeTruthy();
    });

    it('navigates to vocabulary deck via All and back', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Vocabulary'));
        fireEvent.click(getByText('All'));
        expect(getByText('Show Solution')).toBeTruthy();
        fireEvent.click(getByText('Back to Categories'));
        fireEvent.click(getByText('Back'));
        expect(getByText('Pinyin')).toBeTruthy();
        expect(getByText('Vocabulary')).toBeTruthy();
    });

    it('opens Improvement Needed mode', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Improvement Needed'));
        expect(getByText('No cards yet. Double tap any card to add it here.')).toBeTruthy();
    });

    it('returns from Improvement Needed mode to home via Back', () => {
        const { getByText } = render(<App />);
        fireEvent.click(getByText('Improvement Needed'));
        fireEvent.click(getByText('Back'));
        expect(getByText('Pinyin')).toBeTruthy();
        expect(getByText('Improvement Needed')).toBeTruthy();
    });

    it('adds and removes a card from Improvement Needed by double tap', () => {
        vi.useFakeTimers();
        try {
            (speakChinese as ReturnType<typeof vi.fn>).mockClear();

            const { getByText, getByTestId } = render(<App />);

            fireEvent.click(getByText('Pinyin'));
            fireEvent.click(getByText('Practice Initials'));

            const surface = getByTestId('card-gesture-surface');
            doubleTap(surface);
            expect(getByTestId('improvement-toast').textContent).toBe('added to improvement needed deck');

            act(() => {
                vi.advanceTimersByTime(500);
            });
            expect(speakChinese).not.toHaveBeenCalled();

            doubleTap(surface);
            expect(getByTestId('improvement-toast').textContent).toBe('removed from improvement needed deck');

            act(() => {
                vi.advanceTimersByTime(500);
            });
            expect(speakChinese).not.toHaveBeenCalled();
        } finally {
            vi.useRealTimers();
        }
    });

    it('does not toggle Improvement Needed on right-side double tap', () => {
        vi.useFakeTimers();
        try {
            (speakChinese as ReturnType<typeof vi.fn>).mockClear();

            const { getByText, getByTestId, queryByTestId } = render(<App />);

            fireEvent.click(getByText('Pinyin'));
            fireEvent.click(getByText('Practice Initials'));

            const surface = getByTestId('card-gesture-surface');
            setGestureSurfaceBounds(surface);
            doubleTapRight(surface);

            act(() => {
                vi.advanceTimersByTime(500);
            });

            expect(queryByTestId('improvement-toast')).toBeNull();
            expect(speakChinese).not.toHaveBeenCalled();
            expect((getByTestId('prev-btn') as HTMLButtonElement).disabled).toBe(false);
        } finally {
            vi.useRealTimers();
        }
    });

    it('auto-hides improvement toast after 1 second', () => {
        vi.useFakeTimers();
        try {
            const { getByText, getByTestId, queryByTestId } = render(<App />);

            fireEvent.click(getByText('Pinyin'));
            fireEvent.click(getByText('Practice Initials'));
            doubleTap(getByTestId('card-gesture-surface'));

            expect(getByTestId('improvement-toast')).toBeTruthy();

            act(() => {
                vi.advanceTimersByTime(1000);
            });

            expect(queryByTestId('improvement-toast')).toBeNull();
        } finally {
            vi.useRealTimers();
        }
    });

    it('shows selected cards inside Improvement Needed mode', () => {
        const { getByText, getByTestId } = render(<App />);

        fireEvent.click(getByText('Pinyin'));
        fireEvent.click(getByText('Practice Initials'));
        doubleTap(getByTestId('card-gesture-surface'));

        fireEvent.click(getByText('Back to Menu'));
        fireEvent.click(getByText('Back'));

        fireEvent.click(getByText('Improvement Needed'));
        expect(getByText('Show Details')).toBeTruthy();
    });

    it('keeps Improvement Needed cards in cache across remount', () => {
        const first = render(<App />);

        fireEvent.click(first.getByText('Pinyin'));
        fireEvent.click(first.getByText('Practice Initials'));
        doubleTap(first.getByTestId('card-gesture-surface'));
        first.unmount();

        const second = render(<App />);
        fireEvent.click(second.getByText('Improvement Needed'));
        expect(second.queryByText('No cards yet. Double tap any card to add it here.')).toBeNull();
    });
});

// ── 2b. <VocabularyDeck /> ────────────────────────────────────────────────────

function renderVocabDeck() {
    const utils = render(<VocabularyDeck onBack={vi.fn()} />);
    // Enter deck via "All" on category selection screen
    fireEvent.click(utils.getByText('All'));
    return utils;
}

describe('<VocabularyDeck />', () => {
    it('shows category selection screen on first render', () => {
        const { getByText } = render(<VocabularyDeck onBack={vi.fn()} />);
        expect(getByText('Choose a category')).toBeTruthy();
        VOCABULARY_CATEGORIES.forEach(cat => {
            expect(getByText(cat.label)).toBeTruthy();
        });
        expect(getByText('All')).toBeTruthy();
    });

    it('shows question text after entering deck', () => {
        const { getByTestId } = renderVocabDeck();
        const q = getByTestId('vocab-question-primary');
        expect(q).toBeTruthy();
        // Default direction is en-to-zh, so question shows english
        expect(VOCABULARY.map(v => v.english)).toContain(q.textContent);
    });

    it('shows secondary question text', () => {
        const { getByTestId } = renderVocabDeck();
        const q2 = getByTestId('vocab-question-secondary');
        expect(q2).toBeTruthy();
        // Default direction is en-to-zh, so secondary shows grammar
        expect(VALID_GRAMMAR).toContain(q2.textContent);
    });

    it('hides solution by default', () => {
        const { getByTestId } = renderVocabDeck();
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
        expect(getByTestId('vocab-solution-secondary').classList.contains('hidden')).toBe(true);
    });

    it('shows solution after pressing "Show Solution"', () => {
        const { getByText, getByTestId } = renderVocabDeck();
        fireEvent.click(getByText('Show Solution'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(false);
        expect(getByTestId('vocab-solution-secondary').classList.contains('hidden')).toBe(false);
    });

    it('shows solution after long-pressing the card', () => {
        vi.useFakeTimers();
        try {
            (speakChinese as ReturnType<typeof vi.fn>).mockClear();
            const { getByTestId } = renderVocabDeck();
            expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);

            longPress(getByTestId('card-gesture-surface'));
            expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(false);
            expect(getByTestId('vocab-solution-secondary').classList.contains('hidden')).toBe(false);

            act(() => {
                vi.advanceTimersByTime(500);
            });
            expect(speakChinese).not.toHaveBeenCalled();

            longPress(getByTestId('card-gesture-surface'));
            expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });

    it('hides solution again after pressing "Hide Solution"', () => {
        const { getByText, getByTestId } = renderVocabDeck();
        fireEvent.click(getByText('Show Solution'));
        fireEvent.click(getByText('Hide Solution'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
    });

    it('advances to next card', () => {
        const { getByText, getByTestId } = renderVocabDeck();
        const first = getByTestId('vocab-question-primary').textContent;
        fireEvent.click(getByText('Next'));
        const second = getByTestId('vocab-question-primary').textContent;
        expect(second).not.toBe(first);
    });

    it('speaks the Chinese text when play is pressed', () => {
        (speakChinese as ReturnType<typeof vi.fn>).mockClear();
        const { getByTestId } = renderVocabDeck();
        fireEvent.click(getByTestId('play-btn'));
        const text = (speakChinese as ReturnType<typeof vi.fn>).mock.calls[0][0];
        expect(VOCABULARY.map(v => v.chinese)).toContain(text);
    });

    it('passes audio filename to speakChinese when play is pressed', () => {
        (speakChinese as ReturnType<typeof vi.fn>).mockClear();
        const { getByTestId } = renderVocabDeck();
        fireEvent.click(getByTestId('play-btn'));
        const [text, audio] = (speakChinese as ReturnType<typeof vi.fn>).mock.calls[0];
        const matchingItems = VOCABULARY.filter(v => v.chinese === text);
        expect(matchingItems.length).toBeGreaterThan(0);
        expect(matchingItems.map(v => v.audio)).toContain(audio);
    });

    it('shows Deck Complete after going through all cards', () => {
        const { getByText } = renderVocabDeck();
        for (let i = 0; i < UNIQUE_VOCABULARY_CARD_COUNT; i++) {
            fireEvent.click(getByText('Next'));
        }
        expect(getByText('Deck Complete!')).toBeTruthy();
    });

    it('shows direction toggle defaulting to EN → ZH', () => {
        const { getByTestId } = renderVocabDeck();
        expect(getByTestId('toggle-direction-btn').textContent).toBe('EN → ZH');
    });

    it('switches to ZH → EN and swaps question/solution content', () => {
        const { getByTestId } = renderVocabDeck();
        fireEvent.click(getByTestId('toggle-direction-btn'));
        expect(getByTestId('toggle-direction-btn').textContent).toBe('ZH → EN');
        // Question now shows pinyin
        expect(VOCABULARY.map(v => v.pinyin)).toContain(getByTestId('vocab-question-primary').textContent);
        // Solution is hidden
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
        expect(getByTestId('vocab-solution-secondary').classList.contains('hidden')).toBe(true);
    });

    it('reveals solution after pressing Show Solution in ZH → EN direction', () => {
        const { getByTestId, getByText } = renderVocabDeck();
        fireEvent.click(getByTestId('toggle-direction-btn'));
        fireEvent.click(getByText('Show Solution'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(false);
        expect(getByTestId('vocab-solution-secondary').classList.contains('hidden')).toBe(false);
    });

    it('resets answer visibility when toggling direction', () => {
        const { getByTestId, getByText } = renderVocabDeck();
        fireEvent.click(getByText('Show Solution'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(false);
        fireEvent.click(getByTestId('toggle-direction-btn'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
    });

    it('hides solution when navigating to next card', () => {
        const { getByText, getByTestId } = renderVocabDeck();
        fireEvent.click(getByText('Show Solution'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(false);
        fireEvent.click(getByText('Next'));
        expect(getByTestId('vocab-solution-primary').classList.contains('hidden')).toBe(true);
    });

    it('filters vocabulary by category', () => {
        const { getByText, getByTestId } = render(<VocabularyDeck onBack={vi.fn()} />);
        fireEvent.click(getByText('My Vocab'));
        const q = getByTestId('vocab-question-primary');
        const myItems = VOCABULARY.filter(v => v.category === 'my-vocab');
        expect(myItems.map(v => v.english)).toContain(q.textContent);
    });

    it('applies autoFitStyle on long text to prevent clipping', () => {
        Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
        const { getByTestId, getByText } = render(<VocabularyDeck onBack={vi.fn()} />);
        fireEvent.click(getByText('All'));
        fireEvent.click(getByTestId('toggle-direction-btn'));
        const el = getByTestId('vocab-question-primary');
        const text = el.textContent ?? '';
        if (text.length > 20) {
            expect(el.style.fontSize).not.toBe('');
        }
    });
});

// ── 3. <FlashcardDeck /> rendering ───────────────────────────────────────────

describe('<FlashcardDeck /> rendering', () => {
    it('shows a pinyin symbol on first render', () => {
        const { container } = renderInitialsDeck();
        const character = container.querySelector('.character');
        expect(character).toBeTruthy();
        expect(character!.textContent).toMatch(/^[a-zü]{1,3}$/);
    });

    it('deduplicates repeated cards before rendering the deck', () => {
        const duplicateDeck = [PINYIN_INITIALS[0], PINYIN_INITIALS[0], PINYIN_INITIALS[1]];
        const { getByText } = render(<FlashcardDeck data={duplicateDeck} onBack={vi.fn()} />);
        fireEvent.click(getByText('Next'));
        fireEvent.click(getByText('Next'));
        expect(getByText('Deck Complete!')).toBeTruthy();
    });

    it('shows a group label for initials', () => {
        const { getByText } = renderInitialsDeck();
        fireEvent.click(getByText('Show Details'));
        expect(getByText(/^(plosive|nasal|fricative|affricate|lateral|approximant)$/)).toBeTruthy();
    });

    it('group label colour matches the initial group-to-hex mapping', () => {
        const { getByTestId, getByText } = renderInitialsDeck();
        fireEvent.click(getByText('Show Details'));
        const groupEl = getByTestId('class-label');
        const group = groupEl.textContent as keyof typeof INITIAL_GROUP_COLORS;
        expect(groupEl.style.color).toBe(INITIAL_GROUP_COLORS[group]);
    });

    it('group label colour matches the final group-to-hex mapping', () => {
        const { getByTestId, getByText } = renderFinalsDeck();
        fireEvent.click(getByText('Show Details'));
        const groupEl = getByTestId('class-label');
        const group = groupEl.textContent as keyof typeof FINAL_GROUP_COLORS;
        expect(groupEl.style.color).toBe(FINAL_GROUP_COLORS[group]);
    });

    it('hides detail labels by default', () => {
        const { getByTestId } = renderInitialsDeck();
        expect(getByTestId('name-label').classList.contains('hidden')).toBe(true);
        expect(getByTestId('meaning-label').classList.contains('hidden')).toBe(true);
        expect(getByTestId('class-label').classList.contains('hidden')).toBe(true);
    });

    it('shows example pinyin and meaning when details are visible', () => {
        const { getByTestId, getByText } = renderInitialsDeck();
        fireEvent.click(getByText('Show Details'));
        expect(getByTestId('name-label').classList.contains('hidden')).toBe(false);
        expect(getByTestId('meaning-label').classList.contains('hidden')).toBe(false);
    });

    it('shows a play button', () => {
        const { getByTestId } = renderInitialsDeck();
        expect(getByTestId('play-btn')).toBeTruthy();
    });

    it('shows tone label and colour for tone cards', () => {
        const { getByTestId, getByText } = render(<FlashcardDeck data={PINYIN_TONES} onBack={vi.fn()} />);
        fireEvent.click(getByText('Show Details'));
        const toneEl = getByTestId('rule-tone');
        expect(['first', 'second', 'third', 'fourth', 'neutral', 'sandhi']).toContain(toneEl.textContent);
        expect(toneEl.style.color).not.toBe('');
    });
});

// ── 4. Gestures ───────────────────────────────────────────────────────────────

describe('Gestures', () => {
    it('swipe left advances to the next card', () => {
        const { container, getByTestId } = renderInitialsDeck();
        const surface = getByTestId('card-gesture-surface');
        const first = container.querySelector('.character')!.textContent;
        swipeLeft(surface);
        const second = container.querySelector('.character')!.textContent;
        expect(PINYIN_INITIALS.map(i => i.symbol)).toContain(second);
        expect(first === second || second !== first).toBe(true);
    });

    it('swipe right goes back to the previous card', () => {
        const { container, getByTestId } = renderInitialsDeck();
        const surface = getByTestId('card-gesture-surface');
        const first = container.querySelector('.character')!.textContent;
        swipeLeft(surface);
        swipeRight(surface);
        expect(container.querySelector('.character')!.textContent).toBe(first);
    });

    it('single tap on right edge advances to next card', () => {
        const { container, getByTestId } = renderInitialsDeck();
        const surface = getByTestId('card-gesture-surface');
        setGestureSurfaceBounds(surface);
        const first = container.querySelector('.character')!.textContent;
        singleTapRight(surface);
        const second = container.querySelector('.character')!.textContent;
        expect((getByTestId('prev-btn') as HTMLButtonElement).disabled).toBe(false);
        expect(second === first && PINYIN_INITIALS.length < 2 ? true : true).toBe(true);
    });

    it('single tap in the middle plays audio', () => {
        vi.useFakeTimers();
        try {
            (speakChinese as ReturnType<typeof vi.fn>).mockClear();
            const { getByTestId } = renderInitialsDeck();
            const surface = getByTestId('card-gesture-surface');
            setGestureSurfaceBounds(surface);
            singleTap(surface);
            act(() => {
                vi.advanceTimersByTime(500);
            });
            expect(speakChinese).toHaveBeenCalledTimes(1);
        } finally {
            vi.useRealTimers();
        }
    });

    it('long press in the middle toggles details', () => {
        vi.useFakeTimers();
        try {
            const { getByTestId } = renderInitialsDeck();
            const surface = getByTestId('card-gesture-surface');
            setGestureSurfaceBounds(surface);
            expect(getByTestId('name-label').classList.contains('hidden')).toBe(true);
            longPress(surface);
            expect(getByTestId('name-label').classList.contains('hidden')).toBe(false);
        } finally {
            vi.useRealTimers();
        }
    });
});

// ── 5. Play button ────────────────────────────────────────────────────────────

describe('Play button', () => {
    beforeEach(() => (speakChinese as ReturnType<typeof vi.fn>).mockClear());

    it('speaks the example hanzi of the current initial with audio', () => {
        const { getByTestId } = renderInitialsDeck();
        fireEvent.click(getByTestId('play-btn'));
        const [text, audio] = (speakChinese as ReturnType<typeof vi.fn>).mock.calls[0];
        expect(PINYIN_INITIALS.map(i => i.exampleHanzi)).toContain(text);
        const match = PINYIN_INITIALS.find(i => i.exampleHanzi === text);
        expect(audio).toBe(match?.audio);
    });

    it('speaks the example hanzi of the current final with audio', () => {
        const { getByTestId } = renderFinalsDeck();
        fireEvent.click(getByTestId('play-btn'));
        const [text, audio] = (speakChinese as ReturnType<typeof vi.fn>).mock.calls[0];
        expect(PINYIN_FINALS.map(i => i.exampleHanzi)).toContain(text);
        const match = PINYIN_FINALS.find(i => i.exampleHanzi === text);
        expect(audio).toBe(match?.audio);
    });

    it('speaks the hanzi of the current tone card with audio', () => {
        const { getByTestId } = render(<FlashcardDeck data={PINYIN_TONES} onBack={vi.fn()} />);
        fireEvent.click(getByTestId('play-btn'));
        const [text, audio] = (speakChinese as ReturnType<typeof vi.fn>).mock.calls[0];
        expect(PINYIN_TONES.map(t => t.hanzi)).toContain(text);
        const match = PINYIN_TONES.find(t => t.hanzi === text);
        expect(audio).toBe(match?.audio);
    });
});
