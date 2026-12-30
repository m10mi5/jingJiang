/// <reference types="vite/client" />

// Keep a reference to the active utterance: iOS Safari stops speaking if the
// utterance object is garbage-collected while it is playing.
let currentUtterance: SpeechSynthesisUtterance | null = null;

export const MIN_SPEECH_RATE = 0.4;
export const MAX_SPEECH_RATE = 1.4;
export const DEFAULT_SPEECH_RATE = 0.7;

const SPEECH_RATE_STORAGE_KEY = 'jingjiang-speech-rate';

interface AudioSessionLike {
    type?: string;
}

function clampSpeechRate(rate: number): number {
    return Math.min(MAX_SPEECH_RATE, Math.max(MIN_SPEECH_RATE, rate));
}

function loadSpeechRate(): number {
    if (typeof window === 'undefined') {
        return DEFAULT_SPEECH_RATE;
    }
    try {
        const raw = window.localStorage.getItem(SPEECH_RATE_STORAGE_KEY);
        const parsed = raw === null ? NaN : Number(raw);
        return Number.isFinite(parsed) ? clampSpeechRate(parsed) : DEFAULT_SPEECH_RATE;
    } catch {
        return DEFAULT_SPEECH_RATE;
    }
}

let speechRate = loadSpeechRate();

export function getSpeechRate(): number {
    return speechRate;
}

export function setSpeechRate(rate: number): void {
    speechRate = clampSpeechRate(rate);
    if (typeof window === 'undefined') {
        return;
    }
    try {
        window.localStorage.setItem(SPEECH_RATE_STORAGE_KEY, String(speechRate));
    } catch {
        // Ignore storage errors in private mode or strict environments.
    }
}

// iOS routes Web Speech through the ambient audio session, which is muted by
// the hardware ring/silent switch. Declaring a "playback" session (iOS 16.4+)
// makes speech audible even with the silent switch on.
function ensurePlaybackAudioSession(): void {
    if (typeof navigator === 'undefined') {
        return;
    }
    const audioSession = (navigator as Navigator & { audioSession?: AudioSessionLike }).audioSession;
    if (!audioSession) {
        return;
    }
    try {
        audioSession.type = 'playback';
    } catch {
        // Older browsers may throw — ignore.
    }
}

function getChineseVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
    const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
    const list = voices ?? [];
    return list.find(v => /^zh([-_]CN)?$/i.test(v.lang))
        ?? list.find(v => /^zh/i.test(v.lang))
        ?? list.find(v => /zh|cmn|chinese/i.test(`${v.lang} ${v.name}`))
        ?? null;
}

/**
 * Speak Mandarin text using the device's built-in speech synthesis
 * (Web Speech API, lang zh-CN). No audio files are used.
 */
export function speakChinese(text: string): void {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
        return;
    }
    const synth = window.speechSynthesis;

    ensurePlaybackAudioSession();

    // Only cancel when something is actually playing — calling cancel() on an
    // idle engine immediately before speak() silences playback on iOS Safari.
    if (synth.speaking || synth.pending) {
        synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = speechRate;
    utterance.volume = 1;

    const voice = getChineseVoice(synth);
    if (voice) {
        utterance.voice = voice;
    }

    currentUtterance = utterance;
    synth.speak(utterance);

    if (synth.paused) {
        synth.resume();
    }
}
