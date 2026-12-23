export const CHARACTERS = [
  // 皇帝（男女どちらか1名）
  { id: "final_emperor_m", name: "最終皇帝(男)", class: "final_emperor", female: false, lp: 19, str: 25, dex: 23, mag: 23, int: 15, spd: 24, vit: 21, skills: { sword: 5, greatsword: 5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "final_emperor_f", name: "最終皇帝(女)", class: "final_emperor", female: true, lp: 10, str: 23, dex: 24, mag: 24, int: 15, spd: 25, vit: 20, skills: { sword: 5, greatsword: 5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // 帝国重装歩兵 (Heavy Infantry)
  { id: "bear", name: "ベア", class: "heavy_infantry", female: false, lp: 16, str: 16, dex: 12, mag: 15, int: 12, spd: 11, vit: 23, skills: { sword: 3, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "bison", name: "バイソン", class: "heavy_infantry", female: false, lp: 15, str: 17, dex: 12, mag: 16, int: 13, spd: 11, vit: 21, skills: { sword: 1, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "wolverine", name: "ウォーラス", class: "heavy_infantry", female: false, lp: 13, str: 16, dex: 14, mag: 14, int: 10, spd: 10, vit: 23, skills: { sword: 1, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "snail", name: "スネイル", class: "heavy_infantry", female: false, lp: 12, str: 15, dex: 12, mag: 16, int: 13, spd: 13, vit: 21, skills: { sword: 2, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hedgehog", name: "ヘッジホッグ", class: "heavy_infantry", female: false, lp: 11, str: 18, dex: 12, mag: 16, int: 12, spd: 11, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "turtle", name: "トータス", class: "heavy_infantry", female: false, lp: 12, str: 15, dex: 13, mag: 15, int: 14, spd: 12, vit: 22, skills: { sword: 1, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "rhino", name: "ライノ", class: "heavy_infantry", female: false, lp: 13, str: 16, dex: 14, mag: 15, int: 11, spd: 13, vit: 21, skills: { sword: 1, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "ferdinand", name: "フェルディナント", class: "heavy_infantry", female: false, lp: 10, str: 15, dex: 13, mag: 16, int: 13, spd: 10, vit: 23, skills: { sword: 2, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },

    // 帝国軽装歩兵(男) (Light Infantry M)
  { id: "james", name: "ジェイムズ", class: "light_infantry_m", female: false, lp: 13, str: 16, dex: 15, mag: 13, int: 11, spd: 17, vit: 18, skills: { sword: -10, greatsword: 2, axe: 1, club: -10, spear: 2, shortsword: -10, bow: -10 } },
  { id: "john", name: "ジョン", class: "light_infantry_m", female: false, lp: 13, str: 16, dex: 15, mag: 14, int: 10, spd: 18, vit: 17, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "richard", name: "リチャード", class: "light_infantry_m", female: false, lp: 8, str: 17, dex: 15, mag: 12, int: 12, spd: 19, vit: 16, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "herbert", name: "ハーバート", class: "light_infantry_m", female: false, lp: 10, str: 18, dex: 16, mag: 14, int: 11, spd: 17, vit: 17, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "harry", name: "ハリー", class: "light_infantry_m", female: false, lp: 11, str: 18, dex: 16, mag: 16, int: 15, spd: 15, vit: 16, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "ronald", name: "ロナルド", class: "light_infantry_m", female: false, lp: 9, str: 17, dex: 15, mag: 14, int: 11, spd: 18, vit: 18, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "dwight", name: "ドワイト", class: "light_infantry_m", female: false, lp: 8, str: 17, dex: 18, mag: 13, int: 12, spd: 16, vit: 17, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },
  { id: "franklyn", name: "フランクリン", class: "light_infantry_m", female: false, lp: 13, str: 18, dex: 15, mag: 13, int: 13, spd: 18, vit: 17, skills: { sword: -10, greatsword: 1, axe: 1, club: -10, spear: 1, shortsword: -10, bow: -10 } },

  // 帝国軽装歩兵(女) (Light Infantry F)
  { id: "liza", name: "ライーザ", class: "light_infantry_f", female: true, lp: 11, str: 16, dex: 16, mag: 16, int: 13, spd: 16, vit: 17, skills: { sword: 2, greatsword: -10, axe: -10, club: 2, spear: -10, shortsword: 2, bow: 2 } },
  { id: "jessica", name: "ジェシカ", class: "light_infantry_f", female: true, lp: 8, str: 16, dex: 18, mag: 17, int: 10, spd: 14, vit: 16, skills: { sword: 1, greatsword: -10, axe: -10, club: 1, spear: -10, shortsword: 1, bow: 1 } },
  { id: "shirley", name: "シャーリー", class: "light_infantry_f", female: true, lp: 7, str: 17, dex: 15, mag: 16, int: 13, spd: 17, vit: 18, skills: { sword: 1, greatsword: -10, axe: -10, club: 1, spear: -10, shortsword: 1, bow: 1 } },
  { id: "audrey", name: "オードリー", class: "light_infantry_f", female: true, lp: 15, str: 18, dex: 15, mag: 17, int: 11, spd: 15, vit: 17, skills: { sword: 2, greatsword: -10, axe: -10, club: 2, spear: -10, shortsword: 2, bow: 2 } },
  { id: "judie", name: "ジュディ", class: "light_infantry_f", female: true, lp: 10, str: 17, dex: 15, mag: 16, int: 16, spd: 18, vit: 18, skills: { sword: 1, greatsword: -10, axe: -10, club: 1, spear: -10, shortsword: 1, bow: 1 } },
  { id: "grace", name: "グレース", class: "light_infantry_f", female: true, lp: 12, str: 18, dex: 15, mag: 15, int: 15, spd: 17, vit: 17, skills: { sword: 1, greatsword: -10, axe: -10, club: 1, spear: -10, shortsword: 1, bow: 1 } },
  { id: "ingrid", name: "イングリット", class: "light_infantry_f", female: true, lp: 8, str: 17, dex: 16, mag: 15, int: 14, spd: 16, vit: 18, skills: { sword: 2, greatsword: -10, axe: -10, club: 2, spear: -10, shortsword: 2, bow: 2 } },
  { id: "greta", name: "グレタ", class: "light_infantry_f", female: true, lp: 9, str: 17, dex: 15, mag: 15, int: 11, spd: 17, vit: 16, skills: { sword: 1, greatsword: -10, axe: -10, club: 1, spear: -10, shortsword: 1, bow: 1 } },

  // 帝国猟兵(男) (Ranger M)
  { id: "henry", name: "ヘンリー", class: "ranger_m", female: false, lp: 12, str: 13, dex: 22, mag: 13, int: 11, spd: 16, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "louis", name: "ルイ", class: "ranger_m", female: false, lp: 11, str: 14, dex: 21, mag: 14, int: 11, spd: 15, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 1, shortsword: 0, bow: 1 } },
  { id: "charles", name: "チャールズ", class: "ranger_m", female: false, lp: 10, str: 15, dex: 20, mag: 13, int: 12, spd: 15, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 2 } },
  { id: "william", name: "ウィリアム", class: "ranger_m", female: false, lp: 13, str: 13, dex: 22, mag: 12, int: 10, spd: 16, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "philip", name: "フィリップ", class: "ranger_m", female: false, lp: 12, str: 15, dex: 21, mag: 14, int: 12, spd: 14, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 1 } },
  { id: "edward", name: "エドワード", class: "ranger_m", female: false, lp: 10, str: 16, dex: 20, mag: 11, int: 14, spd: 17, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 4 } },
  { id: "alexander", name: "アレクサンドル", class: "ranger_m", female: false, lp: 12, str: 13, dex: 22, mag: 16, int: 10, spd: 15, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 1 } },
  { id: "friedrich", name: "フリードリッヒ", class: "ranger_m", female: false, lp: 15, str: 14, dex: 21, mag: 13, int: 12, spd: 16, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 2 } },

  // 帝国猟兵(女) (Ranger F)
  { id: "therese", name: "テレーズ", class: "ranger_f", female: true, lp: 12, str: 13, dex: 20, mag: 15, int: 10, spd: 16, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 2, bow: 2 } },
  { id: "mary", name: "メアリー", class: "ranger_f", female: true, lp: 8, str: 15, dex: 21, mag: 14, int: 13, spd: 15, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 2 } },
  { id: "agnes", name: "アグネス", class: "ranger_f", female: true, lp: 6, str: 14, dex: 20, mag: 17, int: 12, spd: 16, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "catherine", name: "キャサリン", class: "ranger_f", female: true, lp: 7, str: 13, dex: 22, mag: 15, int: 11, spd: 15, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 2 } },
  { id: "anne", name: "アン", class: "ranger_f", female: true, lp: 9, str: 16, dex: 20, mag: 14, int: 12, spd: 15, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 1 } },
  { id: "juliana", name: "ユリアナ", class: "ranger_f", female: true, lp: 11, str: 12, dex: 23, mag: 14, int: 12, spd: 13, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 3 } },
  { id: "isabella", name: "イザベラ", class: "ranger_f", female: true, lp: 7, str: 14, dex: 21, mag: 19, int: 10, spd: 14, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "elizabeth", name: "エリザベス", class: "ranger_f", female: true, lp: 8, str: 13, dex: 22, mag: 15, int: 12, spd: 13, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 2 } },

    // 宮廷魔術士(男) (Court Mage M)
  { id: "aries", name: "アリエス", class: "court_mage_m", female: false, lp: 10, str: 12, dex: 16, mag: 21, int: 11, spd: 13, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: -2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sagittarius", name: "サジタリウス", class: "court_mage_m", female: false, lp: 12, str: 10, dex: 19, mag: 19, int: 10, spd: 14, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "libra", name: "ライブラ", class: "court_mage_m", female: false, lp: 8, str: 11, dex: 16, mag: 23, int: 11, spd: 12, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "taurus", name: "タウラス", class: "court_mage_m", female: false, lp: 11, str: 12, dex: 17, mag: 21, int: 13, spd: 14, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "gemini", name: "ジェミニ", class: "court_mage_m", female: false, lp: 10, str: 11, dex: 17, mag: 20, int: 12, spd: 14, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "capricorn", name: "カプリコーン", class: "court_mage_m", female: false, lp: 9, str: 12, dex: 16, mag: 19, int: 14, spd: 13, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: -4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "cygnus", name: "キグナス", class: "court_mage_m", female: false, lp: 13, str: 13, dex: 18, mag: 21, int: 14, spd: 12, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "crux", name: "クラックス", class: "court_mage_m", female: false, lp: 10, str: 11, dex: 17, mag: 20, int: 12, spd: 15, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // 宮廷魔術士(女) (Court Mage F)
  { id: "emerald", name: "エメラルド", class: "court_mage_f", female: true, lp: 10, str: 10, dex: 17, mag: 20, int: 14, spd: 16, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -2, bow: 0 } },
  { id: "amethyst", name: "アメジスト", class: "court_mage_f", female: true, lp: 8, str: 10, dex: 17, mag: 19, int: 13, spd: 15, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "onyx", name: "オニキス", class: "court_mage_f", female: true, lp: 11, str: 10, dex: 18, mag: 20, int: 12, spd: 16, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "topaz", name: "トパーズ", class: "court_mage_f", female: true, lp: 10, str: 11, dex: 16, mag: 20, int: 15, spd: 15, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "garnet", name: "ガーネット", class: "court_mage_f", female: true, lp: 8, str: 11, dex: 16, mag: 21, int: 14, spd: 15, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "opal", name: "オパール", class: "court_mage_f", female: true, lp: 12, str: 11, dex: 17, mag: 20, int: 14, spd: 16, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "ruby", name: "ルビー", class: "court_mage_f", female: true, lp: 10, str: 11, dex: 18, mag: 22, int: 15, spd: 16, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sapphire", name: "サファイア", class: "court_mage_f", female: true, lp: 12, str: 13, dex: 17, mag: 18, int: 12, spd: 17, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 3, bow: 0 } },

  // フリーファイター(男) (Mercenary M)
  { id: "hector", name: "ヘクター", class: "mercenary_m", female: false, lp: 13, str: 21, dex: 14, mag: 12, int: 11, spd: 16, vit: 18, skills: { sword: 0, greatsword: 2, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "orion", name: "オライオン", class: "mercenary_m", female: false, lp: 11, str: 20, dex: 15, mag: 13, int: 10, spd: 17, vit: 16, skills: { sword: 0, greatsword: 3, axe: -5, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "jayson", name: "ジェイスン", class: "mercenary_m", female: false, lp: 11, str: 19, dex: 16, mag: 14, int: 11, spd: 15, vit: 17, skills: { sword: 0, greatsword: 1, axe: 1, club: 0, spear: 1, shortsword: 0, bow: 0 } },
  { id: "theseus", name: "シーシアス", class: "mercenary_m", female: false, lp: 10, str: 20, dex: 14, mag: 13, int: 10, spd: 16, vit: 17, skills: { sword: 0, greatsword: 1, axe: 1, club: 0, spear: 1, shortsword: 0, bow: 0 } },
  { id: "achilles", name: "アキリーズ", class: "mercenary_m", female: false, lp: 13, str: 19, dex: 15, mag: 14, int: 13, spd: 15, vit: 19, skills: { sword: 0, greatsword: 2, axe: -5, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "ulysses", name: "ユリシーズ", class: "mercenary_m", female: false, lp: 12, str: 21, dex: 15, mag: 13, int: 12, spd: 16, vit: 17, skills: { sword: 0, greatsword: 1, axe: 1, club: 0, spear: 1, shortsword: 0, bow: 0 } },
  { id: "perseus", name: "パーシアス", class: "mercenary_m", female: false, lp: 11, str: 18, dex: 16, mag: 13, int: 12, spd: 17, vit: 16, skills: { sword: 0, greatsword: 2, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hercules", name: "ハーキュリーズ", class: "mercenary_m", female: false, lp: 13, str: 20, dex: 17, mag: 14, int: 13, spd: 14, vit: 16, skills: { sword: 0, greatsword: 1, axe: 1, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // フリーファイター(女) (Mercenary F)
  { id: "andromache", name: "アンドロマケー", class: "mercenary_f", female: true, lp: 11, str: 19, dex: 16, mag: 15, int: 11, spd: 13, vit: 18, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "side", name: "シーデー", class: "mercenary_f", female: true, lp: 10, str: 18, dex: 17, mag: 15, int: 11, spd: 15, vit: 16, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "media", name: "メディア", class: "mercenary_f", female: true, lp: 15, str: 19, dex: 16, mag: 14, int: 18, spd: 14, vit: 17, skills: { sword: 2, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "hippolyta", name: "ヒッポリュテー", class: "mercenary_f", female: true, lp: 12, str: 18, dex: 15, mag: 17, int: 12, spd: 13, vit: 18, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: -5 } },
  { id: "deidamia", name: "デーイダメイア", class: "mercenary_f", female: true, lp: 14, str: 19, dex: 16, mag: 15, int: 10, spd: 14, vit: 17, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -5 } },
  { id: "penelope", name: "ペネロープ", class: "mercenary_f", female: true, lp: 11, str: 20, dex: 16, mag: 14, int: 11, spd: 13, vit: 19, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -5 } },
  { id: "andromeda", name: "アンドロメダ", class: "mercenary_f", female: true, lp: 7, str: 17, dex: 18, mag: 15, int: 13, spd: 15, vit: 17, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "deianeira", name: "ディアネイラ", class: "mercenary_f", female: true, lp: 10, str: 19, dex: 16, mag: 14, int: 13, spd: 14, vit: 18, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },

  // フリーメイジ(男) (Freelance Mage M)
  { id: "regulus", name: "レグルス", class: "freelance_mage_m", female: false, lp: 10, str: 12, dex: 15, mag: 20, int: 15, spd: 17, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "algol", name: "アルゴル", class: "freelance_mage_m", female: false, lp: 8, str: 12, dex: 16, mag: 19, int: 13, spd: 16, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "polaris", name: "ポラリス", class: "freelance_mage_m", female: false, lp: 10, str: 11, dex: 16, mag: 21, int: 12, spd: 16, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "canopus", name: "カノープス", class: "freelance_mage_m", female: false, lp: 6, str: 12, dex: 15, mag: 19, int: 14, spd: 18, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "procyon", name: "プロキオン", class: "freelance_mage_m", female: false, lp: 8, str: 10, dex: 16, mag: 20, int: 15, spd: 17, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: -4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "rigel", name: "リゲル", class: "freelance_mage_m", female: false, lp: 9, str: 11, dex: 18, mag: 18, int: 14, spd: 16, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: -6, spear: 0, shortsword: 0, bow: 0 } },
  { id: "vega", name: "ヴェガ", class: "freelance_mage_m", female: false, lp: 13, str: 12, dex: 14, mag: 22, int: 12, spd: 17, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sirius", name: "シリウス", class: "freelance_mage_m", female: false, lp: 7, str: 11, dex: 17, mag: 19, int: 13, spd: 16, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: -6, spear: 0, shortsword: 0, bow: 0 } },

  // フリーメイジ(女) (Freelance Mage F)
  { id: "rose", name: "ローズ", class: "freelance_mage_f", female: true, lp: 7, str: 11, dex: 17, mag: 19, int: 13, spd: 17, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "lily", name: "リリィ", class: "freelance_mage_f", female: true, lp: 8, str: 10, dex: 18, mag: 20, int: 12, spd: 16, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: -4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "daisy", name: "デイジー", class: "freelance_mage_f", female: true, lp: 10, str: 11, dex: 17, mag: 18, int: 13, spd: 19, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "iris", name: "アイリス", class: "freelance_mage_f", female: true, lp: 9, str: 10, dex: 15, mag: 22, int: 17, spd: 15, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "magnolia", name: "マグノリア", class: "freelance_mage_f", female: true, lp: 11, str: 13, dex: 18, mag: 19, int: 15, spd: 17, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: -5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hazel", name: "ヘイゼル", class: "freelance_mage_f", female: true, lp: 7, str: 11, dex: 17, mag: 20, int: 16, spd: 16, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "ivy", name: "アイヴィ", class: "freelance_mage_f", female: true, lp: 8, str: 10, dex: 17, mag: 19, int: 15, spd: 18, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: -6, spear: 0, shortsword: 0, bow: 0 } },
  { id: "windseed", name: "ウィンドシード", class: "freelance_mage_f", female: true, lp: 9, str: 11, dex: 17, mag: 20, int: 16, spd: 17, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // インペリアルガード(男) (Imperial Guard M)
  { id: "wallenstein", name: "ワレンシュタイン", class: "imperial_guard_m", female: false, lp: 12, str: 23, dex: 10, mag: 11, int: 10, spd: 12, vit: 20, skills: { sword: 0, greatsword: 0, axe: 3, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "tancred", name: "タンクレッド", class: "imperial_guard_m", female: false, lp: 13, str: 21, dex: 12, mag: 11, int: 11, spd: 11, vit: 21, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "davout", name: "ダブー", class: "imperial_guard_m", female: false, lp: 12, str: 22, dex: 10, mag: 12, int: 12, spd: 14, vit: 19, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "marlborough", name: "マールバラ", class: "imperial_guard_m", female: false, lp: 14, str: 23, dex: 11, mag: 13, int: 14, spd: 13, vit: 18, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "hannibal", name: "ハンニバル", class: "imperial_guard_m", female: false, lp: 15, str: 25, dex: 12, mag: 11, int: 18, spd: 11, vit: 18, skills: { sword: 0, greatsword: 0, axe: 4, club: 0, spear: 4, shortsword: 0, bow: 0 } },
  { id: "epaminondas", name: "エパミノンダス", class: "imperial_guard_m", female: false, lp: 11, str: 22, dex: 13, mag: 12, int: 13, spd: 12, vit: 17, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "gustav", name: "グスタフ", class: "imperial_guard_m", female: false, lp: 13, str: 24, dex: 10, mag: 10, int: 10, spd: 11, vit: 20, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "belisarius", name: "ベリサリウス", class: "imperial_guard_m", female: false, lp: 12, str: 23, dex: 11, mag: 14, int: 12, spd: 13, vit: 19, skills: { sword: 0, greatsword: 0, axe: -5, club: 0, spear: 2, shortsword: 0, bow: 2 } },

  // インペリアルガード(女) (Imperial Guard F)
  { id: "minerva", name: "ミネルバ", class: "imperial_guard_f", female: true, lp: 11, str: 20, dex: 12, mag: 17, int: 12, spd: 10, vit: 17, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "luna", name: "ルナ", class: "imperial_guard_f", female: true, lp: 14, str: 21, dex: 10, mag: 18, int: 13, spd: 12, vit: 16, skills: { sword: -5, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "juno", name: "ユノー", class: "imperial_guard_f", female: true, lp: 10, str: 23, dex: 10, mag: 15, int: 12, spd: 11, vit: 17, skills: { sword: -5, greatsword: 0, axe: 0, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "ceres", name: "セレス", class: "imperial_guard_f", female: true, lp: 13, str: 22, dex: 10, mag: 15, int: 13, spd: 13, vit: 16, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "aurora", name: "オーロラ", class: "imperial_guard_f", female: true, lp: 12, str: 21, dex: 11, mag: 17, int: 15, spd: 10, vit: 17, skills: { sword: -5, greatsword: 0, axe: 0, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "fury", name: "フューリー", class: "imperial_guard_f", female: true, lp: 11, str: 19, dex: 13, mag: 18, int: 15, spd: 11, vit: 16, skills: { sword: -5, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "victoria", name: "ヴィクトリア", class: "imperial_guard_f", female: true, lp: 10, str: 21, dex: 12, mag: 16, int: 14, spd: 11, vit: 18, skills: { sword: -5, greatsword: 0, axe: 0, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "diana", name: "ディアナ", class: "imperial_guard_f", female: true, lp: 15, str: 22, dex: 11, mag: 16, int: 18, spd: 11, vit: 18, skills: { sword: -5, greatsword: 0, axe: 0, club: 2, spear: 2, shortsword: 0, bow: 0 } },

    // 軍師 (Strategist)
  { id: "shigen", name: "シゲン", class: "strategist", female: false, lp: 10, str: 10, dex: 11, mag: 21, int: 12, spd: 23, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hakuyaku", name: "ハクヤク", class: "strategist", female: false, lp: 8, str: 10, dex: 13, mag: 19, int: 12, spd: 22, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "tanpuku", name: "タンプク", class: "strategist", female: false, lp: 9, str: 10, dex: 11, mag: 20, int: 11, spd: 24, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -5 } },
  { id: "chutatsu", name: "チュウタツ", class: "strategist", female: false, lp: 13, str: 12, dex: 12, mag: 22, int: 15, spd: 22, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "koukin", name: "コウキン", class: "strategist", female: false, lp: 11, str: 10, dex: 11, mag: 21, int: 13, spd: 23, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hakugen", name: "ハクゲン", class: "strategist", female: false, lp: 13, str: 13, dex: 12, mag: 20, int: 14, spd: 22, vit: 12, skills: { sword: -4, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "moutoku", name: "モウトク", class: "strategist", female: false, lp: 12, str: 11, dex: 12, mag: 19, int: 12, spd: 21, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -5 } },
  { id: "koumei", name: "コウメイ", class: "strategist", female: false, lp: 5, str: 10, dex: 10, mag: 25, int: 10, spd: 25, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // イーストガード (Levante Guard)
  { id: "jubei", name: "ジュウベイ", class: "levante_guard", female: false, lp: 12, str: 18, dex: 14, mag: 11, int: 23, spd: 21, vit: 13, skills: { sword: 0, greatsword: 3, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "tesshu", name: "テッシュウ", class: "levante_guard", female: false, lp: 14, str: 17, dex: 13, mag: 13, int: 13, spd: 20, vit: 11, skills: { sword: 0, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "shusaku", name: "シュウサク", class: "levante_guard", female: false, lp: 13, str: 16, dex: 15, mag: 12, int: 14, spd: 21, vit: 10, skills: { sword: 0, greatsword: 2, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "ganryu", name: "ガンリュウ", class: "levante_guard", female: false, lp: 10, str: 18, dex: 10, mag: 11, int: 12, spd: 21, vit: 11, skills: { sword: 0, greatsword: 2, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "toshi", name: "トシ", class: "levante_guard", female: false, lp: 11, str: 20, dex: 12, mag: 13, int: 15, spd: 20, vit: 12, skills: { sword: 0, greatsword: 3, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "renya", name: "レンヤ", class: "levante_guard", female: false, lp: 13, str: 19, dex: 14, mag: 12, int: 12, spd: 21, vit: 10, skills: { sword: 0, greatsword: 4, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "bokuden", name: "ボクデン", class: "levante_guard", female: false, lp: 15, str: 16, dex: 12, mag: 14, int: 14, spd: 22, vit: 11, skills: { sword: 0, greatsword: 2, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "souji", name: "ソウジ", class: "levante_guard", female: false, lp: 1, str: 22, dex: 12, mag: 14, int: 13, spd: 24, vit: 11, skills: { sword: 0, greatsword: 3, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // デザートガード (Desert Guard)
  { id: "sharrkan", name: "シャールカーン", class: "desert_guard", female: false, lp: 12, str: 19, dex: 12, mag: 17, int: 16, spd: 13, vit: 18, skills: { sword: 2, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "neman", name: "ネマーン", class: "desert_guard", female: false, lp: 11, str: 20, dex: 13, mag: 16, int: 14, spd: 12, vit: 19, skills: { sword: 1, greatsword: -5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "dandan", name: "ダンダーン", class: "desert_guard", female: false, lp: 14, str: 18, dex: 15, mag: 18, int: 17, spd: 12, vit: 18, skills: { sword: 2, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "shahriyar", name: "シャハリヤール", class: "desert_guard", female: false, lp: 15, str: 19, dex: 13, mag: 16, int: 15, spd: 13, vit: 19, skills: { sword: 1, greatsword: -5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "abu_hassan", name: "アバールハサン", class: "desert_guard", female: false, lp: 10, str: 18, dex: 14, mag: 17, int: 13, spd: 14, vit: 17, skills: { sword: 3, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 3 } },
  { id: "marzawan", name: "マルザワーン", class: "desert_guard", female: false, lp: 12, str: 20, dex: 12, mag: 16, int: 16, spd: 14, vit: 18, skills: { sword: 1, greatsword: -5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "armanaus", name: "アルマノス", class: "desert_guard", female: false, lp: 14, str: 19, dex: 15, mag: 18, int: 14, spd: 12, vit: 16, skills: { sword: 2, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sulayman", name: "スライマーン", class: "desert_guard", female: false, lp: 13, str: 19, dex: 14, mag: 18, int: 13, spd: 13, vit: 19, skills: { sword: 2, greatsword: 1, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },

  // アマゾネス (Amazon)
  { id: "jeanne", name: "ジャンヌ", class: "amazon", female: true, lp: 11, str: 17, dex: 19, mag: 13, int: 10, spd: 17, vit: 19, skills: { sword: 0, greatsword: 0, axe: 0, club: 3, spear: 3, shortsword: 0, bow: 3 } },
  { id: "kriemhild", name: "クリームヒルト", class: "amazon", female: true, lp: 8, str: 15, dex: 20, mag: 12, int: 14, spd: 18, vit: 18, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 2, shortsword: 0, bow: 2 } },
  { id: "ekaterina", name: "エカテリーナ", class: "amazon", female: true, lp: 15, str: 14, dex: 18, mag: 15, int: 21, spd: 16, vit: 21, skills: { sword: 0, greatsword: 1, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 1 } },
  { id: "theodora", name: "テオドラ", class: "amazon", female: true, lp: 10, str: 17, dex: 19, mag: 12, int: 16, spd: 18, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 1, shortsword: 0, bow: 1 } },
  { id: "agrippina", name: "アグリッピナ", class: "amazon", female: true, lp: 11, str: 15, dex: 19, mag: 13, int: 15, spd: 17, vit: 19, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 2, shortsword: 0, bow: 2 } },
  { id: "artemisia", name: "アルテミシア", class: "amazon", female: true, lp: 8, str: 15, dex: 20, mag: 14, int: 14, spd: 16, vit: 18, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -5, shortsword: 0, bow: 5 } },
  { id: "bukou", name: "ブコウ", class: "amazon", female: true, lp: 13, str: 16, dex: 17, mag: 14, int: 13, spd: 15, vit: 20, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "tomoe", name: "トモエ", class: "amazon", female: true, lp: 14, str: 19, dex: 18, mag: 12, int: 18, spd: 17, vit: 18, skills: { sword: 0, greatsword: 3, axe: 0, club: 0, spear: 3, shortsword: 0, bow: 3 } },

    // ノーマッド(男) (Nomad M)
  { id: "altan", name: "アルタン", class: "nomad_m", female: false, lp: 12, str: 17, dex: 19, mag: 15, int: 12, spd: 17, vit: 13, skills: { sword: 0, greatsword: 0, axe: 1, club: 1, spear: 1, shortsword: 0, bow: 1 } },
  { id: "galdan", name: "ガルタン", class: "nomad_m", female: false, lp: 11, str: 18, dex: 17, mag: 15, int: 11, spd: 16, vit: 14, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "batu", name: "バツー", class: "nomad_m", female: false, lp: 13, str: 16, dex: 20, mag: 16, int: 13, spd: 16, vit: 13, skills: { sword: 0, greatsword: 0, axe: 1, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "esen", name: "エセン", class: "nomad_m", female: false, lp: 9, str: 17, dex: 18, mag: 16, int: 18, spd: 17, vit: 12, skills: { sword: 0, greatsword: 0, axe: 1, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "dayan", name: "ダヤン", class: "nomad_m", female: false, lp: 11, str: 18, dex: 18, mag: 17, int: 10, spd: 15, vit: 13, skills: { sword: 0, greatsword: 0, axe: 1, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "aguda", name: "アクダ", class: "nomad_m", female: false, lp: 10, str: 15, dex: 19, mag: 18, int: 11, spd: 18, vit: 12, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "abaoji", name: "アボキ", class: "nomad_m", female: false, lp: 10, str: 17, dex: 18, mag: 15, int: 13, spd: 16, vit: 15, skills: { sword: 0, greatsword: 0, axe: 1, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "modu", name: "ボクトツ", class: "nomad_m", female: false, lp: 11, str: 18, dex: 16, mag: 15, int: 12, spd: 17, vit: 14, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },

  // ノーマッド(女) (Nomad F)
  { id: "fatima", name: "ファティマ", class: "nomad_f", female: true, lp: 8, str: 15, dex: 18, mag: 18, int: 23, spd: 17, vit: 13, skills: { sword: 0, greatsword: 0, axe: 2, club: 2, spear: 0, shortsword: 0, bow: 2 } },
  { id: "besma", name: "ベスマ", class: "nomad_f", female: true, lp: 9, str: 16, dex: 17, mag: 18, int: 12, spd: 16, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "alia", name: "アリア", class: "nomad_f", female: true, lp: 9, str: 14, dex: 19, mag: 20, int: 10, spd: 16, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "mizra", name: "ミズラ", class: "nomad_f", female: true, lp: 10, str: 14, dex: 19, mag: 17, int: 13, spd: 18, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 2 } },
  { id: "azizah", name: "アズィーザ", class: "nomad_f", female: true, lp: 6, str: 14, dex: 18, mag: 18, int: 11, spd: 17, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "dunya", name: "ドニヤ", class: "nomad_f", female: true, lp: 10, str: 15, dex: 19, mag: 19, int: 13, spd: 16, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 2 } },
  { id: "nuzhat", name: "ノーズハトゥ", class: "nomad_f", female: true, lp: 11, str: 12, dex: 20, mag: 16, int: 11, spd: 19, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 1 } },
  { id: "shahrazad", name: "シャハラザード", class: "nomad_f", female: true, lp: 12, str: 14, dex: 20, mag: 17, int: 12, spd: 18, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 2 } },

    // ホーリーオーダー(男) (Crusader M)
  { id: "georg", name: "ゲオルグ", class: "crusader_m", female: false, lp: 14, str: 21, dex: 13, mag: 16, int: 10, spd: 11, vit: 18, skills: { sword: 5, greatsword: 0, axe: 5, club: 0, spear: 5, shortsword: 0, bow: 0 } },
  { id: "peter", name: "ピーター", class: "crusader_m", female: false, lp: 13, str: 20, dex: 14, mag: 15, int: 11, spd: 13, vit: 17, skills: { sword: 3, greatsword: 0, axe: 0, club: 0, spear: 3, shortsword: 0, bow: 0 } },
  { id: "paul", name: "ポール", class: "crusader_m", female: false, lp: 15, str: 22, dex: 12, mag: 15, int: 10, spd: 12, vit: 19, skills: { sword: 3, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "jacob", name: "ジェイコブ", class: "crusader_m", female: false, lp: 12, str: 21, dex: 13, mag: 15, int: 10, spd: 13, vit: 18, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "benedict", name: "ベネディクト", class: "crusader_m", female: false, lp: 13, str: 20, dex: 14, mag: 18, int: 10, spd: 11, vit: 17, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "ballantine", name: "バランタイン", class: "crusader_m", female: false, lp: 15, str: 22, dex: 13, mag: 17, int: 11, spd: 12, vit: 16, skills: { sword: 4, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "urban", name: "ウルバン", class: "crusader_m", female: false, lp: 12, str: 21, dex: 12, mag: 15, int: 10, spd: 14, vit: 17, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "christoph", name: "クリストフ", class: "crusader_m", female: false, lp: 14, str: 21, dex: 12, mag: 15, int: 10, spd: 12, vit: 20, skills: { sword: 3, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // ホーリーオーダー(女) (Crusader F)
  { id: "sophia", name: "ソフィア", class: "crusader_f", female: true, lp: 12, str: 12, dex: 11, mag: 24, int: 13, spd: 12, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "agatha", name: "アガタ", class: "crusader_f", female: true, lp: 11, str: 13, dex: 12, mag: 22, int: 13, spd: 12, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "monica", name: "モニカ", class: "crusader_f", female: true, lp: 8, str: 12, dex: 12, mag: 23, int: 13, spd: 11, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "gertrude", name: "ガートルード", class: "crusader_f", female: true, lp: 13, str: 14, dex: 11, mag: 22, int: 12, spd: 13, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "barbara", name: "バルバラ", class: "crusader_f", female: true, lp: 11, str: 13, dex: 10, mag: 22, int: 13, spd: 14, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "matilda", name: "マチルダ", class: "crusader_f", female: true, lp: 12, str: 14, dex: 12, mag: 21, int: 12, spd: 13, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "magdalena", name: "マグダレーナ", class: "crusader_f", female: true, lp: 14, str: 13, dex: 14, mag: 22, int: 12, spd: 11, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "maria", name: "マリア", class: "crusader_f", female: true, lp: 12, str: 13, dex: 11, mag: 23, int: 11, spd: 12, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },

  // ハンター (Hunter) ガダフムは本来小剣技能を持たないがシミュレーターの実用上仮の数値を与える
  { id: "hamba", name: "ハムバ", class: "hunter", female: false, lp: 10, str: 12, dex: 24, mag: 10, int: 12, spd: 14, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 1, shortsword: 0, bow: 1 } },
  { id: "kwawa", name: "クワワ", class: "hunter", female: false, lp: 12, str: 11, dex: 22, mag: 12, int: 17, spd: 13, vit: 16, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "mujug", name: "ムジュグ", class: "hunter", female: false, lp: 11, str: 13, dex: 24, mag: 11, int: 14, spd: 15, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "bai", name: "バイ", class: "hunter", female: false, lp: 8, str: 13, dex: 23, mag: 10, int: 14, spd: 13, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 3 } },
  { id: "osei", name: "オセイ", class: "hunter", female: false, lp: 9, str: 14, dex: 22, mag: 11, int: 21, spd: 14, vit: 16, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "langali", name: "ランガリ", class: "hunter", female: false, lp: 10, str: 15, dex: 21, mag: 11, int: 16, spd: 13, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 0, bow: 2 } },
  { id: "kechewa", name: "ケチェワ", class: "hunter", female: false, lp: 14, str: 12, dex: 24, mag: 11, int: 13, spd: 12, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 3 } },
  { id: "gadafum", name: "ガダフム", class: "hunter", female: false, lp: 12, str: 12, dex: 25, mag: 10, int: 14, spd: 14, vit: 14, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },

    // 海女 (Diver)
  { id: "natalie", name: "ナタリー", class: "diver", female: true, lp: 8, str: 15, dex: 16, mag: 18, int: 13, spd: 19, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "maria_diver", name: "マライア", class: "diver", female: true, lp: 6, str: 16, dex: 14, mag: 19, int: 14, spd: 18, vit: 19, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "janice", name: "ジャニス", class: "diver", female: true, lp: 7, str: 14, dex: 15, mag: 18, int: 11, spd: 19, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -4, shortsword: 0, bow: 0 } },
  { id: "olivia", name: "オリヴィア", class: "diver", female: true, lp: 6, str: 15, dex: 16, mag: 16, int: 12, spd: 18, vit: 18, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "kate", name: "ケイト", class: "diver", female: true, lp: 9, str: 14, dex: 17, mag: 18, int: 12, spd: 20, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "sarah", name: "サラ", class: "diver", female: true, lp: 8, str: 16, dex: 14, mag: 18, int: 13, spd: 17, vit: 18, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "debbie", name: "デビー", class: "diver", female: true, lp: 11, str: 17, dex: 15, mag: 17, int: 12, spd: 19, vit: 19, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -3, shortsword: 0, bow: 0 } },
  { id: "linda", name: "リンダ", class: "diver", female: true, lp: 8, str: 14, dex: 17, mag: 18, int: 22, spd: 18, vit: 17, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: -4, shortsword: 0, bow: 0 } },

  // 武装商船団 (Corsair)
  { id: "enrique", name: "エンリケ", class: "corsair", female: false, lp: 13, str: 17, dex: 16, mag: 12, int: 13, spd: 21, vit: 15, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "magellan", name: "マゼラン", class: "corsair", female: false, lp: 12, str: 18, dex: 14, mag: 13, int: 16, spd: 20, vit: 17, skills: { sword: 0, greatsword: 0, axe: 3, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "gama", name: "ガマ", class: "corsair", female: false, lp: 14, str: 17, dex: 15, mag: 12, int: 15, spd: 22, vit: 15, skills: { sword: 2, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "mahan", name: "マハン", class: "corsair", female: false, lp: 11, str: 17, dex: 17, mag: 11, int: 16, spd: 20, vit: 16, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 2 } },
  { id: "fischer", name: "フィッシャー", class: "corsair", female: false, lp: 13, str: 18, dex: 14, mag: 12, int: 20, spd: 20, vit: 17, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "tirpitz", name: "ティルピッツ", class: "corsair", female: false, lp: 9, str: 19, dex: 15, mag: 11, int: 14, spd: 21, vit: 16, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 2, bow: 0 } },
  { id: "tewa", name: "テイワ", class: "corsair", female: false, lp: 12, str: 16, dex: 18, mag: 11, int: 15, spd: 20, vit: 16, skills: { sword: 0, greatsword: 0, axe: 1, club: 0, spear: 0, shortsword: 0, bow: 1 } },
  { id: "drake", name: "ドレイク", class: "corsair", female: false, lp: 15, str: 18, dex: 16, mag: 10, int: 21, spd: 22, vit: 15, skills: { sword: 1, greatsword: 0, axe: 1, club: 0, spear: 0, shortsword: 0, bow: 1 } },

    // サイゴ族 (Saigo Clansman)
  { id: "erik", name: "エイリーク", class: "saigo_clansman", female: false, lp: 13, str: 18, dex: 14, mag: 12, int: 11, spd: 12, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "harfagr", name: "ハールファグル", class: "saigo_clansman", female: false, lp: 12, str: 19, dex: 13, mag: 13, int: 10, spd: 13, vit: 20, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "farnar", name: "パールナ", class: "saigo_clansman", female: false, lp: 14, str: 18, dex: 13, mag: 11, int: 10, spd: 14, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "arnbjorn", name: "アリンビョルン", class: "saigo_clansman", female: false, lp: 12, str: 17, dex: 14, mag: 12, int: 12, spd: 13, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: 3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "egil", name: "エギル", class: "saigo_clansman", female: false, lp: 14, str: 19, dex: 11, mag: 13, int: 11, spd: 15, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 0, bow: 0 } },
  { id: "olav", name: "オーラーヴ", class: "saigo_clansman", female: false, lp: 11, str: 17, dex: 13, mag: 11, int: 10, spd: 11, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: 2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sigurd", name: "シグルズ", class: "saigo_clansman", female: false, lp: 10, str: 16, dex: 14, mag: 13, int: 13, spd: 12, vit: 20, skills: { sword: 0, greatsword: 0, axe: 0, club: 3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "snorri", name: "スノリ", class: "saigo_clansman", female: false, lp: 12, str: 18, dex: 12, mag: 11, int: 12, spd: 14, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 5, spear: 0, shortsword: 0, bow: 0 } },

  // 格闘家 (Martial Artist)
  { id: "karl", name: "カール", class: "martial_artist", female: false, lp: 16, str: 17, dex: 14, mag: 11, int: 12, spd: 14, vit: 23, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "fritz", name: "フリッツ", class: "martial_artist", female: false, lp: 14, str: 19, dex: 11, mag: 10, int: 11, spd: 15, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "dynamite", name: "ダイナマイト", class: "martial_artist", female: false, lp: 28, str: 18, dex: 12, mag: 10, int: 13, spd: 16, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "terry", name: "テリー", class: "martial_artist", female: false, lp: 13, str: 17, dex: 13, mag: 11, int: 12, spd: 14, vit: 23, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "bruiser", name: "ブルーザー", class: "martial_artist", female: false, lp: 14, str: 19, dex: 11, mag: 10, int: 10, spd: 15, vit: 24, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "vader", name: "ベイダー", class: "martial_artist", female: false, lp: 16, str: 23, dex: 10, mag: 10, int: 10, spd: 10, vit: 25, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "hase", name: "ハセ", class: "martial_artist", female: false, lp: 19, str: 17, dex: 13, mag: 11, int: 11, spd: 16, vit: 23, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "liger", name: "ライガー", class: "martial_artist", female: false, lp: 13, str: 18, dex: 14, mag: 10, int: 11, spd: 18, vit: 19, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

    // シティシーフ(男) (Vagabond M)
  { id: "sparrow", name: "スパロー", class: "vagabond_m", female: false, lp: 12, str: 15, dex: 19, mag: 12, int: 11, spd: 19, vit: 15, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 1 } },
  { id: "crow", name: "クロウ", class: "vagabond_m", female: false, lp: 9, str: 16, dex: 18, mag: 13, int: 12, spd: 21, vit: 14, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "robin", name: "ロビン", class: "vagabond_m", female: false, lp: 13, str: 15, dex: 19, mag: 13, int: 11, spd: 19, vit: 15, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 0 } },
  { id: "pigeon", name: "ピジョン", class: "vagabond_m", female: false, lp: 11, str: 16, dex: 18, mag: 11, int: 13, spd: 20, vit: 16, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "starling", name: "スターリング", class: "vagabond_m", female: false, lp: 10, str: 17, dex: 18, mag: 11, int: 23, spd: 19, vit: 14, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "swift", name: "スイフト", class: "vagabond_m", female: false, lp: 8, str: 16, dex: 17, mag: 12, int: 16, spd: 20, vit: 15, skills: { sword: 1, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "thrush", name: "スラッシュ", class: "vagabond_m", female: false, lp: 7, str: 16, dex: 18, mag: 14, int: 15, spd: 19, vit: 14, skills: { sword: 2, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -5, bow: 0 } },
  { id: "falcon", name: "ファルコン", class: "vagabond_m", female: false, lp: 10, str: 15, dex: 17, mag: 13, int: 12, spd: 21, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // シティシーフ(女) (Vagabond F)
  { id: "cat", name: "キャット", class: "vagabond_f", female: true, lp: 9, str: 15, dex: 18, mag: 13, int: 24, spd: 22, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "beaver", name: "ビーバー", class: "vagabond_f", female: true, lp: 11, str: 13, dex: 18, mag: 15, int: 11, spd: 19, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 2, bow: 0 } },
  { id: "badger", name: "バジャー", class: "vagabond_f", female: true, lp: 8, str: 13, dex: 17, mag: 16, int: 15, spd: 18, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "mouse", name: "マウス", class: "vagabond_f", female: true, lp: 9, str: 13, dex: 18, mag: 17, int: 12, spd: 18, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "rabbit", name: "ラビット", class: "vagabond_f", female: true, lp: 7, str: 14, dex: 17, mag: 13, int: 23, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 3, bow: 0 } },
  { id: "ferret", name: "フェレット", class: "vagabond_f", female: true, lp: 9, str: 15, dex: 18, mag: 14, int: 16, spd: 19, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "weasel", name: "ウィーゼル", class: "vagabond_f", female: true, lp: 6, str: 13, dex: 18, mag: 15, int: 18, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "fox", name: "フォックス", class: "vagabond_f", female: true, lp: 8, str: 13, dex: 20, mag: 16, int: 15, spd: 19, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 2, bow: 0 } },

  // サラマンダー (Salamander)
  { id: "kelut", name: "ケルート", class: "salamander", female: false, lp: 13, str: 22, dex: 10, mag: 18, int: 13, spd: 11, vit: 20, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "tambora", name: "タンボラ", class: "salamander", female: false, lp: 12, str: 23, dex: 11, mag: 19, int: 12, spd: 10, vit: 21, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "galunggung", name: "ガルンガン", class: "salamander", female: false, lp: 11, str: 22, dex: 10, mag: 18, int: 11, spd: 12, vit: 21, skills: { sword: 0, greatsword: 0, axe: 3, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "awu", name: "アウ", class: "salamander", female: false, lp: 14, str: 24, dex: 12, mag: 17, int: 12, spd: 11, vit: 20, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "merapi", name: "メラピ", class: "salamander", female: false, lp: 12, str: 21, dex: 11, mag: 16, int: 13, spd: 10, vit: 22, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 2, shortsword: 0, bow: 0 } },
  { id: "agung", name: "アグン", class: "salamander", female: false, lp: 13, str: 22, dex: 10, mag: 17, int: 16, spd: 12, vit: 21, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "soputan", name: "ソプタン", class: "salamander", female: false, lp: 11, str: 21, dex: 11, mag: 19, int: 11, spd: 12, vit: 22, skills: { sword: 0, greatsword: 0, axe: 2, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "papandayan", name: "パパンダヤン", class: "salamander", female: false, lp: 14, str: 21, dex: 10, mag: 18, int: 12, spd: 14, vit: 21, skills: { sword: 0, greatsword: 0, axe: 3, club: 0, spear: 0, shortsword: 0, bow: 0 } },

  // モール (Mole)
  { id: "cielo", name: "シエロ", class: "mole", female: false, lp: 12, str: 10, dex: 21, mag: 18, int: 14, spd: 11, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 3, bow: 0 } },
  { id: "lego", name: "レゴ", class: "mole", female: false, lp: 13, str: 12, dex: 22, mag: 19, int: 15, spd: 10, vit: 20, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "cherno", name: "チェルノ", class: "mole", female: false, lp: 15, str: 11, dex: 21, mag: 18, int: 13, spd: 12, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 1, spear: 0, shortsword: 1, bow: 0 } },
  { id: "podo", name: "ポド", class: "mole", female: false, lp: 12, str: 10, dex: 22, mag: 17, int: 12, spd: 11, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "rato", name: "ラト", class: "mole", female: false, lp: 14, str: 11, dex: 20, mag: 20, int: 11, spd: 11, vit: 22, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 2, bow: 0 } },
  { id: "grai", name: "グライ", class: "mole", female: false, lp: 11, str: 12, dex: 22, mag: 17, int: 12, spd: 12, vit: 20, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "barti", name: "バーティ", class: "mole", female: false, lp: 13, str: 10, dex: 21, mag: 16, int: 19, spd: 11, vit: 23, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 0 } },
  { id: "bruni", name: "ブルニ", class: "mole", female: false, lp: 12, str: 11, dex: 23, mag: 18, int: 14, spd: 12, vit: 21, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 2, bow: 0 } },

  // ネレイド (Nereid)
  { id: "tethys", name: "テティス", class: "nereid", female: true, lp: 8, str: 10, dex: 22, mag: 19, int: 14, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "pelusa", name: "ペルーサ", class: "nereid", female: true, lp: 9, str: 10, dex: 21, mag: 17, int: 13, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "lysianassa", name: "リューシアナッサ", class: "nereid", female: true, lp: 9, str: 10, dex: 23, mag: 18, int: 15, spd: 22, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "melite", name: "メリテー", class: "nereid", female: true, lp: 7, str: 10, dex: 22, mag: 17, int: 13, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "amphitrite", name: "アムピトリーテ", class: "nereid", female: true, lp: 10, str: 10, dex: 21, mag: 20, int: 14, spd: 23, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "nausithoe", name: "ナウシトエ", class: "nereid", female: true, lp: 9, str: 10, dex: 25, mag: 17, int: 13, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -2, spear: 0, shortsword: 0, bow: 0 } },
  { id: "sao", name: "サオー", class: "nereid", female: true, lp: 7, str: 10, dex: 21, mag: 18, int: 14, spd: 22, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "galatea", name: "ガラテイア", class: "nereid", female: true, lp: 9, str: 10, dex: 24, mag: 19, int: 18, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: -1, spear: 0, shortsword: 0, bow: 0 } },

  // イーリス (Iris)
  { id: "windy", name: "ウィンディ", class: "iris", female: true, lp: 7, str: 10, dex: 17, mag: 21, int: 13, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "claudia", name: "クラウディア", class: "iris", female: true, lp: 6, str: 10, dex: 18, mag: 21, int: 12, spd: 24, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -2 } },
  { id: "skyia", name: "スカイア", class: "iris", female: true, lp: 8, str: 10, dex: 19, mag: 24, int: 11, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "breezia", name: "ブレズィア", class: "iris", female: true, lp: 7, str: 10, dex: 17, mag: 23, int: 13, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -3 } },
  { id: "gale", name: "ゲイル", class: "iris", female: true, lp: 6, str: 10, dex: 18, mag: 23, int: 15, spd: 22, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: -1 } },
  { id: "aere", name: "エア", class: "iris", female: true, lp: 8, str: 10, dex: 17, mag: 24, int: 12, spd: 21, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "stormy", name: "ストーミー", class: "iris", female: true, lp: 7, str: 10, dex: 19, mag: 24, int: 15, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "nadir", name: "ナディール", class: "iris", female: true, lp: 9, str: 10, dex: 20, mag: 23, int: 13, spd: 23, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

    // 忍者 (Ninja)
  { id: "azami", name: "アザミ", class: "ninja", female: true, lp: 9, str: 19, dex: 16, mag: 14, int: 14, spd: 20, vit: 12, skills: { sword: 0, greatsword: 4, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "shion", name: "シオン", class: "ninja", female: true, lp: 11, str: 17, dex: 20, mag: 13, int: 11, spd: 21, vit: 13, skills: { sword: 0, greatsword: 5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 5 } },
  { id: "tsubaki", name: "ツバキ", class: "ninja", female: true, lp: 11, str: 19, dex: 20, mag: 10, int: 18, spd: 21, vit: 10, skills: { sword: 0, greatsword: -5, axe: 4, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "nazuna", name: "ナズナ", class: "ninja", female: true, lp: 7, str: 20, dex: 20, mag: 16, int: 10, spd: 22, vit: 13, skills: { sword: 0, greatsword: 5, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "fuyou", name: "フヨウ", class: "ninja", female: true, lp: 8, str: 21, dex: 22, mag: 14, int: 11, spd: 22, vit: 10, skills: { sword: 0, greatsword: -5, axe: 5, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "mizuki", name: "ミズキ", class: "ninja", female: true, lp: 13, str: 17, dex: 15, mag: 18, int: 12, spd: 19, vit: 15, skills: { sword: 0, greatsword: 2, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "momiji", name: "モミジ", class: "ninja", female: true, lp: 10, str: 18, dex: 17, mag: 15, int: 13, spd: 20, vit: 13, skills: { sword: 0, greatsword: 3, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },
  { id: "yukino", name: "ユキノ", class: "ninja", female: true, lp: 10, str: 18, dex: 17, mag: 16, int: 11, spd: 22, vit: 11, skills: { sword: 0, greatsword: 2, axe: 0, club: 0, spear: 0, shortsword: 0, bow: 0 } },

    // 陰陽師 (Diviner)
  { id: "seimei", name: "セイメイ", class: "diviner", female: false, lp: 9, str: 13, dex: 20, mag: 23, int: 23, spd: 20, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 1, bow: 1 } },
  { id: "makibi", name: "マキビ", class: "diviner", female: false, lp: 11, str: 12, dex: 15, mag: 19, int: 22, spd: 15, vit: 12, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -1, bow: 0 } },
  { id: "tadayuki", name: "タダユキ", class: "diviner", female: false, lp: 10, str: 10, dex: 19, mag: 18, int: 18, spd: 20, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -1, bow: 0 } },
  { id: "yasuchika", name: "ヤスチカ", class: "diviner", female: false, lp: 12, str: 13, dex: 15, mag: 21, int: 19, spd: 16, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -2, bow: 0 } },
  { id: "yoshihira", name: "ヨシヒラ", class: "diviner", female: false, lp: 10, str: 11, dex: 18, mag: 20, int: 19, spd: 18, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -2, bow: 0 } },
  { id: "kawahito", name: "カワヒト", class: "diviner", female: false, lp: 9, str: 10, dex: 16, mag: 22, int: 20, spd: 17, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -2, bow: 0 } },
  { id: "douman", name: "ドウマン", class: "diviner", female: false, lp: 6, str: 10, dex: 10, mag: 25, int: 25, spd: 22, vit: 10, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -1, bow: 0 } },
  { id: "nakamaro", name: "ナカマロ", class: "diviner", female: false, lp: 9, str: 10, dex: 18, mag: 20, int: 20, spd: 17, vit: 11, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: -2, bow: 0 } },

  // 踊り子 (Dancer)
  { id: "licorice", name: "リコリス", class: "dancer", female: true, lp: 8, str: 14, dex: 23, mag: 19, int: 16, spd: 22, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 4, bow: 1 } },
  { id: "danio", name: "ダニオ", class: "dancer", female: true, lp: 10, str: 15, dex: 22, mag: 17, int: 15, spd: 25, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 3, bow: 2 } },
  { id: "loricaria", name: "ロリカリア", class: "dancer", female: true, lp: 9, str: 12, dex: 24, mag: 19, int: 17, spd: 23, vit: 13, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 5, bow: 0 } },
  { id: "ramirezi", name: "ラミレジィ", class: "dancer", female: true, lp: 11, str: 14, dex: 21, mag: 18, int: 15, spd: 21, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 1, shortsword: 4, bow: 0 } },
  { id: "molly", name: "モーリー", class: "dancer", female: true, lp: 12, str: 15, dex: 20, mag: 20, int: 19, spd: 24, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 4, bow: 0 } },
  { id: "tetra", name: "テトラ", class: "dancer", female: true, lp: 9, str: 12, dex: 25, mag: 18, int: 18, spd: 22, vit: 15, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 2, shortsword: 3, bow: 1 } },
  { id: "pleco", name: "プレコ", class: "dancer", female: true, lp: 11, str: 14, dex: 22, mag: 20, int: 20, spd: 23, vit: 14, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 4, bow: 0 } },
  { id: "ulysses_dancer", name: "ユリシス", class: "dancer", female: true, lp: 10, str: 15, dex: 23, mag: 19, int: 19, spd: 21, vit: 16, skills: { sword: 0, greatsword: 0, axe: 0, club: 0, spear: 0, shortsword: 5, bow: 0 } },

  // 帝国鍛冶職人 (Imperial Blacksmith)
  { id: "frosty", name: "フロスティ", class: "imperial_blacksmith", female: true, lp: 13, str: 20, dex: 18, mag: 12, int: 10, spd: 15, vit: 17, skills: { sword: 0, greatsword: 0, axe: 2, club: 5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "regin", name: "レギン", class: "imperial_blacksmith", female: true, lp: 12, str: 21, dex: 19, mag: 13, int: 11, spd: 14, vit: 18, skills: { sword: 0, greatsword: 0, axe: 1, club: 4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "brokkr", name: "ブロック", class: "imperial_blacksmith", female: true, lp: 14, str: 19, dex: 21, mag: 11, int: 9, spd: 16, vit: 16, skills: { sword: 0, greatsword: 0, axe: 3, club: 3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "fearal", name: "フィアラル", class: "imperial_blacksmith", female: true, lp: 12, str: 23, dex: 17, mag: 14, int: 12, spd: 13, vit: 17, skills: { sword: 0, greatsword: 0, axe: 4, club: 3, spear: 0, shortsword: 0, bow: 0 } },
  { id: "virvil", name: "ヴィルヴィル", class: "imperial_blacksmith", female: true, lp: 13, str: 21, dex: 18, mag: 10, int: 8, spd: 14, vit: 16, skills: { sword: 0, greatsword: 0, axe: 2, club: 5, spear: 0, shortsword: 0, bow: 0 } },
  { id: "eitri", name: "エイトリ", class: "imperial_blacksmith", female: true, lp: 11, str: 22, dex: 20, mag: 12, int: 9, spd: 15, vit: 18, skills: { sword: 0, greatsword: 0, axe: 3, club: 4, spear: 0, shortsword: 0, bow: 0 } },
  { id: "fafnir", name: "ファフニール", class: "imperial_blacksmith", female: true, lp: 14, str: 20, dex: 19, mag: 13, int: 10, spd: 16, vit: 19, skills: { sword: 0, greatsword: 0, axe: 2, club: 6, spear: 0, shortsword: 0, bow: 0 } },
  { id: "andvari", name: "アンドヴァリ", class: "imperial_blacksmith", female: true, lp: 12, str: 23, dex: 17, mag: 12, int: 11, spd: 14, vit: 17, skills: { sword: 0, greatsword: 0, axe: 4, club: 3, spear: 0, shortsword: 0, bow: 0 } }
];

export const CLASS_ABILITIES = {
  final_emperor: { id: "ability_slot_plus1", name: "アビリティ+1", desc: "アビリティ装備枠+1" },
  heavy_infantry: { id: "auto_parry", name: "オートパリイ", desc: "剣装備時40%でパリイ" },
  light_infantry_m: { id: "weight_purge", name: "ウェイトパージ", desc: "防具の装備重量0" },
  light_infantry_f: { id: "quick_turn", name: "クイックターン", desc: "70%でターン最速行動" },
  ranger_m: { id: "extension", name: "エクステンション", desc: "状態異常・デバフ2T延長" },
  ranger_f: { id: "disrupt_strategy", name: "かく乱作戦", desc: "状態異常付与率1.5倍" },
  court_mage_m: { id: "post_battle_bp_recovery", name: "バトル後BP回復", desc: "バトル勝利後BP3%回復" },
  court_mage_f: { id: "spell_bp_saver", name: "術消費BP減", desc: "術の消費BPを20%軽減" },
  mercenary_m: { id: "max_hp_up", name: "最大HPアップ", desc: "最大HP30%アップ" },
  mercenary_f: { id: "max_bp_up", name: "最大BPアップ", desc: "最大BP20%アップ" },
  freelance_mage_m: { id: "bp_charge", name: "BPチャージ", desc: "通常攻撃命中時BP10%回復" },
  freelance_mage_f: { id: "per_turn_bp_recovery", name: "毎ターンBP回復", desc: "自分の行動順にBP2%回復" },
  imperial_guard_m: { id: "critical", name: "クリティカル", desc: "命中時20%でクリティカル" },
  imperial_guard_f: { id: "damage_nullifier", name: "ダメージカット", desc: "被弾時20%でダメージ無効" },
  strategist: { id: "spell_mastery", name: "攻撃術の心得", desc: "術ダメージ10%アップ" },
  levante_guard: { id: "tech_bp_saver", name: "技消費BP減", desc: "技の消費BPを20%軽減" },
  desert_guard: { id: "provoke", name: "挑発の構え", desc: "防御・構え中狙われ率アップ" },
  amazon: { id: "full_hp_damage_boost", name: "ファインアタック", desc: "HP満タン時ダメージ20%アップ" },
  hunter: { id: "first_strike", name: "先手必勝", desc: "戦闘開始時行動順最初" },
  nomad_m: { id: "aoe_healing", name: "傷薬全体化", desc: "道具使用時パーティ全体に効果" },
  nomad_f: { id: "herbal_knowledge", name: "薬草の知識", desc: "道具回復量5倍" },
  crusader_m: { id: "damage_converter", name: "ダメージコンバーター", desc: "被弾時連携ゲージ+5" },
  crusader_f: { id: "healing_spell_mastery", name: "回復術の心得", desc: "術による回復量20%アップ" },
  diver: { id: "per_turn_hp_recovery", name: "毎ターンHP回復", desc: "自分の行動順にHP25%回復" },
  corsair: { id: "overdrive_gauge_boost", name: "連携ゲージアップ", desc: "弱点時連携ゲージ上昇+50%" },
  saigo_clansman: { id: "survive", name: "サヴァイブ", desc: "HP30%以上で致死ダメージをHP1で耐える" },
  martial_artist: { id: "tech_mastery", name: "攻撃技の心得", desc: "技ダメージ10%アップ" },
  vagabond_m: { id: "steal", name: "スティール", desc: "近接攻撃時15%で盗む" },
  vagabond_f: { id: "canny_cat", name: "抜け目ない子ネコ", desc: "ドロップ数2倍" },
  salamander: { id: "pyrology_blessing", name: "火神の恩寵", desc: "火ダメージ無効・火地相で自動回復" },
  mole: { id: "terrology_blessing", name: "地神の恩寵", desc: "地ダメージ無効・地地相で自動回復" },
  nereid: { id: "hydrology_blessing", name: "水神の恩寵", desc: "水ダメージ無効・水地相で自動回復" },
  iris: { id: "aerology_blessing", name: "風神の恩寵", desc: "風ダメージ無効・風地相で自動回復" },
  ninja: { id: "weak_point_exploiter", name: "ウィークヒッター", desc: "弱点攻撃後ダメージ20%増加" },
  diviner: { id: "umbrology_blessing", name: "冥神の恩寵", desc: "冥ダメージ無効・冥地相で自動回復" },
  dancer: { id: "cashback", name: "キャッシュバック", desc: "連携消費ゲージの20%返還" },
  imperial_blacksmith: { id: "gear_performance_boost", name: "装備性能アップ", desc: "武器攻撃力・防具防御力・盾ガード率10%アップ" }
};

export const SPECIAL_ABILITIES = [
  { id: "giant_killer", name: "ジャイアントキラー", desc: "ボス戦で全基礎能力+5", selectable: true },
  { id: "all_stats_1", name: "全基礎能力+1", desc: "全基礎能力+1", selectable: true },
  { id: "aggro_up", name: "狙われ率アップ", desc: "敵に狙われやすくなる", selectable: true },
  { id: "aggro_down", name: "狙われ率ダウン", desc: "敵に狙われにくくなる", selectable: true },
  { id: "hiraga_search", name: "ヒラガサーチ", desc: "バトル開始時にランダムで1つ敵の弱点が判明する", selectable: false },
  { id: "poker_face", name: "ポーカーフェイス", desc: "状態異常とデバフが付与されなくなる", selectable: true },
  { id: "immortal", name: "不老不死", desc: "戦闘不能時にLPを消費しなくなる", selectable: true },
  { id: "counter_boost", name: "カウンター強化", desc: "カウンター系の技の発動率が50%上昇", selectable: true },
  { id: "united_attack_damage_boost", name: "連携ダメージ1.5倍", desc: "連携参加時に参加者全員の与ダメージ50%上昇", selectable: false },
  { id: "phoenix_blessing", name: "不死鳥の加護", desc: "戦闘開始時からリヴァイヴァ状態", selectable: false },
  { id: "overheal", name: "回復限界突破", desc: "回復時に最大HPを超えて回復する", selectable: false },
  { id: "united_attack_freebie", name: "たまに連携消費なし", desc: "連携参加時に20%の確率で連携ゲージを消費しない", selectable: false },
  { id: "closer", name: "クローザー", desc: "敵のHPが30%以下の時に与ダメージ15%上昇", selectable: false },
  { id: "hide_stance", name: "ハイドスタンス", desc: "敵に直接狙われなくなる", selectable: false },
  { id: "all_weak", name: "オールウィーク", desc: "クリティカル以外のすべての攻撃が弱点ダメージになる", selectable: false },
  { id: "finishing_blow", name: "トドメの一撃", desc: "敵にトドメを刺すと連携ゲージが20上昇", selectable: false },
  { id: "united_attack_charger", name: "連携チャージャー", desc: "バトル開始時に連携ゲージが50得られる", selectable: false }
];

export function getInnateAbility(char) {
  return CLASS_ABILITIES[char.class];
}