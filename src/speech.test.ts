import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { speakChinese, getSpeechRate, setSpeechRate, DEFAULT_SPEECH_RATE, MIN_SPEECH_RATE, MAX_SPEECH_RATE } from './speech';

describe('speakChinese()', () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    const resume = vi.fn();
    const getVoices = vi.fn();
    const state = {
        speaking: false,
        pending: false,
        paused: false,
    };

    class FakeUtterance {
        text: string;
        lang = '';
        rate = 1;
        voice: unknown = null;
        constructor(text: string) {
            this.text = text;
        }
    }

    beforeEach(() => {
        speak.mockClear();
        cancel.mockClear();
        resume.mockClear();
        getVoices.mockReset();
        getVoices.mockReturnValue([]);
        state.speaking = false;
        state.pending = false;
        state.paused = false;
        vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
        Object.defineProperty(window, 'speechSynthesis', {
            configurable: true,
            value: {
                speak,
                cancel,
                resume,
                getVoices,
                get speaking() { return state.speaking; },
                get pending() { return state.pending; },
                get paused() { return state.paused; },
            },
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('speaks the given text in zh-CN at a slower rate', () => {
        speakChinese('你');
        expect(speak).toHaveBeenCalledTimes(1);
        const utterance = speak.mock.calls[0][0] as FakeUtterance;
        expect(utterance.text).toBe('你');
        expect(utterance.lang).toBe('zh-CN');
        expect(utterance.rate).toBeLessThan(1);
    });

    it('does not cancel an idle engine before speaking (iOS Safari silence bug)', () => {
        speakChinese('你');
        expect(cancel).not.toHaveBeenCalled();
    });

    it('cancels when another utterance is still playing', () => {
        state.speaking = true;
        speakChinese('你');
        expect(cancel).toHaveBeenCalledTimes(1);
        expect(speak).toHaveBeenCalledTimes(1);
    });

    it('resumes the engine if it was left paused', () => {
        state.paused = true;
        speakChinese('你');
        expect(resume).toHaveBeenCalledTimes(1);
    });

    it('prefers a Chinese voice when the device offers one', () => {
        const zhVoice = { lang: 'zh-CN', name: 'Tingting' };
        getVoices.mockReturnValue([{ lang: 'en-US', name: 'Samantha' }, zhVoice]);
        speakChinese('好');
        const utterance = speak.mock.calls[0][0] as FakeUtterance;
        expect(utterance.voice).toBe(zhVoice);
    });

    it('still speaks when getVoices returns nothing', () => {
        getVoices.mockReturnValue(undefined);
        speakChinese('好');
        expect(speak).toHaveBeenCalledTimes(1);
    });

    it('requests a playback audio session so iOS ignores the silent switch', () => {
        const audioSession = { type: 'ambient' };
        Object.defineProperty(navigator, 'audioSession', { configurable: true, value: audioSession });
        try {
            speakChinese('好');
            expect(audioSession.type).toBe('playback');
        } finally {
            Object.defineProperty(navigator, 'audioSession', { configurable: true, value: undefined });
        }
    });

    it('does nothing when speech synthesis is unavailable', () => {
        Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
        expect(() => speakChinese('好')).not.toThrow();
    });
});

describe('Speech rate', () => {
    beforeEach(() => {
        window.localStorage.clear();
        setSpeechRate(DEFAULT_SPEECH_RATE);
    });

    it('defaults to a slow rate', () => {
        expect(getSpeechRate()).toBe(DEFAULT_SPEECH_RATE);
        expect(DEFAULT_SPEECH_RATE).toBeLessThan(1);
    });

    it('clamps rates to the allowed range', () => {
        setSpeechRate(5);
        expect(getSpeechRate()).toBe(MAX_SPEECH_RATE);
        setSpeechRate(0.01);
        expect(getSpeechRate()).toBe(MIN_SPEECH_RATE);
    });

    it('persists the chosen rate in localStorage', () => {
        setSpeechRate(1.1);
        expect(window.localStorage.getItem('jingjiang-speech-rate')).toBe('1.1');
    });

    it('speakChinese uses the configured rate', () => {
        setSpeechRate(1.2);
        const speak = vi.fn();
        class FakeUtterance {
            text: string;
            lang = '';
            rate = 1;
            volume = 1;
            voice: unknown = null;
            constructor(text: string) { this.text = text; }
        }
        vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
        Object.defineProperty(window, 'speechSynthesis', {
            configurable: true,
            value: { speak, cancel: vi.fn(), resume: vi.fn(), getVoices: () => [], speaking: false, pending: false, paused: false },
        });
        try {
            speakChinese('好');
            expect((speak.mock.calls[0][0] as FakeUtterance).rate).toBe(1.2);
        } finally {
            vi.unstubAllGlobals();
            setSpeechRate(DEFAULT_SPEECH_RATE);
        }
    });
});
