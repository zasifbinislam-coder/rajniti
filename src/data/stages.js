// Stage data - procedurally drawn backgrounds
// Each stage describes a Bangladeshi political-cultural location

export const STAGES = {
    MANIK_MIA: {
        id: 'MANIK_MIA',
        name: 'মানিক মিয়া এভিনিউ',
        nameEn: 'Manik Mia Avenue',
        description: 'সংসদ ভবনের সামনে',
        time: 'day',
        weather: 'clear',
        skyTop: 0x87ceeb,
        skyBottom: 0xffd5a4,
        groundColor: 0x6e6e6e,
        accentColor: 0xfff8dc,
        backgroundElements: ['parliament', 'lakes', 'avenue', 'flags'],
        ambientSound: 'crowd'
    },
    PARLIAMENT: {
        id: 'PARLIAMENT',
        name: 'জাতীয় সংসদ',
        nameEn: 'National Parliament',
        description: 'সংসদ ভবনের ভেতরে',
        time: 'day',
        weather: 'clear',
        skyTop: 0xfaf0e6,
        skyBottom: 0xeed5b7,
        groundColor: 0x8b7355,
        accentColor: 0xdaa520,
        backgroundElements: ['parliament_interior', 'pillars', 'speaker_chair'],
        ambientSound: 'parliament'
    },
    SHAHBAG: {
        id: 'SHAHBAG',
        name: 'শাহবাগ চত্বর',
        nameEn: 'Shahbag Square',
        description: 'গণজাগরণ মঞ্চ',
        time: 'evening',
        weather: 'clear',
        skyTop: 0xff6347,
        skyBottom: 0xffd700,
        groundColor: 0x404040,
        accentColor: 0xff0000,
        backgroundElements: ['museum', 'protest_banners', 'ramna_park'],
        ambientSound: 'protest'
    },
    TSC: {
        id: 'TSC',
        name: 'টিএসসি',
        nameEn: 'TSC, DU',
        description: 'ঢাকা বিশ্ববিদ্যালয়',
        time: 'day',
        weather: 'clear',
        skyTop: 0x87ceeb,
        skyBottom: 0xb0e0e6,
        groundColor: 0x6b8e23,
        accentColor: 0xff69b4,
        backgroundElements: ['tsc_building', 'students', 'rickshaw'],
        ambientSound: 'campus'
    },
    PALTAN: {
        id: 'PALTAN',
        name: 'নয়াপল্টন',
        nameEn: 'Naya Paltan',
        description: 'বিএনপি কার্যালয়',
        time: 'evening',
        weather: 'rain',
        skyTop: 0x2f4f4f,
        skyBottom: 0x556b2f,
        groundColor: 0x36454f,
        accentColor: 0x32cd32,
        backgroundElements: ['bnp_office', 'crowd', 'umbrella'],
        ambientSound: 'rally'
    },
    GULSHAN: {
        id: 'GULSHAN',
        name: 'গুলশান',
        nameEn: 'Gulshan',
        description: 'ম্যাডামের বাসভবনের সামনে',
        time: 'night',
        weather: 'foggy',
        skyTop: 0x191970,
        skyBottom: 0x4b0082,
        groundColor: 0x2f2f2f,
        accentColor: 0xffd700,
        backgroundElements: ['mansion', 'security', 'lake'],
        ambientSound: 'night'
    },
    BAITUL_MUKARRAM: {
        id: 'BAITUL_MUKARRAM',
        name: 'বায়তুল মোকাররম',
        nameEn: 'Baitul Mukarram',
        description: 'জাতীয় মসজিদ চত্বর',
        time: 'day',
        weather: 'clear',
        skyTop: 0xffe4b5,
        skyBottom: 0xfff8dc,
        groundColor: 0x8b7d6b,
        accentColor: 0x006400,
        backgroundElements: ['mosque', 'minaret', 'gate'],
        ambientSound: 'azan'
    },
    DUCSU: {
        id: 'DUCSU',
        name: 'ডাকসু ভবন',
        nameEn: 'DUCSU Building',
        description: 'ছাত্র সংসদ ভবন',
        time: 'evening',
        weather: 'clear',
        skyTop: 0xff7f50,
        skyBottom: 0xffd700,
        groundColor: 0x556b2f,
        accentColor: 0xffffff,
        backgroundElements: ['ducsu', 'banyan', 'protest'],
        ambientSound: 'student'
    },
    DHANMONDI_32: {
        id: 'DHANMONDI_32',
        name: 'ধানমন্ডি ৩২',
        nameEn: 'Dhanmondi 32',
        description: 'বঙ্গবন্ধু ভবন',
        time: 'evening',
        weather: 'foggy',
        skyTop: 0x800000,
        skyBottom: 0x8b4513,
        groundColor: 0x2f2f2f,
        accentColor: 0x006400,
        backgroundElements: ['bhaban', 'tree', 'memorial'],
        ambientSound: 'wind'
    },
    PRESS_CLUB: {
        id: 'PRESS_CLUB',
        name: 'জাতীয় প্রেস ক্লাব',
        nameEn: 'National Press Club',
        description: 'সাংবাদিক চত্বর',
        time: 'night',
        weather: 'clear',
        skyTop: 0x000033,
        skyBottom: 0x191970,
        groundColor: 0x404040,
        accentColor: 0xffff00,
        backgroundElements: ['press_club', 'cameras', 'mics'],
        ambientSound: 'press'
    }
};

export const STAGE_LIST = Object.values(STAGES);
export const STAGE_ORDER = ['MANIK_MIA', 'SHAHBAG', 'TSC', 'PALTAN', 'GULSHAN', 'BAITUL_MUKARRAM', 'DUCSU', 'DHANMONDI_32', 'PRESS_CLUB', 'PARLIAMENT'];

export function getStage(id) {
    return STAGES[id];
}
