import malSeedRaw from './malSeed.json';

export type WorldKey = 'shonen' | 'seinen' | 'odyssey';

export interface MalRawEntry {
  malId: number;
  title: string;
  url: string;
  poster: string;
  score: string;
  year: number;
  character: string;
  characterImage: string;
  genres: string[];
  studio: string;
}

export interface RingCharacterCard {
  id: string;
  malId: number;
  malUrl: string;
  score: string;
  slotIndex: number;
  character: string;
  role: string;
  anime: string;
  japaneseTitle: string;
  year: number;
  studio: string;
  slogan: string;
  japaneseSlogan: string;
  context: string;
  image: string;
  sceneBg: string;
  auraColor: string;
  ratio: number;
  world: WorldKey;
}

export interface WorldMeta {
  key: WorldKey;
  label: string;
  worldColor: string;
  onColor: string;
}

export const SCENE_PLATE = '/src/assets/images/hero_anime_panorama_1795764385108.jpg';

export const WORLD_META: Record<WorldKey, WorldMeta> = {
  shonen: {
    key: 'shonen',
    label: 'SHONEN',
    worldColor: '#3AA8D0',
    onColor: '#04121A',
  },
  seinen: {
    key: 'seinen',
    label: 'SEINEN',
    worldColor: '#EEF4F6',
    onColor: '#0A0E11',
  },
  odyssey: {
    key: 'odyssey',
    label: 'ODYSSEY',
    worldColor: '#9ED8E4',
    onColor: '#0E2A3B',
  },
};

interface SloganDetail {
  anime?: string;
  character?: string;
  japaneseTitle?: string;
  role: string;
  slogan: string;
  japaneseSlogan?: string;
  context: string;
  auraColor?: string;
}

const CHARACTER_NAME_FIXES: Record<string, string> = {
  'Luffy Monkey D.': 'Monkey D. Luffy',
  'Lelouch Lamperouge': 'Lelouch vi Britannia',
  'Rintarou Okabe': 'Rintaro Okabe',
  'Satoru Gojou': 'Satoru Gojo',
  'Tanjirou Kamado': 'Tanjiro Kamado',
  'Yuuji Itadori': 'Yuji Itadori',
  'Shouyou Hinata': 'Shoyo Hinata',
  'Senkuu Ishigami': 'Senku Ishigami',
  'Jin-woo Sung': 'Sung Jinwoo',
  'Shouko Nishimiya': 'Shoko Nishimiya',
  'Kyou Souma': 'Kyo Soma',
  'Hitori Gotou': 'Hitori Gotoh',
  'Kyoujurou Rengoku': 'Kyojuro Rengoku',
  'Nana Oosaki': 'Nana Osaki',
  'Mafuyu Satou': 'Mafuyu Sato',
  'Shiki Ryougi': 'Shiki Ryougi',
  'Xiaoshi Cheng': 'Cheng Xiaoshi',
  'Wuxian Wei': 'Wei Wuxian',
  'Cheng Hua': 'Hua Cheng',
  'Xin Li': 'Shin',
};

const FAMOUS_SLOGANS_BY_MAL_ID: Record<number, SloganDetail> = {
  52991: {
    anime: "Frieren: Beyond Journey's End",
    japaneseTitle: '葬送のフリーレン',
    role: 'Mage of the Hero Party',
    slogan: 'Knowing people takes effort, after all.',
    japaneseSlogan: '人間を知ろうとするには努力がいるものね',
    context: 'An immortal elf beginning a century-spanning journey north to understand mortals.',
    auraColor: 'rgba(20, 184, 166, 0.34)',
  },
  5114: {
    anime: 'Fullmetal Alchemist: Brotherhood',
    japaneseTitle: '鋼の錬金術師',
    role: 'Fullmetal Alchemist',
    slogan: 'A lesson without pain is meaningless.',
    japaneseSlogan: '痛みを伴わない教訓には意義がない',
    context: 'Edward’s closing reflection on Equivalent Exchange and what humanity earns.',
    auraColor: 'rgba(185, 28, 28, 0.34)',
  },
  9253: {
    anime: 'Steins;Gate',
    japaneseTitle: 'シュタインズ・ゲート',
    role: 'Lab Member 001',
    slogan: 'El Psy Kongroo.',
    japaneseSlogan: 'エル・プサイ・コングルゥ',
    context: 'Okabe’s secret sign-off—starting as delusion, ending as salvation.',
    auraColor: 'rgba(99, 102, 241, 0.34)',
  },
  38524: {
    anime: 'Attack on Titan',
    japaneseTitle: '進撃の巨人',
    role: 'Scout Regiment Captain',
    slogan: 'Give up on your dreams and die.',
    japaneseSlogan: '夢を諦めて死んでくれ',
    context: 'Levi’s devastating absolution to Commander Erwin before the charge at Shiganshina.',
    auraColor: 'rgba(22, 101, 52, 0.36)',
  },
  57555: {
    anime: 'Chainsaw Man',
    japaneseTitle: 'チェンソーマン',
    role: 'Chainsaw Devil Hybrid',
    slogan: 'Even a tiny dream is worth fighting to live for.',
    japaneseSlogan: '俺の夢は邪魔させねえ',
    context: 'Pochita’s heart beating inside Denji against devil hunters and fiends.',
    auraColor: 'rgba(220, 38, 38, 0.36)',
  },
  39486: {
    anime: 'Gintama',
    japaneseTitle: '銀魂',
    role: 'Yorozuya Odd Jobs',
    slogan: 'As long as my soul stays straight, even a wooden sword cuts iron.',
    japaneseSlogan: '銀色の魂があれば十分だ',
    context: 'Protecting Kabuki District one final showdown at a time.',
    auraColor: 'rgba(148, 163, 184, 0.32)',
  },
  61316: {
    anime: 'Re:ZERO -Starting Life in Another World-',
    japaneseTitle: 'Re:ゼロから始める異世界生活',
    role: 'Bearer of Return by Death',
    slogan: 'No matter how many times I fall, I will save everyone from Zero!',
    japaneseSlogan: 'ゼロから始めよう！',
    context: 'Refusing despair across countless timelines to protect those he loves.',
    auraColor: 'rgba(124, 58, 237, 0.34)',
  },
  11061: {
    anime: 'Hunter x Hunter',
    japaneseTitle: 'HUNTER×HUNTER',
    role: 'Zoldyck Heir & Best Friend',
    slogan: 'Gon, you are light.',
    japaneseSlogan: 'ゴン、お前は光だ',
    context: 'Killua’s quiet confession of what friendship gave his shadowed life.',
    auraColor: 'rgba(37, 99, 235, 0.34)',
  },
  820: {
    anime: 'Legend of the Galactic Heroes',
    japaneseTitle: '銀河英雄伝説',
    role: 'Admiral of the Free Planets Fleet',
    slogan: 'There are few wars between good and evil—most are between one good and another.',
    japaneseSlogan: '信念の衝突が歴史を動かす',
    context: 'Miracle Yang steering democracy across the galaxy’s longest war.',
    auraColor: 'rgba(30, 64, 175, 0.34)',
  },
  61469: {
    anime: "JoJo's Bizarre Adventure: Steel Ball Run",
    japaneseTitle: 'スティール・ボール・ラン',
    role: 'Spin Master & Rider',
    slogan: 'Lesson Five: The shortest route was a detour all along.',
    japaneseSlogan: '一番の近道は遠回りだった',
    context: 'Galloping across North America chasing the Golden Rectangle.',
    auraColor: 'rgba(139, 92, 246, 0.34)',
  },
  41467: {
    anime: 'Bleach: Thousand-Year Blood War',
    japaneseTitle: 'BLEACH 千年血戦篇',
    role: 'Substitute Soul Reaper',
    slogan: 'If fate is a millstone, swing the sword.',
    japaneseSlogan: '運命を砕く力を',
    context: 'Ichigo confronting the Wandenreich as Soul Society burns.',
    auraColor: 'rgba(234, 88, 12, 0.36)',
  },
  43608: {
    anime: 'Kaguya-sama: Love Is War',
    japaneseTitle: 'かぐや様は告らせたい',
    role: 'Student Council Vice President',
    slogan: 'Love is war—the first one to confess loses!',
    japaneseSlogan: 'お可愛いこと…',
    context: 'A thousand-step battle of pride inside Shuchiin Academy.',
    auraColor: 'rgba(190, 18, 60, 0.34)',
  },
  4181: {
    anime: 'Clannad: After Story',
    japaneseTitle: 'CLANNAD 〜AFTER STORY〜',
    role: 'Hikarizaka Father',
    slogan: 'The only places I can cry are in the bathroom, or in Daddy’s arms.',
    japaneseSlogan: '泣いていいのは、トイレかパパの胸の中だけだ',
    context: 'Snowfall over sunflower fields as memory heals generations.',
    auraColor: 'rgba(245, 158, 11, 0.3)',
  },
  28851: {
    anime: 'A Silent Voice',
    japaneseTitle: '聲の形',
    role: 'Voice Beyond Silence',
    slogan: 'Even when words tremble, understanding begins with listening.',
    japaneseSlogan: '生きるのを手伝ってほしい',
    context: 'Looking up at the festival fireworks as years of guilt finally thaw.',
    auraColor: 'rgba(59, 130, 246, 0.3)',
  },
  2904: {
    anime: 'Code Geass: Lelouch of the Rebellion',
    japaneseTitle: 'コードギアス 反逆のルルーシュ',
    role: 'Zero · Knight of Rebellion',
    slogan: 'The only ones who should kill are those prepared to be killed.',
    japaneseSlogan: '撃っていいのは、撃たれる覚悟のある奴だけだ',
    context: 'Lelouch reshaping the world behind the mask of Zero.',
    auraColor: 'rgba(109, 40, 217, 0.36)',
  },
  42938: {
    anime: 'Fruits Basket: The Final',
    japaneseTitle: 'フルーツバスケット',
    role: 'Vessel of the Cat',
    slogan: 'When a curse finally breaks, tomorrow opens for everyone.',
    japaneseSlogan: '呪いが解けて、明日が始まる',
    context: 'Breaking centuries of Soma family bonds beneath springtime light.',
    auraColor: 'rgba(234, 88, 12, 0.32)',
  },
  58514: {
    anime: 'The Apothecary Diaries',
    japaneseTitle: '薬屋のひとりごと',
    role: 'Imperial Apothecary',
    slogan: 'Poison or cure—only curiosity reveals the hidden truth.',
    japaneseSlogan: 'これ、毒です',
    context: 'Unraveling court mysteries inside the Rear Palace one herb at a time.',
    auraColor: 'rgba(16, 185, 129, 0.34)',
  },
  19: {
    anime: 'Monster',
    japaneseTitle: 'MONSTER',
    role: 'The Nameless Monster',
    slogan: 'The only thing humans are equal in is death.',
    japaneseSlogan: 'すべての命は平等だ',
    context: 'A chilling phantom drifting across post-Cold War Germany.',
    auraColor: 'rgba(100, 116, 139, 0.34)',
  },
  35180: {
    anime: 'March Comes In Like a Lion',
    japaneseTitle: '3月のライオン',
    role: 'Pro Shogi Player',
    slogan: 'If you keep moving one square forward, spring eventually finds you.',
    japaneseSlogan: '一歩ずつ進めば、春は来る',
    context: 'Crossing the Sumida River from solitude toward warmth.',
    auraColor: 'rgba(56, 189, 248, 0.3)',
  },
  61967: {
    anime: 'Black Clover',
    japaneseTitle: 'ブラッククローバー',
    role: 'Black Bulls Anti-Magic Knight',
    slogan: 'Not giving up is my magic!',
    japaneseSlogan: '諦めないのが俺の魔法だ！',
    context: 'Swinging an anti-magic grimoire in a kingdom ruled by mana.',
    auraColor: 'rgba(185, 28, 28, 0.34)',
  },
  35247: {
    anime: 'Monogatari Series',
    japaneseTitle: '終物語',
    role: 'Crab-Weighted Confidante',
    slogan: 'Only you can save yourself—and I’ll still stand beside you.',
    japaneseSlogan: '人は一人でしか救えない',
    context: 'Unraveling oddities under starry skies and sharp banter.',
    auraColor: 'rgba(168, 85, 247, 0.34)',
  },
  40682: {
    anime: 'Kingdom',
    japaneseTitle: 'キングダム',
    role: 'Hi Shin Unit General',
    slogan: 'Become the greatest general under the heavens!',
    japaneseSlogan: '天下の大将軍になる！',
    context: 'Charging through the Warring States to unify China.',
    auraColor: 'rgba(217, 119, 6, 0.34)',
  },
  2921: {
    anime: "Ashita no Joe 2",
    japaneseTitle: 'あしたのジョー',
    role: 'Bantamweight Boxer',
    slogan: 'Burned to pure white ash—nothing left behind.',
    japaneseSlogan: '燃えたよ…真っ白に…燃えつきた…',
    context: 'Giving every heartbeat under the ring lights for tomorrow.',
    auraColor: 'rgba(220, 38, 38, 0.34)',
  },
  49387: {
    anime: 'Vinland Saga',
    japaneseTitle: 'ヴィンランド・サガ',
    role: 'Former Warrior · Explorer',
    slogan: 'I have no enemies.',
    japaneseSlogan: '俺に敵などいない',
    context: 'His father Thors’ gentle creed finally realized after years of war.',
    auraColor: 'rgba(14, 116, 144, 0.34)',
  },
  32281: {
    anime: 'Your Name.',
    japaneseTitle: '君の名は。',
    role: 'Bound Across Twilight',
    slogan: 'I’m always searching for someone I haven’t met yet.',
    japaneseSlogan: '君の名前は…',
    context: 'Calling out across Kataware-doki above the crater rim of Itomori.',
    auraColor: 'rgba(56, 189, 248, 0.34)',
  },
  37987: {
    anime: 'Violet Evergarden',
    japaneseTitle: 'ヴァイオレット・エヴァーガーデン',
    role: 'Auto Memory Doll',
    slogan: 'I want to know what "I love you" means.',
    japaneseSlogan: '「愛してる」を知りたいのです',
    context: 'Typing unspoken letters across quiet valleys on a bronze typewriter.',
    auraColor: 'rgba(14, 165, 233, 0.32)',
  },
  263: {
    anime: 'Hajime no Ippo',
    japaneseTitle: 'はじめの一歩',
    role: 'Kamogawa Featherweight',
    slogan: 'What does it mean to be strong?',
    japaneseSlogan: '強いって、一体なんですか？',
    context: 'Unleashing the Dempsey Roll under the weight of every bruised round.',
    auraColor: 'rgba(217, 119, 6, 0.34)',
  },
  37510: {
    anime: 'Mob Psycho 100',
    japaneseTitle: 'モブサイコ100',
    role: 'Spirits & Such Mastermind',
    slogan: 'Psychic power doesn’t make you special—kindness does.',
    japaneseSlogan: '超能力があってもなくても同じ人間だ',
    context: 'Reigen’s guidance turning overwhelming power into quiet humanity.',
    auraColor: 'rgba(59, 130, 246, 0.32)',
  },
  32935: {
    anime: 'Haikyuu!!',
    japaneseTitle: 'ハイキュー!!',
    role: 'Karasuno #10 Decoy',
    slogan: 'The ball has not hit the floor yet!',
    japaneseSlogan: 'まだ落ちてない！',
    context: 'The heartbeat of every rally when legs are spent and match point looms.',
    auraColor: 'rgba(234, 88, 12, 0.36)',
  },
  199: {
    anime: 'Spirited Away',
    japaneseTitle: '千と千尋の神隠し',
    role: 'Spirit of the Kohaku River',
    slogan: "Once you've met someone, you never really forget them.",
    japaneseSlogan: '一度あったことは忘れないものさ',
    context: 'Remembering a true name across the bathhouse clouds.',
    auraColor: 'rgba(15, 118, 110, 0.32)',
  },
  1: {
    anime: 'Cowboy Bebop',
    japaneseTitle: 'カウボーイビバップ',
    role: 'Bounty Hunter · Swordfish II',
    slogan: 'Whatever happens, happens.',
    japaneseSlogan: 'なるようになるさ',
    context: 'Spike’s cool fatalism drifting through the solar system aboard the Bebop.',
    auraColor: 'rgba(58, 168, 208, 0.34)',
  },
  48569: {
    anime: '86 EIGHTY-SIX',
    japaneseTitle: '86―エイティシックス―',
    role: 'Handler One',
    slogan: 'We won’t forget you—so keep living until the end.',
    japaneseSlogan: '忘れないで、あなたたちのことを',
    context: 'Leading the Spearhead Squadron across battlefields without borders.',
    auraColor: 'rgba(59, 130, 246, 0.32)',
  },
  47917: {
    anime: 'Bocchi the Rock!',
    japaneseTitle: 'ぼっち・ざ・ろっく！',
    role: 'Guitar Hero · Kessoku Band',
    slogan: 'Even in a trembling whisper, let this guitar ring out!',
    japaneseSlogan: '結束バンド、行きます！',
    context: 'Breaking through stage fright beneath Shimokitazawa’s STARRY lights.',
    auraColor: 'rgba(236, 72, 153, 0.32)',
  },
  24701: {
    anime: 'Mushishi',
    japaneseTitle: '蟲師',
    role: 'Wandering Mushi Master',
    slogan: 'Hold out your hand—every quiet wonder shares the same breath.',
    japaneseSlogan: '命の理を見つめる',
    context: 'Walking misty cedar forests to mend invisible lifeforms.',
    auraColor: 'rgba(16, 185, 129, 0.3)',
  },
  21: {
    anime: 'One Piece',
    japaneseTitle: 'ワンピース',
    role: 'Straw Hat Captain',
    slogan: "I'm going to become the King of the Pirates!",
    japaneseSlogan: '海賊王に俺はなる！',
    context: 'Luffy’s unwavering declaration echoed from East Blue across the Grand Line.',
    auraColor: 'rgba(220, 56, 48, 0.36)',
  },
  60098: {
    anime: 'My Hero Academia',
    japaneseTitle: '僕のヒーローアカデミア',
    role: 'Ninth User of One For All',
    slogan: 'Meddling when you don’t need to is the essence of being a hero!',
    japaneseSlogan: '君が救けを求める顔をしてた！',
    context: 'Reaching out a hand even when every limit is broken.',
    auraColor: 'rgba(16, 185, 129, 0.34)',
  },
  45649: {
    anime: 'The First Slam Dunk',
    japaneseTitle: 'SLAM DUNK',
    role: 'Shohoku #10 Rebound King',
    slogan: 'If you give up now, the game is already over.',
    japaneseSlogan: '諦めたらそこで試合終了ですよ',
    context: 'Coach Anzai’s eternal words echoing off the hardwood floor.',
    auraColor: 'rgba(220, 38, 38, 0.34)',
  },
  44: {
    anime: 'Rurouni Kenshin',
    japaneseTitle: 'るろうに剣心',
    role: 'The Wandering Swordsman',
    slogan: 'A sword that protects life rather than taking it.',
    japaneseSlogan: '不殺の誓い、おろ？',
    context: 'Swearing the reverse-blade oath beneath Meiji cherry blossoms.',
    auraColor: 'rgba(185, 28, 28, 0.32)',
  },
  44074: {
    anime: 'Link Click',
    japaneseTitle: '時光代理人',
    role: 'Time Photo Studio',
    slogan: 'Change the past never—understand the moment forever.',
    japaneseSlogan: '過去は問わず、未来を恐れず',
    context: 'Stepping inside photographs for twelve hours to heal hidden regrets.',
    auraColor: 'rgba(56, 189, 248, 0.32)',
  },
  245: {
    anime: 'Great Teacher Onizuka',
    japaneseTitle: 'GTO',
    role: 'Former Biker · Homeroom Teacher',
    slogan: 'If you’ve got time to quit on yourself, spend it breaking your own limits!',
    japaneseSlogan: 'グレートだぜ！',
    context: 'Crashing through walls—literally and figuratively—for Class 3-4.',
    auraColor: 'rgba(234, 88, 12, 0.32)',
  },
  51009: {
    anime: 'Jujutsu Kaisen',
    japaneseTitle: '呪術廻戦',
    role: 'Six Eyes · Limitless',
    slogan: 'Throughout Heaven and Earth, I alone am the honored one.',
    japaneseSlogan: '天上天下唯我独尊',
    context: 'Gojo’s transcendent awakening at the peak of reverse cursed technique.',
    auraColor: 'rgba(37, 99, 235, 0.36)',
  },
  47778: {
    anime: 'Demon Slayer: Kimetsu no Yaiba',
    japaneseTitle: '鬼滅の刃',
    role: 'Sun & Water Swordsman',
    slogan: 'No matter how devastated you feel, keep your heart burning and move forward.',
    japaneseSlogan: '心を燃やせ、頑張れ！',
    context: 'Drawing the Nichirin blade for Nezuko under the Entertainment District lights.',
    auraColor: 'rgba(200, 35, 44, 0.36)',
  },
  431: {
    anime: "Howl's Moving Castle",
    japaneseTitle: 'ハウルの動く城',
    role: 'Wizard of the Moving Castle',
    slogan: 'A heart’s a heavy burden.',
    japaneseSlogan: '心って重いのね',
    context: 'Finally finding something worth protecting above the Waste.',
    auraColor: 'rgba(56, 189, 248, 0.32)',
  },
  164: {
    anime: 'Princess Mononoke',
    japaneseTitle: 'もののけ姫',
    role: 'Wolf-Raised Guardian',
    slogan: 'To see with eyes unclouded by hate.',
    japaneseSlogan: '曇りなき眼で見定める',
    context: 'Defending the ancient cedar forest between spirit gods and iron.',
    auraColor: 'rgba(15, 118, 110, 0.34)',
  },
  60058: {
    anime: 'Oshi no Ko',
    japaneseTitle: '【推しの子】',
    role: 'Child Prodigy Actress',
    slogan: 'Watch only me—I’ll become your brightest star!',
    japaneseSlogan: 'アンタの推しの子になってやる！',
    context: 'Shining under stage lights where passion and ambition collide.',
    auraColor: 'rgba(219, 39, 119, 0.34)',
  },
  59193: {
    anime: 'Mushoku Tensei: Jobless Reincarnation',
    japaneseTitle: '無職転生',
    role: 'Quagmire Mage',
    slogan: 'This second chance at life—I’ll live it with zero regrets.',
    japaneseSlogan: '今度こそ本気で生きる',
    context: 'Crossing continents with Roxy’s staff and hard-won resolve.',
    auraColor: 'rgba(217, 119, 6, 0.32)',
  },
  2001: {
    anime: 'Gurren Lagann',
    japaneseTitle: '天元突破グレンラガン',
    role: 'Founder of Team Dai-Gurren',
    slogan: 'Believe in the me that believes in you!',
    japaneseSlogan: 'お前が信じる俺を信じろ！',
    context: 'Kamina lifting Simon skyward through the ceiling of the buried world.',
    auraColor: 'rgba(200, 35, 44, 0.36)',
  },
  23273: {
    anime: 'Your Lie in April',
    japaneseTitle: '四月は君の嘘',
    role: 'Free-Spirited Violinist',
    slogan: 'Spring will be here soon—the season I met you.',
    japaneseSlogan: 'もうすぐ春が来る。君と出会った春が来る',
    context: 'Playing notes beneath drifting sakura so music never falls silent.',
    auraColor: 'rgba(244, 114, 182, 0.32)',
  },
  42310: {
    anime: 'Cyberpunk: Edgerunners',
    japaneseTitle: 'サイバーパンク エッジランナーズ',
    role: 'Netrunner Dreamer',
    slogan: 'All I ever wanted was to walk on the moon with you.',
    japaneseSlogan: '月まで連れていくよ',
    context: 'Chasing chrome skies above Night City’s neon rain.',
    auraColor: 'rgba(234, 179, 8, 0.34)',
  },
  1535: {
    anime: 'Death Note',
    japaneseTitle: 'DEATH NOTE',
    role: 'World’s Greatest Detective',
    slogan: 'I am Justice! I protect the innocent.',
    japaneseSlogan: '私は正義だ',
    context: 'L’s televised broadcast trap that cornered Kira in Kanto.',
    auraColor: 'rgba(99, 102, 241, 0.32)',
  },
  34599: {
    anime: 'Made in Abyss',
    japaneseTitle: 'メイドインアビス',
    role: 'Relic Automaton',
    slogan: 'Even at the bottom of the Abyss, longing keeps us descending.',
    japaneseSlogan: '憧れは止められない',
    context: 'Stepping off Orth’s cliff edge into sunlit clouds and ancient ruins.',
    auraColor: 'rgba(20, 184, 166, 0.32)',
  },
  46102: {
    anime: 'ODDTAXI',
    japaneseTitle: 'オッドタクシー',
    role: 'Late-Night Taxi Driver',
    slogan: 'Every stray passenger carries half the truth in the backseat.',
    japaneseSlogan: 'お客さん、どこまで？',
    context: 'Threading Tokyo’s quiet midnight streets one fare at a time.',
    auraColor: 'rgba(234, 179, 8, 0.3)',
  },
  33: {
    anime: 'Berserk',
    japaneseTitle: 'ベルセルク',
    role: 'The Black Swordsman',
    slogan: 'Even if we’re parted, keep struggling forward.',
    japaneseSlogan: '抗い続けろ',
    context: 'Walking into darkness with Dragon Slayer slung across one shoulder.',
    auraColor: 'rgba(127, 29, 29, 0.38)',
  },
  7311: {
    anime: 'The Disappearance of Haruhi Suzumiya',
    japaneseTitle: '涼宮ハルヒの消失',
    role: 'SOS Brigade Cynic',
    slogan: 'An ordinary world feels empty once you’ve tasted the extraordinary.',
    japaneseSlogan: '俺はやっぱり、この世界が好きだ',
    context: 'Choosing chaos, December snow, and the SOS Brigade all over again.',
    auraColor: 'rgba(56, 189, 248, 0.3)',
  },
  54898: {
    anime: 'Bungo Stray Dogs',
    japaneseTitle: '文豪ストレイドッグス',
    role: 'Armed Detective Strategist',
    slogan: 'Nothing in this world is worth pursuing if it costs your soul.',
    japaneseSlogan: '人間失格',
    context: 'Nullifying supernatural abilities with a wry grin in Yokohama.',
    auraColor: 'rgba(59, 130, 246, 0.32)',
  },
  38329: {
    anime: 'Rascal Does Not Dream',
    japaneseTitle: '青春ブタ野郎',
    role: 'Wild Bunny Girl',
    slogan: 'Even if the whole world forgets me, don’t let go of today.',
    japaneseSlogan: '私を忘れないで',
    context: 'Walking Enoshima’s coastline between Adolescence Syndrome and memory.',
    auraColor: 'rgba(236, 72, 153, 0.3)',
  },
  52701: {
    anime: 'Delicious in Dungeon',
    japaneseTitle: 'ダンジョン飯',
    role: 'Elven Mage',
    slogan: 'Magic isn’t just power—it’s how you survive together!',
    japaneseSlogan: '迷宮の魔物を食い尽くせ！',
    context: 'Cooking dungeon monsters around a campfire to rescue Falin.',
    auraColor: 'rgba(217, 119, 6, 0.32)',
  },
  37991: {
    anime: "JoJo's Bizarre Adventure: Golden Wind",
    japaneseTitle: '黄金の風',
    role: 'Passione Gang-Star',
    slogan: 'I, Giorno Giovanna, have a dream!',
    japaneseSlogan: 'このジョルノ・ジョバァーナには夢がある！',
    context: 'Reclaiming Naples with Gold Experience Requiem.',
    auraColor: 'rgba(234, 179, 8, 0.34)',
  },
  877: {
    anime: 'Nana',
    japaneseTitle: 'NANA',
    role: 'Vocalist of Black Stones',
    slogan: 'Even when dreams fracture, keep singing at full volume.',
    japaneseSlogan: '夢を諦めない',
    context: 'Two Nanas sharing Apartment 707 above the neon winter of Tokyo.',
    auraColor: 'rgba(190, 18, 60, 0.34)',
  },
  3786: {
    anime: 'Neon Genesis Evangelion',
    japaneseTitle: '新世紀エヴァンゲリオン',
    role: 'Second Child · EVA-02',
    slogan: 'Look at me—I’m piloting this on my own terms!',
    japaneseSlogan: 'あんたバカァ？',
    context: 'Facing the final Impact beneath red horizons.',
    auraColor: 'rgba(220, 38, 38, 0.34)',
  },
  437: {
    anime: 'Perfect Blue',
    japaneseTitle: 'PERFECT BLUE',
    role: 'Pop Idol Turned Actress',
    slogan: 'Which reflection in the glass is the real you?',
    japaneseSlogan: 'あなたは誰？',
    context: 'Blurring spotlight and illusion across Satoshi Kon’s neon thriller.',
    auraColor: 'rgba(124, 58, 237, 0.34)',
  },
  578: {
    anime: 'Grave of the Fireflies',
    japaneseTitle: '火垂るの墓',
    role: 'Kobe Sibling',
    slogan: 'Even the briefest firefly light stays unforgettable in the dark.',
    japaneseSlogan: 'なんで蛍すぐ死んでしまうん？',
    context: 'Holding onto innocence beneath summer skies in 1945.',
    auraColor: 'rgba(245, 158, 11, 0.3)',
  },
  36098: {
    anime: 'I Want to Eat Your Pancreas',
    japaneseTitle: '君の膵臓をたべたい',
    role: 'Living Each Day Fully',
    slogan: 'Every tomorrow is a gift we share—not a certainty.',
    japaneseSlogan: '君の膵臓をたべたい',
    context: 'Turning borrowed days into cherry-blossom memories.',
    auraColor: 'rgba(244, 114, 182, 0.32)',
  },
  7785: {
    anime: 'The Tatami Galaxy',
    japaneseTitle: '四畳半神話大系',
    role: 'Rose-Colored Campus Dreamer',
    slogan: 'Stop waiting for chance—seize the opportunity dangling right in front of you!',
    japaneseSlogan: '好機は常に目の前にぶら下がっている',
    context: 'Spinning through four-and-a-half-tatami timelines across Kyoto.',
    auraColor: 'rgba(16, 185, 129, 0.3)',
  },
  11741: {
    anime: 'Fate/Zero',
    japaneseTitle: 'Fate/Zero',
    role: 'King of Knights',
    slogan: 'A king’s pride is forged by bearing the prayers of every follower.',
    japaneseSlogan: '問おう。あなたが私のマスターか',
    context: 'Summoning Excalibur beneath Fuyuki’s midnight harbor.',
    auraColor: 'rgba(37, 99, 235, 0.36)',
  },
  205: {
    anime: 'Samurai Champloo',
    japaneseTitle: 'サムライチャンプルー',
    role: 'Vagrant Swordsman',
    slogan: 'Don’t live your life making excuses. Make your own path.',
    japaneseSlogan: 'てめえの道はてめえで決めろ',
    context: 'Breakdancing blades across Edo roads in search of sunflowers.',
    auraColor: 'rgba(180, 83, 9, 0.34)',
  },
  801: {
    anime: 'Ghost in the Shell: Stand Alone Complex',
    japaneseTitle: '攻殻機動隊',
    role: 'Major · Section 9',
    slogan: 'The net is vast and infinite.',
    japaneseSlogan: 'ネットは広大だわ',
    context: 'Motoko’s transcendent words overlooking New Port City lights.',
    auraColor: 'rgba(3, 105, 161, 0.34)',
  },
  11981: {
    anime: 'Puella Magi Madoka Magica',
    japaneseTitle: '魔法少女まどか☆マギカ',
    role: 'Time-Looping Magical Girl',
    slogan: 'I will keep repeating this nightmare until I rewrite your fate.',
    japaneseSlogan: '何度でも繰り返す',
    context: 'Defying entropy across infinite loops for Madoka.',
    auraColor: 'rgba(147, 51, 234, 0.36)',
  },
  61322: {
    anime: 'Dr. STONE',
    japaneseTitle: 'Dr.STONE',
    role: 'Kingdom of Science Founder',
    slogan: 'Ten billion percent exhilarating—science will rebuild humanity!',
    japaneseSlogan: '唆るぜ、これは！',
    context: 'Counting seconds for 3,700 years in stone before lighting the first fire.',
    auraColor: 'rgba(16, 185, 129, 0.34)',
  },
  58567: {
    anime: 'Solo Leveling',
    japaneseTitle: '俺だけレベルアップな件',
    role: 'Shadow Monarch',
    slogan: 'Arise.',
    japaneseSlogan: '起きろ',
    context: 'Commanding the fallen army of shadows from the weakest E-rank.',
    auraColor: 'rgba(124, 58, 237, 0.38)',
  },
  40834: {
    anime: 'Ranking of Kings',
    japaneseTitle: '王様ランキング',
    role: 'Deaf Prince & Future King',
    slogan: 'True strength isn’t size—it’s never backing down for someone you care about.',
    japaneseSlogan: '立派な王様になるんだ',
    context: 'Walking onward with Kage by his side through giants and betrayals.',
    auraColor: 'rgba(234, 179, 8, 0.32)',
  },
  35839: {
    anime: 'A Place Further Than the Universe',
    japaneseTitle: '宇宙よりも遠い場所',
    role: 'Antarctic Expedition Dreamer',
    slogan: 'When youth takes one fearless step, even Antarctica opens its arms.',
    japaneseSlogan: 'ざまあみろ！',
    context: 'Sailing south across storm seas to keep a promise in the ice.',
    auraColor: 'rgba(56, 189, 248, 0.34)',
  },
  38474: {
    anime: 'Laid-Back Camp',
    japaneseTitle: 'ゆるキャン△',
    role: 'Solo Winter Camper',
    slogan: 'Quiet nights by a glowing campfire turn winter cold into peace.',
    japaneseSlogan: '今日もいい天気だな',
    context: 'Brewing hot cocoa beneath Mount Fuji’s crisp morning stars.',
    auraColor: 'rgba(14, 165, 233, 0.3)',
  },
  20: {
    anime: 'Naruto',
    japaneseTitle: 'NARUTO -ナルト-',
    role: 'Konoha Ninja',
    slogan: "I never go back on my word. That's my ninja way!",
    japaneseSlogan: 'まっすぐ自分の言葉は曲げねえ、それが俺の忍道だ！',
    context: 'Naruto’s defining shinobi creed forged in the heat of the Chunin Exams.',
    auraColor: 'rgba(234, 88, 12, 0.34)',
  },
  1735: {
    anime: 'Naruto Shippuden',
    japaneseTitle: 'NARUTO -ナルト- 疾風伝',
    role: 'Seventh Hokage',
    slogan: 'When people are protecting something truly precious, they become genuinely strong.',
    japaneseSlogan: '絶対に諦めない、それが俺の忍道だ！',
    context: 'Standing unbroken for the Hidden Leaf beneath the Fourth Great Ninja War.',
    auraColor: 'rgba(234, 88, 12, 0.36)',
  },
  813: {
    anime: 'Dragon Ball Z',
    japaneseTitle: 'ドラゴンボールZ',
    role: 'Earth-Raised Saiyan',
    slogan: 'Power comes in response to a need, not a desire.',
    japaneseSlogan: '力は欲求ではなく必要に応えて生まれる',
    context: 'Goku awakening Super Saiyan strength across Namek and beyond.',
    auraColor: 'rgba(217, 119, 6, 0.36)',
  },
  30276: {
    anime: 'One Punch Man',
    japaneseTitle: 'ワンパンマン',
    role: 'A Hero For Fun',
    slogan: 'Humanity’s true strength is the ability to change ourselves.',
    japaneseSlogan: '趣味でヒーローをやっている者だ',
    context: '100 push-ups, 100 sit-ups, and an unbreakable will under the cape.',
    auraColor: 'rgba(234, 179, 8, 0.34)',
  },
  22319: {
    anime: 'Tokyo Ghoul',
    japaneseTitle: '東京喰種',
    role: 'One-Eyed Ghoul',
    slogan: 'It is not me who is wrong—what’s wrong is this broken world.',
    japaneseSlogan: '間違っているのはこの世界だ',
    context: 'Caught between two worlds beneath Tokyo’s midnight wards.',
    auraColor: 'rgba(185, 28, 28, 0.36)',
  },
  16498: {
    anime: 'Attack on Titan',
    japaneseTitle: '進撃の巨人',
    role: 'Scout Regiment Soldier',
    slogan: 'If you win, you live. If you lose, you die. If you don’t fight, you can’t win!',
    japaneseSlogan: '戦え…戦え！',
    context: 'Swearing to reclaim freedom beyond Wall Maria.',
    auraColor: 'rgba(22, 101, 52, 0.34)',
  },
  269: {
    anime: 'Bleach',
    japaneseTitle: 'BLEACH',
    role: 'Substitute Soul Reaper',
    slogan: 'If fate is a millstone, swing the sword and shatter despair.',
    japaneseSlogan: '運命を砕く力を',
    context: 'Raising Zangetsu at the gates of Soul Society.',
    auraColor: 'rgba(234, 88, 12, 0.34)',
  },
  38000: {
    anime: 'Demon Slayer: Kimetsu no Yaiba',
    japaneseTitle: '鬼滅の刃',
    role: 'Water & Sun Breathing Swordsman',
    slogan: 'No matter how devastated you feel, keep your heart burning and move forward.',
    japaneseSlogan: '心を燃やせ！',
    context: 'Vowing to turn Nezuko human again through snow and flame.',
    auraColor: 'rgba(200, 35, 44, 0.36)',
  },
  50265: {
    anime: 'Spy x Family',
    japaneseTitle: 'SPY×FAMILY',
    role: 'Agent Twilight',
    slogan: 'Creating a world where children never have to cry.',
    japaneseSlogan: '子どもが泣かない世界を作る',
    context: 'Even a master spy’s cover begins feeling undeniably like home.',
    auraColor: 'rgba(16, 185, 129, 0.32)',
  },
  11757: {
    anime: 'Sword Art Online',
    japaneseTitle: 'ソードアート・オンライン',
    role: 'The Black Swordsman',
    slogan: 'Even inside a virtual world, our lives and vows are real.',
    japaneseSlogan: 'スターバースト・ストリーム！',
    context: 'Dual-wielding Elucidator and Dark Repulser atop Aincrad.',
    auraColor: 'rgba(37, 99, 235, 0.34)',
  },
};

function inferWorldFromGenres(genres: string[]): WorldKey {
  const g = genres.map((x) => x.toLowerCase());
  if (g.some((x) => x.includes('seinen') || x.includes('psychological') || x.includes('suspense'))) {
    return 'seinen';
  }
  if (
    g.some(
      (x) =>
        x.includes('adventure') ||
        x.includes('fantasy') ||
        x.includes('slice of life') ||
        x.includes('drama') ||
        x.includes('romance')
    ) &&
    !g.includes('shounen')
  ) {
    return 'odyssey';
  }
  return 'shonen';
}

function inferAuraFromGenres(genres: string[], world: WorldKey): string {
  const g = genres.map((x) => x.toLowerCase());
  if (g.includes('action') || g.includes('combat sports')) return 'rgba(220, 56, 48, 0.32)';
  if (g.includes('sci-fi') || g.includes('mecha')) return 'rgba(58, 168, 208, 0.32)';
  if (g.includes('romance') || g.includes('music')) return 'rgba(236, 72, 153, 0.3)';
  if (g.includes('mystery') || g.includes('horror')) return 'rgba(109, 40, 217, 0.34)';
  if (g.includes('fantasy') || g.includes('adventure')) return 'rgba(15, 118, 110, 0.32)';
  if (world === 'seinen') return 'rgba(99, 102, 241, 0.3)';
  if (world === 'odyssey') return 'rgba(56, 189, 248, 0.3)';
  return 'rgba(234, 88, 12, 0.32)';
}

function buildFallbackSlogan(entry: MalRawEntry, charName: string): SloganDetail {
  const g = entry.genres.map((x) => x.toLowerCase());
  if (g.includes('sports') || g.includes('team sports') || g.includes('racing')) {
    return {
      role: `${entry.title} Rival & Athlete`,
      slogan: 'Push past the final whistle—victory belongs to the ones who never stop running.',
      context: `${charName} chasing glory across every heartbeat of ${entry.title}.`,
    };
  }
  if (g.includes('music') || g.includes('performing arts')) {
    return {
      role: `${entry.title} Performer`,
      slogan: 'Let every note carry what ordinary words could never reach.',
      context: `${charName} stepping onto the stage in ${entry.studio}'s ${entry.title}.`,
    };
  }
  if (g.includes('mystery') || g.includes('psychological') || g.includes('suspense')) {
    return {
      role: `${entry.title} Lead`,
      slogan: 'Every hidden truth leaves a quiet trace for those brave enough to look.',
      context: `${charName} navigating the shadows and twists of ${entry.title}.`,
    };
  }
  if (g.includes('romance') || g.includes('slice of life')) {
    return {
      role: `${entry.title} Protagonist`,
      slogan: 'Even ordinary days shine forever when shared with the right person.',
      context: `${charName} walking through unforgettable seasons in ${entry.title}.`,
    };
  }
  if (g.includes('sci-fi') || g.includes('mecha')) {
    return {
      role: `${entry.title} Pilot & Explorer`,
      slogan: 'Beyond the edge of the known sky, our choices write tomorrow.',
      context: `${charName} charting uncharted horizons in ${entry.title}.`,
    };
  }
  return {
    role: `${entry.title} Protagonist`,
    slogan: 'Stand tall against fate and carve your own path forward.',
    context: `${charName} leading the journey in ${entry.studio}'s acclaimed ${entry.title} (${entry.year}).`,
  };
}

export function extractFranchiseRoot(title: string): string {
  return title
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(
      /\b(season|part|cour|movie|film|specials|the final|final season|2nd|3rd|4th|5th|ii|iii|iv)\b/gi,
      ''
    )
    .split(':')[0]
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const GENERIC_CHAR_NAMES = new Set(['girl', 'boy', 'man', 'woman', 'narrator', 'student', 'unknown']);

export function isValidMalEntry(entry: MalRawEntry): boolean {
  if (!entry || !entry.malId || !entry.title || !entry.character || !entry.characterImage || !entry.poster) {
    return false;
  }
  if (entry.characterImage.includes('questionmark') || entry.poster.includes('questionmark')) {
    return false;
  }
  const cleanChar = (CHARACTER_NAME_FIXES[entry.character] || entry.character).trim().toLowerCase();
  if (!cleanChar || GENERIC_CHAR_NAMES.has(cleanChar)) {
    return false;
  }
  return true;
}

export function malEntryToCard(entry: MalRawEntry, slotIndex: number): RingCharacterCard {
  const charName = CHARACTER_NAME_FIXES[entry.character] || entry.character;
  const known = FAMOUS_SLOGANS_BY_MAL_ID[entry.malId];
  const world = inferWorldFromGenres(entry.genres);
  const details = known || buildFallbackSlogan(entry, charName);

  return {
    id: `mal-${entry.malId}`,
    malId: entry.malId,
    malUrl: entry.url,
    score: entry.score,
    slotIndex,
    character: known?.character || charName,
    role: details.role,
    anime: known?.anime || entry.title,
    japaneseTitle: known?.japaneseTitle || `MAL ★ ${entry.score}`,
    year: entry.year,
    studio: entry.studio,
    slogan: details.slogan,
    japaneseSlogan: details.japaneseSlogan || '',
    context: details.context,
    image: entry.characterImage,
    sceneBg: entry.poster,
    auraColor: details.auraColor || inferAuraFromGenres(entry.genres, world),
    ratio: 1.56,
    world,
  };
}

function buildInitialSeedCatalog(): RingCharacterCard[] {
  const rawList = malSeedRaw as MalRawEntry[];
  const seenIds = new Set<number>();
  const seenCharImgs = new Set<string>();
  const seenCharNames = new Set<string>();
  const seenFranchises = new Set<string>();
  const result: RingCharacterCard[] = [];

  for (const entry of rawList) {
    if (!isValidMalEntry(entry)) continue;
    const charName = (CHARACTER_NAME_FIXES[entry.character] || entry.character).toLowerCase();
    const franchise = extractFranchiseRoot(entry.title);

    if (
      seenIds.has(entry.malId) ||
      seenCharImgs.has(entry.characterImage) ||
      seenCharNames.has(charName) ||
      (franchise && seenFranchises.has(franchise))
    ) {
      continue;
    }

    seenIds.add(entry.malId);
    seenCharImgs.add(entry.characterImage);
    seenCharNames.add(charName);
    if (franchise) seenFranchises.add(franchise);

    result.push(malEntryToCard(entry, result.length));
  }

  return result;
}

export const RING_CHARACTERS: RingCharacterCard[] = buildInitialSeedCatalog();

export interface PetalSpec {
  left: number;
  top: number;
  width: number;
  duration: number;
  delay: number;
  tint: 'white' | 'aqua';
  mirrored: boolean;
}

const RAW_BACK_PETALS: Array<[number, number, number, number, number]> = [
  [4, 14, 9, 29, 0],
  [14, 4, 7, 34, -12],
  [24, 26, 8, 31, -21],
  [36, 10, 6, 37, -5],
  [46, 30, 9, 27, -16],
  [56, 6, 7, 33, -27],
  [66, 20, 8, 30, -9],
  [76, 2, 6, 36, -24],
  [86, 24, 9, 28, -3],
  [94, 12, 7, 35, -18],
  [30, 44, 6, 39, -31],
  [60, 40, 7, 32, -13],
];

const RAW_FRONT_PETALS: Array<[number, number, number, number, number]> = [
  [10, 50, 14, 23, -6],
  [40, 62, 12, 26, -19],
  [70, 56, 16, 21, -11],
  [88, 46, 13, 24, -2],
  [52, 70, 11, 28, -23],
];

export const BACK_PETALS: PetalSpec[] = RAW_BACK_PETALS.map(([left, top, width, duration, delay], idx) => ({
  left,
  top,
  width,
  duration,
  delay,
  tint: idx % 2 === 0 ? 'white' : 'aqua',
  mirrored: idx % 3 === 0,
}));

const FRONT_TINTS: Array<'white' | 'aqua'> = ['aqua', 'white', 'white', 'aqua', 'aqua'];

export const FRONT_PETALS: PetalSpec[] = RAW_FRONT_PETALS.map(([left, top, width, duration, delay], idx) => ({
  left,
  top,
  width,
  duration,
  delay,
  tint: FRONT_TINTS[idx],
  mirrored: idx % 3 === 0,
}));

export interface MoteSpec {
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
}

const RAW_MOTES: Array<[number, number, number, number, number]> = [
  [8, 62, 10, 14, -2],
  [18, 40, 6, 18, -9],
  [27, 70, 14, 16, -5],
  [36, 52, 8, 20, -13],
  [44, 30, 5, 17, -3],
  [53, 66, 12, 15, -11],
  [61, 44, 7, 19, -7],
  [69, 74, 16, 14, -1],
  [77, 36, 6, 21, -15],
  [85, 58, 11, 16, -8],
  [92, 46, 7, 18, -4],
  [13, 82, 9, 22, -17],
  [48, 84, 13, 17, -6],
  [72, 22, 5, 23, -19],
];

export const MOTES: MoteSpec[] = RAW_MOTES.map(([left, top, size, duration, delay]) => ({
  left,
  top,
  size,
  duration,
  delay,
}));
