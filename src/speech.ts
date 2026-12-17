/// <reference types="vite/client" />

/**
 * Play a pre-generated audio file from public/audio/.
 * All cards ship an MP3 synthesised by edge-tts (see book/generate_audio.py);
 * browser TTS is only a last-resort fallback and is never the primary path.
 */
export function speakChinese(text: string, audioFile?: string): void {
    if (audioFile) {
        const audio = new Audio(`${import.meta.env.BASE_URL}audio/${audioFile}`);
        audio.play();
        return;
    }
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    window.speechSynthesis.speak(utterance);
}
