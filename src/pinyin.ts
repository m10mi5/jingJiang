// Pinyin deck content (hand-edited source of truth).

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

export const PINYIN_INITIALS: PinyinInitial[] = [
    { symbol: "b", syllable: "bo", exampleHanzi: "播", examplePinyin: "bō", exampleMeaning: "to broadcast / to sow", type: 'initial' },
    { symbol: "p", syllable: "po", exampleHanzi: "坡", examplePinyin: "pō", exampleMeaning: "slope", type: 'initial' },
    { symbol: "m", syllable: "mo", exampleHanzi: "摸", examplePinyin: "mō", exampleMeaning: "to touch / to feel", type: 'initial' },
    { symbol: "f", syllable: "fo", exampleHanzi: "佛", examplePinyin: "fó", exampleMeaning: "buddha", type: 'initial' },
    { symbol: "d", syllable: "de", exampleHanzi: "德", examplePinyin: "dé", exampleMeaning: "virtue", type: 'initial' },
    { symbol: "t", syllable: "te", exampleHanzi: "特", examplePinyin: "tè", exampleMeaning: "special", type: 'initial' },
    { symbol: "n", syllable: "ne", exampleHanzi: "呢", examplePinyin: "ne", exampleMeaning: "question particle", type: 'initial' },
    { symbol: "l", syllable: "le", exampleHanzi: "乐", examplePinyin: "lè", exampleMeaning: "happy / joy", type: 'initial' },
    { symbol: "g", syllable: "ge", exampleHanzi: "哥", examplePinyin: "gē", exampleMeaning: "older brother", type: 'initial' },
    { symbol: "k", syllable: "ke", exampleHanzi: "科", examplePinyin: "kē", exampleMeaning: "branch of study", type: 'initial' },
    { symbol: "h", syllable: "he", exampleHanzi: "喝", examplePinyin: "hē", exampleMeaning: "to drink", type: 'initial' },
    { symbol: "j", syllable: "ji", exampleHanzi: "鸡", examplePinyin: "jī", exampleMeaning: "chicken", type: 'initial' },
    { symbol: "q", syllable: "qi", exampleHanzi: "七", examplePinyin: "qī", exampleMeaning: "seven", type: 'initial' },
    { symbol: "x", syllable: "xi", exampleHanzi: "西", examplePinyin: "xī", exampleMeaning: "west", type: 'initial' },
    { symbol: "zh", syllable: "zhi", exampleHanzi: "知", examplePinyin: "zhī", exampleMeaning: "to know", type: 'initial' },
    { symbol: "ch", syllable: "chi", exampleHanzi: "吃", examplePinyin: "chī", exampleMeaning: "to eat", type: 'initial' },
    { symbol: "sh", syllable: "shi", exampleHanzi: "诗", examplePinyin: "shī", exampleMeaning: "poem", type: 'initial' },
    { symbol: "r", syllable: "ri", exampleHanzi: "日", examplePinyin: "rì", exampleMeaning: "sun / day", type: 'initial' },
    { symbol: "z", syllable: "zi", exampleHanzi: "资", examplePinyin: "zī", exampleMeaning: "resources", type: 'initial' },
    { symbol: "c", syllable: "ci", exampleHanzi: "雌", examplePinyin: "cī", exampleMeaning: "female (of animals)", type: 'initial' },
    { symbol: "s", syllable: "si", exampleHanzi: "思", examplePinyin: "sī", exampleMeaning: "to think", type: 'initial' },
    { symbol: "y", syllable: "yi", exampleHanzi: "一", examplePinyin: "yī", exampleMeaning: "one", type: 'initial' },
    { symbol: "w", syllable: "wu", exampleHanzi: "乌", examplePinyin: "wū", exampleMeaning: "crow / black", type: 'initial' }
];

export const PINYIN_FINALS: PinyinFinal[] = [
    { symbol: "a", exampleHanzi: "阿", examplePinyin: "ā", exampleMeaning: "ah (prefix)", type: 'final' },
    { symbol: "o", exampleHanzi: "哦", examplePinyin: "ó", exampleMeaning: "oh (surprise)", type: 'final' },
    { symbol: "e", exampleHanzi: "鹅", examplePinyin: "é", exampleMeaning: "goose", type: 'final' },
    { symbol: "er", exampleHanzi: "儿", examplePinyin: "ér", exampleMeaning: "child", type: 'final' },
    { symbol: "i", exampleHanzi: "衣", examplePinyin: "yī", exampleMeaning: "clothes", type: 'final' },
    { symbol: "u", exampleHanzi: "乌", examplePinyin: "wū", exampleMeaning: "crow / black", type: 'final' },
    { symbol: "ü", exampleHanzi: "迂", examplePinyin: "yū", exampleMeaning: "roundabout", type: 'final' },
    { symbol: "ai", exampleHanzi: "爱", examplePinyin: "ài", exampleMeaning: "to love", type: 'final' },
    { symbol: "ei", exampleHanzi: "欸", examplePinyin: "èi", exampleMeaning: "hey (exclamation)", type: 'final' },
    { symbol: "ao", exampleHanzi: "奥", examplePinyin: "ào", exampleMeaning: "profound (olympics)", type: 'final' },
    { symbol: "ou", exampleHanzi: "欧", examplePinyin: "ōu", exampleMeaning: "europe", type: 'final' },
    { symbol: "ia", exampleHanzi: "呀", examplePinyin: "yā", exampleMeaning: "ah (surprise)", type: 'final' },
    { symbol: "ie", exampleHanzi: "耶", examplePinyin: "yē", exampleMeaning: "yeah (exclamation)", type: 'final' },
    { symbol: "iao", exampleHanzi: "腰", examplePinyin: "yāo", exampleMeaning: "waist", type: 'final' },
    { symbol: "iu", exampleHanzi: "优", examplePinyin: "yōu", exampleMeaning: "excellent", type: 'final' },
    { symbol: "ua", exampleHanzi: "蛙", examplePinyin: "wā", exampleMeaning: "frog", type: 'final' },
    { symbol: "uo", exampleHanzi: "窝", examplePinyin: "wō", exampleMeaning: "nest", type: 'final' },
    { symbol: "uai", exampleHanzi: "歪", examplePinyin: "wāi", exampleMeaning: "crooked", type: 'final' },
    { symbol: "ui", exampleHanzi: "威", examplePinyin: "wēi", exampleMeaning: "might / power", type: 'final' },
    { symbol: "üe", exampleHanzi: "约", examplePinyin: "yuē", exampleMeaning: "appointment / about", type: 'final' },
    { symbol: "an", exampleHanzi: "安", examplePinyin: "ān", exampleMeaning: "peace / quiet", type: 'final' },
    { symbol: "en", exampleHanzi: "恩", examplePinyin: "ēn", exampleMeaning: "kindness / grace", type: 'final' },
    { symbol: "ang", exampleHanzi: "昂", examplePinyin: "áng", exampleMeaning: "to hold (one's head) high", type: 'final' },
    { symbol: "eng", exampleHanzi: "风", examplePinyin: "fēng", exampleMeaning: "wind", type: 'final' },
    { symbol: "ian", exampleHanzi: "烟", examplePinyin: "yān", exampleMeaning: "smoke", type: 'final' },
    { symbol: "in", exampleHanzi: "音", examplePinyin: "yīn", exampleMeaning: "sound", type: 'final' },
    { symbol: "iang", exampleHanzi: "央", examplePinyin: "yāng", exampleMeaning: "center", type: 'final' },
    { symbol: "ing", exampleHanzi: "英", examplePinyin: "yīng", exampleMeaning: "hero / brave", type: 'final' },
    { symbol: "iong", exampleHanzi: "雍", examplePinyin: "yōng", exampleMeaning: "harmony", type: 'final' },
    { symbol: "uan", exampleHanzi: "弯", examplePinyin: "wān", exampleMeaning: "bend / curve", type: 'final' },
    { symbol: "un", exampleHanzi: "温", examplePinyin: "wēn", exampleMeaning: "warm", type: 'final' },
    { symbol: "uang", exampleHanzi: "汪", examplePinyin: "wāng", exampleMeaning: "vast (of water)", type: 'final' },
    { symbol: "ueng", exampleHanzi: "翁", examplePinyin: "wēng", exampleMeaning: "old man", type: 'final' },
    { symbol: "üan", exampleHanzi: "冤", examplePinyin: "yuān", exampleMeaning: "injustice", type: 'final' },
    { symbol: "ün", exampleHanzi: "晕", examplePinyin: "yūn", exampleMeaning: "dizzy / faint", type: 'final' }
];

export const PINYIN_TONES: PinyinTone[] = [
    { ruleLabel: "first tone · high and level", hanzi: "妈", pinyin: "mā", meaning: "mother", tone: 'First', type: 'tone' },
    { ruleLabel: "second tone · rising", hanzi: "麻", pinyin: "má", meaning: "hemp", tone: 'Second', type: 'tone' },
    { ruleLabel: "third tone · falling then rising", hanzi: "马", pinyin: "mǎ", meaning: "horse", tone: 'Third', type: 'tone' },
    { ruleLabel: "fourth tone · falling", hanzi: "骂", pinyin: "mà", meaning: "to scold", tone: 'Fourth', type: 'tone' },
    { ruleLabel: "neutral tone · light and short", hanzi: "吗", pinyin: "ma", meaning: "question particle", tone: 'Neutral', type: 'tone' },
    { ruleLabel: "sandhi · third + third becomes second + third", hanzi: "你好", pinyin: "nǐ hǎo → ní hǎo", meaning: "hello", tone: 'Sandhi', type: 'tone' },
    { ruleLabel: "sandhi · 不 bù becomes bú before fourth tone", hanzi: "不是", pinyin: "bù shì → bú shì", meaning: "to not be", tone: 'Sandhi', type: 'tone' },
    { ruleLabel: "sandhi · 一 yī changes before fourth tone", hanzi: "一样", pinyin: "yī yàng → yí yàng", meaning: "the same / alike", tone: 'Sandhi', type: 'tone' }
];
