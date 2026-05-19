// Character roster — 5 parties × 10 characters each = 50 fighters.
// All depictions are SATIRICAL/CARICATURE. Names reference real public political
// figures known from Bangladeshi public discourse, used as parody.
//
// Stat range: 1-10
// archetype: 'rushdown' | 'grappler' | 'zoner' | 'allrounder' | 'speedster' | 'tank' | 'tricky'

export const CHARACTERS = {
    // ============================================================
    // আওয়ামী লীগ — AL
    // ============================================================
    AL_01: {
        id: 'AL_01', party: 'AL',
        name: 'নেত্রী', nameEn: 'The Netri',
        title: 'পলায়নকারী রানী',
        archetype: 'tank',
        stats: { health: 10, power: 8, speed: 4, technique: 7, range: 6 },
        bodyTint: 0xc41e3a, accentTint: 0xffffff,
        special: { name: 'ami palabo na', label: 'আমি পলাবো না!', type: 'projectile' },
        super: { name: 'helicopter escape', label: 'হেলিকপ্টার এসকেপ' },
        taunt: 'খেলা হবে...',
        winQuote: 'ইতিহাস আমাকে বিচার করবে।',
        loseQuote: 'ভারতে দেখা হবে!'
    },
    AL_02: {
        id: 'AL_02', party: 'AL',
        name: 'ছোট ভাই', nameEn: 'The Heir',
        title: 'ডিজিটাল প্রিন্স',
        archetype: 'zoner',
        stats: { health: 6, power: 6, speed: 7, technique: 9, range: 9 },
        bodyTint: 0x6a0dad, accentTint: 0xffffff,
        special: { name: 'digital strike', label: 'ডিজিটাল স্ট্রাইক', type: 'projectile' },
        super: { name: 'cyber tribunal', label: 'সাইবার ট্রাইব্যুনাল' },
        taunt: 'আমি কোডার, তুমি লোডার।',
        winQuote: 'লাইক, কমেন্ট, শেয়ার।',
        loseQuote: 'টেক ডাউন...'
    },
    AL_03: {
        id: 'AL_03', party: 'AL',
        name: 'কাদের ভাই', nameEn: 'Khela Master',
        title: 'খেলা হবে জেনারেল',
        archetype: 'rushdown',
        stats: { health: 7, power: 9, speed: 8, technique: 6, range: 5 },
        bodyTint: 0xff4500, accentTint: 0x000000,
        special: { name: 'khela hobe', label: 'খেলা হবে!', type: 'rush' },
        super: { name: 'sangbad sammelan', label: 'সংবাদ সম্মেলন বোমা' },
        taunt: 'খেলা হবে! খেলা হবে! খেলা হবে!',
        winQuote: 'খেলা শেষ!',
        loseQuote: 'আমি পলাবো না... আমি পলাবো না...'
    },
    AL_04: {
        id: 'AL_04', party: 'AL',
        name: 'রেহানা আপা', nameEn: 'Sister R',
        title: 'নীরব শক্তি',
        archetype: 'tricky',
        stats: { health: 6, power: 5, speed: 7, technique: 8, range: 6 },
        bodyTint: 0x8b0000, accentTint: 0xf5f5dc,
        special: { name: 'silent shadow', label: 'নীরব ছায়া', type: 'teleport' },
        super: { name: 'london diplomacy', label: 'লন্ডন ডিপ্লোম্যাসি' },
        taunt: 'আমি কথা বলি না, কাজ করি।',
        winQuote: 'নীরবেই বিজয়।',
        loseQuote: 'সময় সব বলে দেবে।'
    },
    AL_05: {
        id: 'AL_05', party: 'AL',
        name: 'হাছান মাহমুদ', nameEn: 'Spokesman H',
        title: 'মন্ত্রী মুখপাত্র',
        archetype: 'allrounder',
        stats: { health: 7, power: 6, speed: 6, technique: 7, range: 7 },
        bodyTint: 0xb22222, accentTint: 0xffd700,
        special: { name: 'press briefing', label: 'প্রেস ব্রিফিং', type: 'projectile' },
        super: { name: 'tathya bibhran', label: 'তথ্য বিভ্রান্তি' },
        taunt: 'আজকের সংবাদ সম্মেলনে...',
        winQuote: 'গণমাধ্যমে আমাদের জয়।',
        loseQuote: 'নো কমেন্ট।'
    },
    AL_06: {
        id: 'AL_06', party: 'AL',
        name: 'আরাফাত স্যার', nameEn: 'Doctor A',
        title: 'রিসার্চ মন্ত্রী',
        archetype: 'zoner',
        stats: { health: 6, power: 5, speed: 7, technique: 9, range: 8 },
        bodyTint: 0x4682b4, accentTint: 0xffffff,
        special: { name: 'research strike', label: 'গবেষণা স্ট্রাইক', type: 'projectile' },
        super: { name: 'data dump', label: 'ডেটা ডাম্প' },
        taunt: 'গবেষণা বলছে তুমি হারবে।',
        winQuote: 'গবেষণা সঠিক ছিল।',
        loseQuote: 'এটা প্রত্যাশিত ছিল না।'
    },
    AL_07: {
        id: 'AL_07', party: 'AL',
        name: 'আনিসুল হক', nameEn: 'Law Minister',
        title: 'আইনের গুরু',
        archetype: 'tank',
        stats: { health: 8, power: 7, speed: 4, technique: 8, range: 5 },
        bodyTint: 0x000080, accentTint: 0xffffff,
        special: { name: 'court order', label: 'কোর্ট অর্ডার', type: 'lockdown' },
        super: { name: 'special tribunal', label: 'বিশেষ ট্রাইব্যুনাল' },
        taunt: 'আইন তোমাকে খুঁজছে।',
        winQuote: 'মাই লর্ড সন্তুষ্ট।',
        loseQuote: 'আপিল করবো।'
    },
    AL_08: {
        id: 'AL_08', party: 'AL',
        name: 'তোফায়েল ভাই', nameEn: 'Veteran T',
        title: 'প্রবীণ যোদ্ধা',
        archetype: 'grappler',
        stats: { health: 9, power: 8, speed: 4, technique: 7, range: 4 },
        bodyTint: 0x556b2f, accentTint: 0xffd700,
        special: { name: '69 wave', label: '৬৯-এর ঢেউ', type: 'rush' },
        super: { name: 'old guard', label: 'পুরাতন প্রহরী' },
        taunt: 'আমি ৬৯-এ লড়েছি, তুমি কে?',
        winQuote: 'ইতিহাসের পক্ষে আছি।',
        loseQuote: 'বুড়ো হয়েছি, তবু...'
    },
    AL_09: {
        id: 'AL_09', party: 'AL',
        name: 'মতিয়া আপা', nameEn: 'Aggie M',
        title: 'অগ্নিকন্যা',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 5 },
        bodyTint: 0xff1493, accentTint: 0xffd700,
        special: { name: 'agni jet', label: 'অগ্নি জেট', type: 'rush' },
        super: { name: 'fasal protirodh', label: 'ফসল প্রতিরোধ' },
        taunt: 'অগ্নিকন্যা পিছু হটে না।',
        winQuote: 'আগুন এখনো নিভেনি।',
        loseQuote: 'আগুন এখনো জ্বলবে।'
    },
    AL_10: {
        id: 'AL_10', party: 'AL',
        name: 'শামীম ভাই', nameEn: 'Khela Originator',
        title: 'খেলা হবে আদি গুরু',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 5, range: 4 },
        bodyTint: 0xdc143c, accentTint: 0x000000,
        special: { name: 'narayanganj rush', label: 'নারায়ণগঞ্জ রাশ', type: 'rush' },
        super: { name: 'azan diye khela', label: 'আজান দিয়ে খেলা হবে' },
        taunt: 'খেলা হবে — এটা আমার আবিষ্কার।',
        winQuote: 'নারায়ণগঞ্জ চিরকাল।',
        loseQuote: 'এই খেলা চলবে।'
    },

    // ============================================================
    // বিএনপি — BNP
    // ============================================================
    BNP_01: {
        id: 'BNP_01', party: 'BNP',
        name: 'যুবরাজ', nameEn: 'The Crown Prince',
        title: 'লন্ডন থেকে দেশনায়ক',
        archetype: 'allrounder',
        stats: { health: 8, power: 7, speed: 7, technique: 8, range: 7 },
        bodyTint: 0x228b22, accentTint: 0xff0000,
        special: { name: 'london strike', label: 'লন্ডন স্ট্রাইক', type: 'projectile' },
        super: { name: 'desh nayok return', label: 'দেশনায়কের প্রত্যাবর্তন' },
        taunt: 'লন্ডন থেকেই কন্ট্রোল।',
        winQuote: 'বাংলাদেশ জিন্দাবাদ!',
        loseQuote: 'এই লড়াই চলবে।'
    },
    BNP_02: {
        id: 'BNP_02', party: 'BNP',
        name: 'ম্যাডাম', nameEn: 'The Madam',
        title: 'আপোসহীন নেত্রী',
        archetype: 'tank',
        stats: { health: 10, power: 7, speed: 3, technique: 8, range: 5 },
        bodyTint: 0x006400, accentTint: 0xff0000,
        special: { name: 'apos hin', label: 'আপোসহীন', type: 'counter' },
        super: { name: 'gulshan strike', label: 'গুলশান স্ট্রাইক' },
        taunt: 'আমি আপোস করি না।',
        winQuote: 'গণতন্ত্রের মা।',
        loseQuote: 'বাংলাদেশ চিরঞ্জীব।'
    },
    BNP_03: {
        id: 'BNP_03', party: 'BNP',
        name: 'ফখরুল ভাই', nameEn: 'Sec Gen F',
        title: 'অহিংস মহাসচিব',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 6, technique: 9, range: 8 },
        bodyTint: 0x8fbc8f, accentTint: 0x000080,
        special: { name: 'andolon cholbe', label: 'আন্দোলন চলবে!', type: 'projectile' },
        super: { name: 'naya programma', label: 'নয়া কর্মসূচি' },
        taunt: 'আন্দোলন চলবে... চলবেই।',
        winQuote: 'গণতন্ত্রের জয়।',
        loseQuote: 'কাল আবার কর্মসূচি।'
    },
    BNP_04: {
        id: 'BNP_04', party: 'BNP',
        name: 'রিজভী ভাই', nameEn: 'Rezvi',
        title: 'মধ্যরাতের প্রেস কন্ফারেন্স',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 6 },
        bodyTint: 0x32cd32, accentTint: 0xffd700,
        special: { name: 'midnight press', label: 'মধ্যরাতের প্রেস', type: 'projectile' },
        super: { name: 'naya paltan blast', label: 'নয়াপল্টন ব্লাস্ট' },
        taunt: 'এখনো ঘুমাইনি।',
        winQuote: 'নয়াপল্টন জয়ী।',
        loseQuote: 'কালকের প্রেসে দেখা হবে।'
    },
    BNP_05: {
        id: 'BNP_05', party: 'BNP',
        name: 'খসরু সাহেব', nameEn: 'Amir K',
        title: 'অর্থনীতির অভিজ্ঞ',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 5, technique: 9, range: 8 },
        bodyTint: 0x4169e1, accentTint: 0xffd700,
        special: { name: 'economy crash', label: 'অর্থনীতি ক্র্যাশ', type: 'projectile' },
        super: { name: 'global pressure', label: 'বৈশ্বিক চাপ' },
        taunt: 'মার্কিন স্যাংশন আসছে।',
        winQuote: 'অর্থনীতি বুঝি।',
        loseQuote: 'গ্লোবাল কনটেক্সট ভিন্ন।'
    },
    BNP_06: {
        id: 'BNP_06', party: 'BNP',
        name: 'গয়েশ্বর দা', nameEn: 'Gayes',
        title: 'রসিকতার বাঘ',
        archetype: 'tricky',
        stats: { health: 7, power: 7, speed: 5, technique: 8, range: 5 },
        bodyTint: 0x8b4513, accentTint: 0xffd700,
        special: { name: 'roshikota', label: 'রসিকতা শেল', type: 'projectile' },
        super: { name: 'sotyer punosh', label: 'সত্যের পুনঃপাঠ' },
        taunt: 'হাসতে হাসতে মারবো।',
        winQuote: 'হাসি থামে না।',
        loseQuote: 'রসিকতাও শেষ।'
    },
    BNP_07: {
        id: 'BNP_07', party: 'BNP',
        name: 'মির্জা আব্বাস', nameEn: 'Mirza A',
        title: 'মেয়র মির্জা',
        archetype: 'tank',
        stats: { health: 9, power: 8, speed: 4, technique: 6, range: 5 },
        bodyTint: 0x2e8b57, accentTint: 0xff4500,
        special: { name: 'city slam', label: 'নগর স্ল্যাম', type: 'rush' },
        super: { name: 'paltan stand', label: 'পল্টন স্ট্যান্ড' },
        taunt: 'এই শহর আমার চেনা।',
        winQuote: 'নগর আমার।',
        loseQuote: 'নগর তবু আমার।'
    },
    BNP_08: {
        id: 'BNP_08', party: 'BNP',
        name: 'সালাহউদ্দিন', nameEn: 'Salahuddin',
        title: 'নিখোঁজ যোদ্ধা',
        archetype: 'tricky',
        stats: { health: 7, power: 7, speed: 8, technique: 8, range: 6 },
        bodyTint: 0x483d8b, accentTint: 0xffd700,
        special: { name: 'vanish strike', label: 'অদৃশ্য স্ট্রাইক', type: 'teleport' },
        super: { name: 'shillong return', label: 'শিলং প্রত্যাবর্তন' },
        taunt: 'আমাকে খুঁজে পাবে?',
        winQuote: 'আবার ফিরবো।',
        loseQuote: 'অদৃশ্য হই।'
    },
    BNP_09: {
        id: 'BNP_09', party: 'BNP',
        name: 'মোশাররফ', nameEn: 'Mosharraf',
        title: 'প্রবীণ যোদ্ধা',
        archetype: 'allrounder',
        stats: { health: 8, power: 7, speed: 5, technique: 7, range: 6 },
        bodyTint: 0x6b8e23, accentTint: 0xff0000,
        special: { name: 'old guard', label: 'প্রবীণ প্রহরী', type: 'counter' },
        super: { name: 'daftar dakhal', label: 'দপ্তর দখল' },
        taunt: 'অভিজ্ঞতা ছাড় দেয় না।',
        winQuote: 'অভিজ্ঞতাই জয়ী।',
        loseQuote: 'অভিজ্ঞতা থামে না।'
    },
    BNP_10: {
        id: 'BNP_10', party: 'BNP',
        name: 'মঈন খান', nameEn: 'Moin K',
        title: 'কূটনৈতিক যোদ্ধা',
        archetype: 'zoner',
        stats: { health: 7, power: 5, speed: 6, technique: 9, range: 9 },
        bodyTint: 0x4682b4, accentTint: 0xff0000,
        special: { name: 'diplomat shot', label: 'কূটনৈতিক শট', type: 'projectile' },
        super: { name: 'global alliance', label: 'বৈশ্বিক জোট' },
        taunt: 'বিশ্ব আমাদের সাথে।',
        winQuote: 'কূটনীতির জয়।',
        loseQuote: 'বৈশ্বিক চাপ আসছে।'
    },

    // ============================================================
    // জামায়াত — JAMAAT
    // ============================================================
    JAMAAT_01: {
        id: 'JAMAAT_01', party: 'JAMAAT',
        name: 'আমীরে জামায়াত', nameEn: 'The Ameer',
        title: 'ডাক্তার আমীর',
        archetype: 'allrounder',
        stats: { health: 8, power: 7, speed: 6, technique: 9, range: 7 },
        bodyTint: 0x004225, accentTint: 0xffffff,
        special: { name: 'taraju balance', label: 'দাঁড়িপাল্লা ব্যালেন্স', type: 'counter' },
        super: { name: 'islami songhati', label: 'ইসলামী সংহতি' },
        taunt: 'আদর্শ আমাদের শক্তি।',
        winQuote: 'আল্লাহু আকবার।',
        loseQuote: 'আদর্শ অপরাজেয়।'
    },
    JAMAAT_02: {
        id: 'JAMAAT_02', party: 'JAMAAT',
        name: 'সেক্রেটারি জেনারেল', nameEn: 'Sec Gen J',
        title: 'কৌশলী মহাসচিব',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 6, technique: 9, range: 8 },
        bodyTint: 0x2f4f4f, accentTint: 0xffffff,
        special: { name: 'kowshol', label: 'কৌশল প্রক্ষেপণ', type: 'projectile' },
        super: { name: 'ittihad', label: 'ইত্তেহাদ' },
        taunt: 'প্রতিটি পদক্ষেপ গণনার।',
        winQuote: 'কৌশলের জয়।',
        loseQuote: 'নতুন কৌশল আসছে।'
    },
    JAMAAT_03: {
        id: 'JAMAAT_03', party: 'JAMAAT',
        name: 'আজহার সাহেব', nameEn: 'Azharul I',
        title: 'প্রবীণ নেতা',
        archetype: 'tank',
        stats: { health: 9, power: 8, speed: 3, technique: 7, range: 5 },
        bodyTint: 0x556b2f, accentTint: 0xffffff,
        special: { name: 'shahadat', label: 'শাহাদাত স্ট্যান্ড', type: 'counter' },
        super: { name: 'tribunal break', label: 'ট্রাইব্যুনাল ভাঙন' },
        taunt: 'আমি অনড়।',
        winQuote: 'হক জিতেছে।',
        loseQuote: 'হক অপরাজেয়।'
    },
    JAMAAT_04: {
        id: 'JAMAAT_04', party: 'JAMAAT',
        name: 'মুজিবুর সাহেব', nameEn: 'Naib M',
        title: 'নায়েবে আমীর',
        archetype: 'grappler',
        stats: { health: 9, power: 9, speed: 3, technique: 6, range: 4 },
        bodyTint: 0x3b5323, accentTint: 0xf5f5dc,
        special: { name: 'iron grip', label: 'লোহার মুঠি', type: 'grab' },
        super: { name: 'ummah unity', label: 'উম্মাহ ঐক্য' },
        taunt: 'মুঠি আঁটো করো।',
        winQuote: 'ঐক্যই শক্তি।',
        loseQuote: 'মুঠি খোলেনি।'
    },
    JAMAAT_05: {
        id: 'JAMAAT_05', party: 'JAMAAT',
        name: 'তাহের সাহেব', nameEn: 'Taher',
        title: 'বুদ্ধিজীবী যোদ্ধা',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 6, technique: 9, range: 8 },
        bodyTint: 0x8fbc8f, accentTint: 0x000000,
        special: { name: 'lecture bomb', label: 'লেকচার বোমা', type: 'projectile' },
        super: { name: 'ideology storm', label: 'মতাদর্শের ঝড়' },
        taunt: 'বুঝিয়ে শেষ করবো।',
        winQuote: 'যুক্তি জিতেছে।',
        loseQuote: 'লেকচার চলবে।'
    },
    JAMAAT_06: {
        id: 'JAMAAT_06', party: 'JAMAAT',
        name: 'শামসুল ইসলাম', nameEn: 'Shamsul I',
        title: 'নায়েবে আমীর',
        archetype: 'allrounder',
        stats: { health: 8, power: 7, speed: 5, technique: 7, range: 6 },
        bodyTint: 0x6b8e23, accentTint: 0xfaf0e6,
        special: { name: 'munajat', label: 'মুনাজাত শক্তি', type: 'buff' },
        super: { name: 'ahlul kura', label: 'আহলুল কুরা' },
        taunt: 'আল্লাহর সাহায্য আমার সাথে।',
        winQuote: 'বিজয় আল্লাহর।',
        loseQuote: 'ধৈর্য আল্লাহর।'
    },
    JAMAAT_07: {
        id: 'JAMAAT_07', party: 'JAMAAT',
        name: 'হামিদুর আজাদ', nameEn: 'Hamidur',
        title: 'এমপি যোদ্ধা',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 6, range: 5 },
        bodyTint: 0x228b22, accentTint: 0xffd700,
        special: { name: 'parliament rush', label: 'সংসদ রাশ', type: 'rush' },
        super: { name: 'cox rage', label: 'কক্স রেজ' },
        taunt: 'কক্সবাজার থেকে এসেছি।',
        winQuote: 'সংসদে দেখা হবে।',
        loseQuote: 'নির্বাচনেই দেখা হবে।'
    },
    JAMAAT_08: {
        id: 'JAMAAT_08', party: 'JAMAAT',
        name: 'রফিকুল ইসলাম', nameEn: 'Maulana R',
        title: 'মাওলানা যোদ্ধা',
        archetype: 'tank',
        stats: { health: 9, power: 7, speed: 4, technique: 8, range: 6 },
        bodyTint: 0x004d40, accentTint: 0xffffff,
        special: { name: 'wajaz', label: 'ওয়াজের ঢেউ', type: 'projectile' },
        super: { name: 'tabligh march', label: 'তবলিগ মার্চ' },
        taunt: 'হেদায়েত হবে।',
        winQuote: 'হেদায়েত পেয়েছ।',
        loseQuote: 'দোয়া করি, হেদায়েত পাও।'
    },
    JAMAAT_09: {
        id: 'JAMAAT_09', party: 'JAMAAT',
        name: 'আকন্দ ভাই', nameEn: 'Akand',
        title: 'অর্গানাইজার',
        archetype: 'allrounder',
        stats: { health: 8, power: 7, speed: 6, technique: 7, range: 6 },
        bodyTint: 0x4f7942, accentTint: 0xffd700,
        special: { name: 'organizer', label: 'সংগঠক স্ট্রাইক', type: 'rush' },
        super: { name: 'jonosobha', label: 'জনসভা ঢেউ' },
        taunt: 'সংগঠনই শক্তি।',
        winQuote: 'সংগঠন জয়ী।',
        loseQuote: 'সংগঠন থামবে না।'
    },
    JAMAAT_10: {
        id: 'JAMAAT_10', party: 'JAMAAT',
        name: 'জুবায়ের', nameEn: 'Jubayer',
        title: 'তরুণ যোদ্ধা',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 6 },
        bodyTint: 0x66cdaa, accentTint: 0x000000,
        special: { name: 'shibir blitz', label: 'শিবির ব্লিৎস', type: 'rush' },
        super: { name: 'gen z dawah', label: 'জেন-জেড দাওয়াহ' },
        taunt: 'নতুন প্রজন্মের আদর্শ।',
        winQuote: 'যুব শক্তি জয়ী।',
        loseQuote: 'আবার আসবো।'
    },

    // ============================================================
    // এনসিপি — NCP
    // ============================================================
    NCP_01: {
        id: 'NCP_01', party: 'NCP',
        name: 'নাহিদ ভাই', nameEn: 'Nahid I',
        title: 'জুলাই-এর সংগঠক',
        archetype: 'allrounder',
        stats: { health: 8, power: 8, speed: 7, technique: 8, range: 7 },
        bodyTint: 0xff6b35, accentTint: 0xffffff,
        special: { name: 'july spirit', label: 'জুলাই-এর চেতনা', type: 'rush' },
        super: { name: 'odhinayok', label: 'অধিনায়ক প্রোটেস্ট' },
        taunt: 'এই দেশ আমাদের।',
        winQuote: 'জুলাই-এর জয়।',
        loseQuote: 'বিপ্লব থামবে না।'
    },
    NCP_02: {
        id: 'NCP_02', party: 'NCP',
        name: 'আক্তার', nameEn: 'Akhter H',
        title: 'মেম্বার সেক্রেটারি',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 7, technique: 9, range: 8 },
        bodyTint: 0x004e89, accentTint: 0xffffff,
        special: { name: 'ducsu strike', label: 'ডাকসু স্ট্রাইক', type: 'projectile' },
        super: { name: 'gono mancha', label: 'গণমঞ্চ' },
        taunt: 'সংগঠন আমার শ্বাস।',
        winQuote: 'সংগঠনই জিতেছে।',
        loseQuote: 'কাল আবার মিটিং।'
    },
    NCP_03: {
        id: 'NCP_03', party: 'NCP',
        name: 'সারজিস', nameEn: 'Sarjis A',
        title: 'উত্তরের যুবরাজ',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 9, technique: 7, range: 5 },
        bodyTint: 0xff4500, accentTint: 0x000000,
        special: { name: 'panchagarh rush', label: 'পঞ্চগড় রাশ', type: 'rush' },
        super: { name: 'gen z combo', label: 'জেন-জেড কম্বো' },
        taunt: 'উত্তর জ্বলছে।',
        winQuote: 'উত্তর জিতেছে।',
        loseQuote: 'উত্তর থামবে না।'
    },
    NCP_04: {
        id: 'NCP_04', party: 'NCP',
        name: 'হাসনাত', nameEn: 'Hasnat A',
        title: 'দক্ষিণের নেতা',
        archetype: 'speedster',
        stats: { health: 7, power: 8, speed: 9, technique: 7, range: 5 },
        bodyTint: 0xdc143c, accentTint: 0xffd700,
        special: { name: 'cumilla blitz', label: 'কুমিল্লা ব্লিৎস', type: 'rush' },
        super: { name: 'march for justice', label: 'মার্চ ফর জাস্টিস' },
        taunt: 'দক্ষিণ জাগে।',
        winQuote: 'বিচার আদায় হলো।',
        loseQuote: 'বিচার চাই।'
    },
    NCP_05: {
        id: 'NCP_05', party: 'NCP',
        name: 'পাটোয়ারী', nameEn: 'Patwary',
        title: 'কৌশলী সংগঠক',
        archetype: 'allrounder',
        stats: { health: 7, power: 7, speed: 7, technique: 8, range: 7 },
        bodyTint: 0x008080, accentTint: 0xffd700,
        special: { name: 'naseer shot', label: 'নাসির শট', type: 'projectile' },
        super: { name: 'dhaka 8 rage', label: 'ঢাকা-৮ রেজ' },
        taunt: 'ঢাকা ৮ আমার।',
        winQuote: 'ঢাকা জিতলো।',
        loseQuote: 'ঢাকা চিরঞ্জীব।'
    },
    NCP_06: {
        id: 'NCP_06', party: 'NCP',
        name: 'আসিফ মাহমুদ', nameEn: 'Asif M',
        title: 'বিপ্লবী মন্ত্রী',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 7, range: 6 },
        bodyTint: 0xff8c00, accentTint: 0x000000,
        special: { name: 'minister fist', label: 'মন্ত্রী মুঠি', type: 'rush' },
        super: { name: 'youth quake', label: 'যুব ভূমিকম্প' },
        taunt: 'মন্ত্রীত্ব ছেড়ে এসেছি।',
        winQuote: 'যুব শক্তি জয়ী।',
        loseQuote: 'যুব শক্তি থামবে না।'
    },
    NCP_07: {
        id: 'NCP_07', party: 'NCP',
        name: 'হান্নান মাসুদ', nameEn: 'Hannan M',
        title: 'নোয়াখালীর কণ্ঠ',
        archetype: 'tank',
        stats: { health: 9, power: 8, speed: 5, technique: 6, range: 5 },
        bodyTint: 0x8b008b, accentTint: 0xffd700,
        special: { name: 'noakhali wall', label: 'নোয়াখালী দেয়াল', type: 'counter' },
        super: { name: 'coastal storm', label: 'উপকূলীয় ঝড়' },
        taunt: 'নোয়াখাইল্লা পোলা।',
        winQuote: 'নোয়াখালী জিতেছে।',
        loseQuote: 'নোয়াখালী থামবে না।'
    },
    NCP_08: {
        id: 'NCP_08', party: 'NCP',
        name: 'তাসনিম জারা', nameEn: 'Tasnim J',
        title: 'ডাক্তার বিপ্লবী',
        archetype: 'zoner',
        stats: { health: 6, power: 6, speed: 7, technique: 9, range: 8 },
        bodyTint: 0xff69b4, accentTint: 0xffffff,
        special: { name: 'health strike', label: 'স্বাস্থ্য স্ট্রাইক', type: 'projectile' },
        super: { name: 'data revolt', label: 'ডেটা রিভল্ট' },
        taunt: 'প্রমাণসহ কথা বলি।',
        winQuote: 'বিজ্ঞান জিতলো।',
        loseQuote: 'গবেষণা চলবে।'
    },
    NCP_09: {
        id: 'NCP_09', party: 'NCP',
        name: 'সামান্তা', nameEn: 'Samanta',
        title: 'নারী সংগঠক',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 6 },
        bodyTint: 0xda70d6, accentTint: 0xffd700,
        special: { name: 'queen rush', label: 'রাণী রাশ', type: 'rush' },
        super: { name: 'feminine tide', label: 'নারী ঢেউ' },
        taunt: 'নারী জাগরণ।',
        winQuote: 'নারী জিতেছে।',
        loseQuote: 'নারী থামবে না।'
    },
    NCP_10: {
        id: 'NCP_10', party: 'NCP',
        name: 'আদীব', nameEn: 'Adib',
        title: 'মাঠের যোদ্ধা',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 6, range: 5 },
        bodyTint: 0xb22222, accentTint: 0xffffff,
        special: { name: 'maath rush', label: 'মাঠ রাশ', type: 'rush' },
        super: { name: 'ground fire', label: 'মাঠের আগুন' },
        taunt: 'মাঠ আমার আবাস।',
        winQuote: 'মাঠ জিতেছে।',
        loseQuote: 'মাঠ থামবে না।'
    },

    // ============================================================
    // গণ অধিকার — GOP
    // ============================================================
    GOP_01: {
        id: 'GOP_01', party: 'GOP',
        name: 'ভিপি নুর', nameEn: 'VP Nur',
        title: 'ছাত্র সংগ্রামের মুখ',
        archetype: 'allrounder',
        stats: { health: 8, power: 8, speed: 8, technique: 8, range: 6 },
        bodyTint: 0x4b0082, accentTint: 0xffd700,
        special: { name: 'vp speech', label: 'ভিপি বক্তৃতা', type: 'projectile' },
        super: { name: 'ducsu legacy', label: 'ডাকসু লেগেসি' },
        taunt: 'রাস্তা আমার ক্যাম্পাস।',
        winQuote: 'ছাত্রদের জয়।',
        loseQuote: 'ছাত্ররা থামবে না।'
    },
    GOP_02: {
        id: 'GOP_02', party: 'GOP',
        name: 'রাশেদ খাঁ', nameEn: 'Rashed K',
        title: 'মহাসচিব যোদ্ধা',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 7, range: 5 },
        bodyTint: 0x800080, accentTint: 0xff4500,
        special: { name: 'rashed rush', label: 'রাশেদ রাশ', type: 'rush' },
        super: { name: 'gen sec storm', label: 'মহাসচিব ঝড়' },
        taunt: 'ছাত্র অধিকার আদায় করেই ছাড়বো।',
        winQuote: 'অধিকার জিতেছে।',
        loseQuote: 'অধিকার থামবে না।'
    },
    GOP_03: {
        id: 'GOP_03', party: 'GOP',
        name: 'ফারুক হাসান', nameEn: 'Faruk H',
        title: 'রাজপথের সাহসী',
        archetype: 'tank',
        stats: { health: 9, power: 7, speed: 5, technique: 7, range: 5 },
        bodyTint: 0x6a5acd, accentTint: 0xffd700,
        special: { name: 'rajpoth wall', label: 'রাজপথ দেয়াল', type: 'counter' },
        super: { name: 'protirodh', label: 'প্রতিরোধ' },
        taunt: 'রাজপথ আমার।',
        winQuote: 'রাজপথ জিতেছে।',
        loseQuote: 'রাজপথ থামবে না।'
    },
    GOP_04: {
        id: 'GOP_04', party: 'GOP',
        name: 'নাজমুল', nameEn: 'Nazmul',
        title: 'সংগঠক ছাত্র',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 5 },
        bodyTint: 0x9370db, accentTint: 0xffffff,
        special: { name: 'campus blitz', label: 'ক্যাম্পাস ব্লিৎস', type: 'rush' },
        super: { name: 'dhaka uni roar', label: 'ঢাবি গর্জন' },
        taunt: 'ক্যাম্পাস আমার শ্বাস।',
        winQuote: 'ক্যাম্পাস জিতেছে।',
        loseQuote: 'ক্যাম্পাস থামবে না।'
    },
    GOP_05: {
        id: 'GOP_05', party: 'GOP',
        name: 'মেহেদী', nameEn: 'Mehedi',
        title: 'মাঠের আয়োজক',
        archetype: 'allrounder',
        stats: { health: 7, power: 7, speed: 7, technique: 7, range: 6 },
        bodyTint: 0x4b0082, accentTint: 0x90ee90,
        special: { name: 'organizer wave', label: 'সংগঠক ঢেউ', type: 'projectile' },
        super: { name: 'student rights', label: 'ছাত্র অধিকার' },
        taunt: 'ছাত্রদের পাশে আছি।',
        winQuote: 'ছাত্রদের জয়।',
        loseQuote: 'ছাত্রদের লড়াই চলবে।'
    },
    GOP_06: {
        id: 'GOP_06', party: 'GOP',
        name: 'তারেক রেজা', nameEn: 'Tarek R',
        title: 'বুদ্ধিজীবী যোদ্ধা',
        archetype: 'zoner',
        stats: { health: 6, power: 6, speed: 6, technique: 9, range: 8 },
        bodyTint: 0x6495ed, accentTint: 0xffd700,
        special: { name: 'logic strike', label: 'যুক্তি স্ট্রাইক', type: 'projectile' },
        super: { name: 'truth bomb', label: 'সত্য বোমা' },
        taunt: 'যুক্তি দিয়ে হারাবো।',
        winQuote: 'যুক্তি জিতলো।',
        loseQuote: 'যুক্তি চলবে।'
    },
    GOP_07: {
        id: 'GOP_07', party: 'GOP',
        name: 'মাসুদ', nameEn: 'Masud',
        title: 'রাজনৈতিক বিশ্লেষক',
        archetype: 'zoner',
        stats: { health: 7, power: 6, speed: 6, technique: 8, range: 8 },
        bodyTint: 0x483d8b, accentTint: 0xffffff,
        special: { name: 'analyst beam', label: 'বিশ্লেষক বিম', type: 'projectile' },
        super: { name: 'media storm', label: 'মিডিয়া ঝড়' },
        taunt: 'বিশ্লেষণ বলছে...',
        winQuote: 'বিশ্লেষণ সঠিক।',
        loseQuote: 'বিশ্লেষণ অপ্রাসঙ্গিক ছিল না।'
    },
    GOP_08: {
        id: 'GOP_08', party: 'GOP',
        name: 'আনিকা', nameEn: 'Anika',
        title: 'নারী সংগঠক',
        archetype: 'speedster',
        stats: { health: 6, power: 7, speed: 9, technique: 7, range: 5 },
        bodyTint: 0xff1493, accentTint: 0xffd700,
        special: { name: 'rajpoth dance', label: 'রাজপথ নৃত্য', type: 'rush' },
        super: { name: 'shomota tide', label: 'সমতা ঢেউ' },
        taunt: 'নারী অধিকার!',
        winQuote: 'সমতা জিতলো।',
        loseQuote: 'সমতা থামবে না।'
    },
    GOP_09: {
        id: 'GOP_09', party: 'GOP',
        name: 'সাকিব', nameEn: 'Sakib',
        title: 'যুব আয়োজক',
        archetype: 'rushdown',
        stats: { health: 7, power: 8, speed: 8, technique: 6, range: 5 },
        bodyTint: 0xc71585, accentTint: 0xffffff,
        special: { name: 'youth strike', label: 'যুব স্ট্রাইক', type: 'rush' },
        super: { name: 'campus revolt', label: 'ক্যাম্পাস বিদ্রোহ' },
        taunt: 'যুব শক্তি অপরাজেয়।',
        winQuote: 'যুব জিতেছে।',
        loseQuote: 'যুব ফিরে আসবে।'
    },
    GOP_10: {
        id: 'GOP_10', party: 'GOP',
        name: 'রিফাত', nameEn: 'Rifat',
        title: 'মাঠকর্মী',
        archetype: 'grappler',
        stats: { health: 8, power: 9, speed: 5, technique: 6, range: 4 },
        bodyTint: 0x8a2be2, accentTint: 0xffd700,
        special: { name: 'rifat slam', label: 'রিফাত স্ল্যাম', type: 'grab' },
        super: { name: 'street takedown', label: 'রাস্তার টেকডাউন' },
        taunt: 'রাস্তায় আমিই বস।',
        winQuote: 'রাস্তা জিতেছে।',
        loseQuote: 'রাস্তা চিরঞ্জীব।'
    }
};

export const CHARACTER_LIST = Object.values(CHARACTERS);

export function getCharactersByParty(partyId) {
    return CHARACTER_LIST.filter(c => c.party === partyId);
}

export function getCharacter(id) {
    return CHARACTERS[id];
}
