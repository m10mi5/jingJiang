/// <reference types="vite/client" />

/**
 * Speak Mandarin text using the device's built-in speech synthesis
 * (Web Speech API, lang zh-CN). No audio files are used.
 */
export function speakChinese(text: string): void {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
        return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.7;

    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find(v => /^zh([-_]CN)?/i.test(v.lang))
        ?? voices.find(v => /zh|cmn|chinese/i.test(`${v.lang} ${v.name}`));
    if (zhVoice) {
        utterance.voice = zhVoice;
    }

    window.speechSynthesis.speak(utterance);
}
