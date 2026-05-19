// Visual appearance data — iconic / viral outfits per character.
// Keep these data-only; SpriteFactory reads and renders them.
//
// Fields:
//   outfit:    'saree' | 'kurta_pajama' | 'panjabi' | 'suit' | 'jersey' | 'tshirt' |
//              'kurta_jeans' | 'doctor' | 'kurta_cap'
//   outfitColor / outfitAccent : 0xRRGGBB hex
//   skin:      'light' | 'medium' | 'tan' | 'dark'
//   hair:      'short_black' | 'short_gray' | 'short_white' | 'long_black' | 'bald' | 'covered_pallu' | 'covered_hijab' | 'short_brown'
//   facial:    'clean' | 'mustache' | 'beard_short' | 'beard_long' | 'beard_white_long' | 'goatee'
//   accessory: 'none' | 'glasses' | 'sunglasses' | 'cap' | 'turban' | 'headband' | 'scarf'
//   gender:    'm' | 'f'
//   body:      'slim' | 'normal' | 'heavy'
//   jerseyNumber: optional string for sports characters
//   sareeBorder: optional contrasting hex for saree border

export const APPEARANCES = {
    // ===== Awami League =====
    AL_01: { // নেত্রী — Hasina (kalo saree iconic)
        outfit: 'saree', outfitColor: 0x111111, sareeBorder: 0xc41e3a,
        skin: 'light', hair: 'short_gray', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'normal'
    },
    AL_02: { // ছোট ভাই — Joy (Western suit, tech crowd)
        outfit: 'suit', outfitColor: 0x1f3a5f, outfitAccent: 0xc41e3a,
        skin: 'light', hair: 'short_black', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    AL_03: { // কাদের ভাই — Khela hobe master (white panjabi, signature look)
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0xc41e3a,
        skin: 'medium', hair: 'short_gray', facial: 'mustache',
        accessory: 'none', gender: 'm', body: 'slim'
    },
    AL_04: { // রেহানা আপা — Sister R (modest saree)
        outfit: 'saree', outfitColor: 0x6a4a8a, sareeBorder: 0xffd700,
        skin: 'light', hair: 'covered_pallu', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'normal'
    },
    AL_05: { // হাছান মাহমুদ — minister
        outfit: 'panjabi', outfitColor: 0xeeeeee, outfitAccent: 0x1f4e79,
        skin: 'medium', hair: 'short_black', facial: 'mustache',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    AL_06: { // আরাফাত স্যার
        outfit: 'suit', outfitColor: 0x223a55, outfitAccent: 0xff6b35,
        skin: 'light', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    AL_07: { // আনিসুল হক — law minister (lawyer suit)
        outfit: 'suit', outfitColor: 0x000033, outfitAccent: 0xffffff,
        skin: 'medium', hair: 'short_gray', facial: 'mustache',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    AL_08: { // তোফায়েল ভাই — old guard
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x556b2f,
        skin: 'medium', hair: 'short_white', facial: 'clean',
        accessory: 'none', gender: 'm', body: 'slim'
    },
    AL_09: { // মতিয়া আপা — agni kanya (red saree)
        outfit: 'saree', outfitColor: 0xc41e3a, sareeBorder: 0xffd700,
        skin: 'medium', hair: 'short_gray', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'slim'
    },
    AL_10: { // শামীম ভাই — sunglasses signature
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0xc41e3a,
        skin: 'medium', hair: 'short_black', facial: 'mustache',
        accessory: 'sunglasses', gender: 'm', body: 'heavy'
    },

    // ===== BNP =====
    BNP_01: { // যুবরাজ — Tarique (suit, mustache, glasses)
        outfit: 'suit', outfitColor: 0x1a3a1a, outfitAccent: 0xff0000,
        skin: 'medium', hair: 'short_black', facial: 'mustache',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    BNP_02: { // ম্যাডাম — Khaleda (light saree, covered head)
        outfit: 'saree', outfitColor: 0xeeeae0, sareeBorder: 0x006400,
        skin: 'light', hair: 'covered_pallu', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'normal'
    },
    BNP_03: { // ফখরুল ভাই — sec gen (panjabi)
        outfit: 'panjabi', outfitColor: 0xeeeeee, outfitAccent: 0x006400,
        skin: 'medium', hair: 'short_white', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'slim'
    },
    BNP_04: { // রিজভী
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x006400,
        skin: 'medium', hair: 'short_gray', facial: 'mustache',
        accessory: 'glasses', gender: 'm', body: 'slim'
    },
    BNP_05: { // খসরু সাহেব
        outfit: 'suit', outfitColor: 0x2a3050, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_white', facial: 'mustache',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    BNP_06: { // গয়েশ্বর — heavy build, white mustache
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x8b4513,
        skin: 'medium', hair: 'short_white', facial: 'mustache',
        accessory: 'none', gender: 'm', body: 'heavy'
    },
    BNP_07: { // মির্জা আব্বাস
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x006400,
        skin: 'medium', hair: 'short_gray', facial: 'mustache',
        accessory: 'none', gender: 'm', body: 'heavy'
    },
    BNP_08: { // সালাহউদ্দিন
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x006400,
        skin: 'medium', hair: 'short_gray', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    BNP_09: { // মোশাররফ
        outfit: 'panjabi', outfitColor: 0xfafafa, outfitAccent: 0x556b2f,
        skin: 'medium', hair: 'short_white', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    BNP_10: { // মঈন খান — diplomat suit
        outfit: 'suit', outfitColor: 0x223855, outfitAccent: 0xff0000,
        skin: 'medium', hair: 'short_gray', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },

    // ===== Jamaat — kurta + cap + beard =====
    JAMAAT_01: { // আমীরে জামায়াত — long white beard
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x004225,
        skin: 'medium', hair: 'covered_pallu', facial: 'beard_white_long',
        accessory: 'cap', gender: 'm', body: 'normal'
    },
    JAMAAT_02: { // sec gen
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x2f4f4f,
        skin: 'medium', hair: 'short_gray', facial: 'beard_long',
        accessory: 'cap', gender: 'm', body: 'normal'
    },
    JAMAAT_03: { // আজহার সাহেব
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x556b2f,
        skin: 'medium', hair: 'short_gray', facial: 'beard_white_long',
        accessory: 'cap', gender: 'm', body: 'slim'
    },
    JAMAAT_04: { // মুজিবুর সাহেব
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x004225,
        skin: 'medium', hair: 'short_white', facial: 'beard_white_long',
        accessory: 'cap', gender: 'm', body: 'heavy'
    },
    JAMAAT_05: { // তাহের সাহেব
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x556b2f,
        skin: 'medium', hair: 'short_gray', facial: 'beard_long',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    JAMAAT_06: { // শামসুল ইসলাম
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x004225,
        skin: 'medium', hair: 'short_gray', facial: 'beard_long',
        accessory: 'cap', gender: 'm', body: 'normal'
    },
    JAMAAT_07: { // হামিদুর আজাদ
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x004225,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'cap', gender: 'm', body: 'normal'
    },
    JAMAAT_08: { // মাওলানা রফিকুল — turban
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x004225,
        skin: 'medium', hair: 'short_white', facial: 'beard_white_long',
        accessory: 'turban', gender: 'm', body: 'normal'
    },
    JAMAAT_09: { // আকন্দ
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x4f7942,
        skin: 'medium', hair: 'short_gray', facial: 'beard_short',
        accessory: 'cap', gender: 'm', body: 'normal'
    },
    JAMAAT_10: { // জুবায়ের — young
        outfit: 'kurta_cap', outfitColor: 0xfafafa, outfitAccent: 0x66cdaa,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'cap', gender: 'm', body: 'slim'
    },

    // ===== NCP — young modern leaders =====
    NCP_01: { // নাহিদ — kurta + jeans, July icon
        outfit: 'kurta_jeans', outfitColor: 0xff6b35, outfitAccent: 0x004e89,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'none', gender: 'm', body: 'slim'
    },
    NCP_02: { // আক্তার
        outfit: 'kurta_jeans', outfitColor: 0xfafafa, outfitAccent: 0x004e89,
        skin: 'medium', hair: 'short_black', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    NCP_03: { // সারজিস — northern young energy
        outfit: 'tshirt', outfitColor: 0xff4500, outfitAccent: 0x000000,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'none', gender: 'm', body: 'slim'
    },
    NCP_04: { // হাসনাত — JERSEY ICONIC
        outfit: 'jersey', outfitColor: 0xdc143c, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'none', gender: 'm', body: 'slim',
        jerseyNumber: '07'
    },
    NCP_05: { // পাটোয়ারী
        outfit: 'kurta_jeans', outfitColor: 0xfafafa, outfitAccent: 0x008080,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    NCP_06: { // আসিফ মাহমুদ — minister vibe
        outfit: 'kurta_jeans', outfitColor: 0xfafafa, outfitAccent: 0xff8c00,
        skin: 'medium', hair: 'short_black', facial: 'clean',
        accessory: 'glasses', gender: 'm', body: 'slim'
    },
    NCP_07: { // হান্নান মাসুদ
        outfit: 'tshirt', outfitColor: 0x8b008b, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'mustache',
        accessory: 'none', gender: 'm', body: 'normal'
    },
    NCP_08: { // তাসনিম জারা — doctor / lab coat
        outfit: 'doctor', outfitColor: 0xffffff, outfitAccent: 0xff69b4,
        skin: 'light', hair: 'covered_hijab', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'normal'
    },
    NCP_09: { // সামান্তা
        outfit: 'kurta_jeans', outfitColor: 0xda70d6, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'long_black', facial: 'clean',
        accessory: 'none', gender: 'f', body: 'normal'
    },
    NCP_10: { // আদীব
        outfit: 'jersey', outfitColor: 0xb22222, outfitAccent: 0xffffff,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'headband', gender: 'm', body: 'slim',
        jerseyNumber: '10'
    },

    // ===== GOP — student leaders =====
    GOP_01: { // ভিপি নুর — kurta, glasses, signature look
        outfit: 'kurta_jeans', outfitColor: 0xfafafa, outfitAccent: 0x4b0082,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'slim'
    },
    GOP_02: { // রাশেদ খাঁ
        outfit: 'kurta_jeans', outfitColor: 0x800080, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    GOP_03: { // ফারুক হাসান
        outfit: 'tshirt', outfitColor: 0x6a5acd, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'mustache',
        accessory: 'none', gender: 'm', body: 'normal'
    },
    GOP_04: { // নাজমুল
        outfit: 'tshirt', outfitColor: 0x9370db, outfitAccent: 0xffffff,
        skin: 'medium', hair: 'short_black', facial: 'clean',
        accessory: 'headband', gender: 'm', body: 'slim'
    },
    GOP_05: { // মেহেদী
        outfit: 'kurta_jeans', outfitColor: 0x4b0082, outfitAccent: 0x90ee90,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    GOP_06: { // তারেক রেজা
        outfit: 'kurta_jeans', outfitColor: 0xfafafa, outfitAccent: 0x6495ed,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    GOP_07: { // মাসুদ
        outfit: 'tshirt', outfitColor: 0x483d8b, outfitAccent: 0xffffff,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'glasses', gender: 'm', body: 'normal'
    },
    GOP_08: { // আনিকা — modest student
        outfit: 'kurta_jeans', outfitColor: 0xff1493, outfitAccent: 0xffd700,
        skin: 'light', hair: 'covered_hijab', facial: 'clean',
        accessory: 'glasses', gender: 'f', body: 'normal'
    },
    GOP_09: { // সাকিব
        outfit: 'jersey', outfitColor: 0xc71585, outfitAccent: 0xffffff,
        skin: 'medium', hair: 'short_black', facial: 'clean',
        accessory: 'headband', gender: 'm', body: 'slim',
        jerseyNumber: '09'
    },
    GOP_10: { // রিফাত
        outfit: 'tshirt', outfitColor: 0x8a2be2, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'beard_short',
        accessory: 'none', gender: 'm', body: 'heavy'
    }
};

const SKIN_TONES = {
    light: 0xfaddb1,
    medium: 0xe8b48a,
    tan: 0xc99878,
    dark: 0x8d5524
};

const HAIR_COLORS = {
    short_black: 0x1a1a1a,
    short_brown: 0x3a2820,
    short_gray: 0x666666,
    short_white: 0xdddddd,
    long_black: 0x1a1a1a,
    bald: null,
    covered_pallu: null, // no hair drawn — covered by saree pallu
    covered_hijab: null  // no hair drawn — covered by hijab
};

export function getAppearance(charId) {
    return APPEARANCES[charId] || {
        outfit: 'panjabi', outfitColor: 0x666666, outfitAccent: 0xffd700,
        skin: 'medium', hair: 'short_black', facial: 'clean',
        accessory: 'none', gender: 'm', body: 'normal'
    };
}

export function getSkinColor(skin) { return SKIN_TONES[skin] || SKIN_TONES.medium; }
export function getHairColor(hair) { return HAIR_COLORS[hair]; }
