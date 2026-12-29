import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { speakChinese } from './speech';

describe('speakChinese()', () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    const getVoices = vi.fn();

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
        getVoices.mockReset();
        getVoices.mockReturnValue([]);
        vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
        Object.defineProperty(window, 'speechSynthesis', {
            configurable: true,
            value: { speak, cancel, getVoices },
        });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('speaks the given text in zh-CN at a slower rate', () => {
        speakChinese('你');
        expect(cancel).toHaveBeenCalled();
        expect(speak).toHaveBeenCalledTimes(1);
        const utterance = speak.mock.calls[0][0] as FakeUtterance;
        expect(utterance.text).toBe('你');
        expect(utterance.lang).toBe('zh-CN');
        expect(utterance.rate).toBeLessThan(1);
    });

    it('prefers a Chinese voice when the device offers one', () => {
        const zhVoice = { lang: 'zh-CN', name: 'Tingting' };
        getVoices.mockReturnValue([{ lang: 'en-US', name: 'Samantha' }, zhVoice]);
        speakChinese('好');
        const utterance = speak.mock.calls[0][0] as FakeUtterance;
        expect(utterance.voice).toBe(zhVoice);
    });

    it('does nothing when speech synthesis is unavailable', () => {
        Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: undefined });
        expect(() => speakChinese('好')).not.toThrow();
    });
});
