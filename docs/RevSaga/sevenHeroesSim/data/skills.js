export const WEAPON_SKILLS = {
  sword: [
    // === 通常習得・閃き技 ===
    { id: "parry", name: "パリイ", bp: 0, power: 0, rnd: 0, count: 1, range: "self", isCounter: true, counterRate: 0.8, counterAttack: false, playable: true },
    { id: "stun_slash", name: "なぎ払い", bp: 2, power: 10, rnd: 5, count: 1, range: "melee", status: "stun" },
    { id: "double_cut", name: "二段斬り", bp: 3, power: 8, rnd: 5, count: 2, range: "melee" },
    { id: "cross_cut", name: "十文字斬り", bp: 6, power: 8, rnd: 4, count: 2, attr: "cosmology", range: "melee", critTarget: "undead" },
    { id: "mince", name: "みじん斬り", bp: 5, power: 4, rnd: 50, rndMin: -90, count: 5, range: "melee" },
    { id: "fillet", name: "短冊斬り", bp: 11, power: 6, rnd: 5, count: 4, range: "melee" },
    { id: "slice", name: "線斬り", bp: 14, power: 7, rnd: 4, count: 4, range: "melee", playable: true },
    { id: "airwave", name: "空圧波", bp: 8, power: 0, rnd: 0, count: 1, range: "melee", percentHpDmg: 0.5 },
    { id: "mach_blade", name: "音速剣", bp: 9, power: 22, rnd: 5, count: 1, attr: "aerology", range: "ranged", playable: true },
    { id: "prism_blade", name: "光速剣", bp: 18, power: 30, rnd: 5, count: 1, range: "ranged" },
    { id: "whirlwind", name: "つむじ風", bp: 12, power: 20, rnd: 5, count: 1, attr: "aerology", range: "ranged", area: "col" },
    { id: "vacuum_slash", name: "真空斬り", bp: 18, power: 25, rnd: 5, count: 1, attr: "aerology", range: "ranged", area: "col", playable: true },
    { id: "mirage_blade", name: "残像剣", bp: 20, power: 21, rnd: 5, count: 1, range: "ranged", area: "all" },
    { id: "still_blade", name: "不動剣", bp: 24, power: 42, rnd: 5, count: 1, attr: "pyrology", range: "ranged", delayTurn: true, playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "swarm", name: "スウォーム", bp: 12, power: 12, rnd: 5, count: 1, range: "ranged", area: "all", isWeaponSkill: true },
    { id: "moonfall_slash", name: "落月破斬", bp: 3, power: 14, rnd: 5, count: 1, attr: "umbrology", range: "ranged", isWeaponSkill: true },
    { id: "suction", name: "サクション", bp: 7, power: 10, rnd: 5, count: 1, attr: "umbrology", range: "ranged", drainHp: true, isWeaponSkill: true },
    { id: "fission", name: "分子分解", bp: 9, power: 0, rnd: 0, count: 1, range: "ranged", instantDeath: true, isWeaponSkill: true },
    { id: "prominence_slash", name: "プロミネンス斬", bp: 10, power: 24, rnd: 5, count: 1, attr: "pyrology", range: "melee", isWeaponSkill: true },
    { id: "windwolf_blade", name: "風狼剣", bp: 5, power: 18, rnd: 5, count: 1, attr: "aerology", range: "ranged", isWeaponSkill: true },
    { id: "dragonfang_blade", name: "咬竜剣", bp: 15, power: 29, rnd: 5, count: 1, attr: "hydrology", range: "ranged", isWeaponSkill: true },
    { id: "fujin_sword", name: "風神剣", bp: 0, power: 10, rnd: 5, count: 1, attr: "aerology", range: "melee", isWeaponSkill: true },
    { id: "cyclone", name: "カマイタチ", bp: 9, power: 15, rnd: 5, count: 1, attr: "aerology", range: "ranged", area: "row", isWeaponSkill: true },
    { id: "lightning_slash", name: "稲妻斬り", bp: 7, power: 19, rnd: 5, count: 1, attr: "aerology", range: "melee", status: "paralyze", isWeaponSkill: true },
    { id: "final_strike", name: "ファイナルストライク", bp: 1, power: 36, rnd: 0, count: 1, attr: "pyrology", range: "ranged", area: "circle_large", breaksWeapon: true, isWeaponSkill: true },
    { id: "rosario_impale", name: "ロザリオインペール", bp: 30, power: 46, rnd: 5, count: 1, attr: "cosmology", range: "melee", critTarget: "undead", isWeaponSkill: true }
  ],
  greatsword: [
    // === 通常習得・閃き技 ===
    { id: "deflect", name: "ディフレクト", bp: 0, power: 0, rnd: 0, count: 1, range: "self", isCounter: true, counterRate: 0.7, counterAttack: false },
    { id: "hard_slash", name: "巻き打ち", bp: 4, power: 14, rnd: 5, count: 1, range: "melee" },
    { id: "blunt_strike", name: "みね打ち", bp: 1, power: 0, rnd: 0, count: 1, range: "melee", status: "paralyze" },
    { id: "smash", name: "強撃", bp: 6, power: 19, rnd: 30, count: 1, range: "melee" },
    { id: "vertical_strike", name: "切り落とし", bp: 10, power: 22, rnd: 5, count: 1, range: "melee", status: "stun" },
    { id: "swallow_reversal", name: "ツバメ返し", bp: 21, power: 15, rnd: 10, count: 2, attr: "aerology", range: "melee", status: "stun" },
    { id: "waterfowl_blade", name: "水鳥剣", bp: 14, power: 17, rnd: 5, count: 1, attr: "hydrology", range: "melee", area: "row" },
    { id: "empty_blade", name: "無無剣", bp: 11, power: 26, rnd: 30, count: 1, attr: "umbrology", range: "melee", area: "random", playable: true },
    { id: "flowing_slash", name: "流し斬り", bp: 16, power: 23, rnd: 5, count: 1, range: "melee", debuff: "str" },
    { id: "still_stream", name: "清流剣", bp: 19, power: 26, rnd: 5, count: 1, attr: "hydrology", range: "melee" },
    { id: "scattered_petals", name: "乱れ雪月花", bp: 25, power: 42, rnd: 10, count: 1, attr: "hydrology", range: "melee", playable: true },
    { id: "dark_blade", name: "無明剣", bp: 28, power: 44, rnd: 4, count: 1, attr: "umbrology", range: "melee", playable: true },
    { id: "life_blade", name: "活人剣", bp: 20, power: 0, rnd: 0, count: 1, range: "self", fleeEnemy: true },

    // === 武器固有技（閃き難度0） ===
    { id: "moonfall_slash_gs", name: "落月破斬", bp: 3, power: 14, rnd: 5, count: 1, attr: "umbrology", range: "ranged", isWeaponSkill: true },
    { id: "exorcism_blade", name: "退魔神剣", bp: 12, power: 15, rnd: 5, count: 1, range: "ranged", area: "all", targetOnly: ["demon", "undead"], isWeaponSkill: true },
    { id: "jolting_slash", name: "雷殺斬", bp: 9, power: 21, rnd: 5, count: 1, attr: "aerology", range: "melee", isWeaponSkill: true },
    { id: "dancing_sword", name: "ダンシングソード", bp: 11, power: 24, rnd: 5, count: 1, range: "ranged", isWeaponSkill: true },
    { id: "pesticide_blade", name: "殺虫剣", bp: 8, power: 18, rnd: 5, count: 1, range: "melee", critTarget: "insect", isWeaponSkill: true },
    { id: "killing_blade", name: "殺人剣", bp: 13, power: 21, rnd: 5, count: 1, range: "melee", critTarget: "human", instantDeath: true, isWeaponSkill: true },
    { id: "holy_light", name: "聖光", bp: 14, power: 20, rnd: 5, count: 1, attr: "cosmology", range: "ranged", area: "all", critTargetOnly: "undead", isWeaponSkill: true },
    { id: "lunar_blade", name: "月影", bp: 18, power: 15, rnd: 5, count: 1, attr: "umbrology", range: "ranged", area: "all", isWeaponSkill: true },
    { id: "surging_slice", name: "一刀両断", bp: 20, power: 32, rnd: 5, count: 1, range: "melee", instantDeath: true, isWeaponSkill: true },
    { id: "life_sprinkler", name: "無月散水", bp: 34, power: 51, rnd: 10, count: 1, range: "melee", isWeaponSkill: true }
  ],
  axe: [
    // === 通常習得・閃き技 ===
    { id: "throw_axe", name: "トマホーク", bp: 2, power: 12, rnd: 5, count: 1, range: "ranged" },
    { id: "axe_bomber", name: "アクスボンバー", bp: 6, power: 18, rnd: 5, count: 1, attr: "pyrology", range: "melee", playable: true },
    { id: "yo_yo", name: "ヨーヨー", bp: 5, power: 7, rnd: 30, count: 4, range: "ranged", multiHitByLevel: true, playable: true },
    { id: "cut_timber", name: "大木断", bp: 7, power: 20, rnd: 5, count: 1, range: "melee", critTarget: "plant" },
    { id: "time_lapse", name: "一人時間差", bp: 9, power: 22, rnd: 5, count: 1, range: "melee" },
    { id: "treecleaver", name: "マキ割りスペシャル", bp: 13, power: 29, rnd: 5, count: 1, range: "melee", critTarget: "plant" },
    { id: "rolling_slash", name: "ブレードロール", bp: 18, power: 26, rnd: 5, count: 1, range: "melee", area: "circle_medium", playable: true },
    { id: "dimensional_break", name: "次元断", bp: 17, power: 0, rnd: 0, count: 1, range: "ranged", area: "all", instantDeath: true },
    { id: "reverse_delta", name: "高速ナブラ", bp: 20, power: 33, rnd: 5, count: 1, range: "melee" },
    { id: "sky_drive", name: "スカイドライブ", bp: 24, power: 39, rnd: 20, count: 1, attr: "aerology", range: "ranged", playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "feather_seal", name: "フェザーシール", bp: 5, power: 0, rnd: 0, count: 1, range: "self", stealth: true, isWeaponSkill: true },
    { id: "lightning_boomerang", name: "電光ブーメラン", bp: 4, power: 17, rnd: 5, count: 1, attr: "aerology", range: "ranged", status: "paralyze", isWeaponSkill: true },
    { id: "dance_of_death", name: "死の舞い", bp: 14, power: 0, rnd: 0, count: 1, range: "ranged", area: "all", instantDeath: true, isWeaponSkill: true },
    { id: "phantom_chivalry", name: "幻体戦士法", bp: 28, power: 0, rnd: 0, count: 1, range: "self", phantom: true, isWeaponSkill: true },
    { id: "destruction", name: "デストラクション", bp: 22, power: 33, rnd: 5, count: 1, attr: "terrology", range: "ranged", area: "circle_medium", isWeaponSkill: true },
    { id: "four_seasons", name: "富岳八景", bp: 31, power: 48, rnd: 30, count: 1, attr: "cosmology", range: "melee", isWeaponSkill: true }
  ],
  club: [
    // === 通常習得・閃き技 ===
    { id: "spin_thrust", name: "返し突き", bp: 3, power: 14, rnd: 5, count: 1, range: "melee" },
    { id: "head_blow", name: "脳天割り", bp: 5, power: 16, rnd: 5, count: 1, range: "melee", status: "sleep" },
    { id: "twinstrike", name: "ダブルヒット", bp: 8, power: 11, rnd: 5, count: 2, range: "melee" },
    { id: "bonecrusher", name: "骨砕き", bp: 9, power: 18, rnd: 5, count: 1, range: "melee", debuff: "str", playable: true },
    { id: "rock_splitter", name: "削岩撃", bp: 10, power: 6, rnd: 5, count: 4, attr: "terrology", range: "melee", playable: true },
    { id: "fissure_strike", name: "地裂撃", bp: 12, power: 18, rnd: 5, count: 1, attr: "terrology", range: "ranged", area: "col", status: "stun", groundOnly: true },
    { id: "grand_slam", name: "グランドスラム", bp: 18, power: 20, rnd: 5, count: 1, attr: "terrology", range: "ranged", area: "all", delayTurn: true, groundOnly: true },
    { id: "ozone_beat", name: "オゾンビート", bp: 7, power: 21, rnd: 5, count: 1, attr: "aerology", range: "melee", playable: true },
    { id: "full_flat", name: "フルフラット", bp: 14, power: 26, rnd: 5, count: 1, range: "melee", instantDeath: true },
    { id: "nutcracker", name: "かめごうら割り", bp: 21, power: 33, rnd: 5, count: 1, range: "melee", defDown: true, playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "hunters_fury", name: "ウェアバスター", bp: 4, power: 17, rnd: 5, count: 1, range: "melee", critTarget: "therianthrope", isWeaponSkill: true },
    { id: "halt", name: "動くな！", bp: 6, power: 0, rnd: 0, count: 1, range: "ranged", area: "all", status: "paralyze", isWeaponSkill: true },
    { id: "enhance_spells", name: "スペルエンハンス", bp: 4, power: 0, rnd: 0, count: 1, range: "ally", buff: "mag", isWeaponSkill: true },
    { id: "blessing", name: "祝福", bp: 7, power: 0, rnd: 0, count: 1, range: "ally", buff: "str_mag", isWeaponSkill: true },
    { id: "grand_buster", name: "グランドバスター", bp: 15, power: 17, rnd: 5, count: 1, attr: "terrology", range: "ranged", area: "all", critTarget: "earth_elemental", groundOnly: true, isWeaponSkill: true },
    { id: "holy_light_club", name: "聖光", bp: 14, power: 20, rnd: 5, count: 1, attr: "cosmology", range: "ranged", area: "all", critTargetOnly: "undead", isWeaponSkill: true },
    { id: "staff_strike_attack", name: "シャッタースタッフ", bp: 1, power: 45, rnd: 5, count: 1, attr: "pyrology", range: "ranged", area: "all", breaksWeapon: true, isWeaponSkill: true },
    { id: "staff_strike_recover", name: "シャッタースタッフ", bp: 1, power: 300, rnd: 50, count: 1, range: "ally", area: "all", healAll: true, breaksWeapon: true, isWeaponSkill: true },
    { id: "aqua_luna", name: "ウォータームーン", bp: 28, power: 42, rnd: 3, count: 1, attr: "hydrology", range: "melee", debuff: "mag", isWeaponSkill: true }
  ],
  spear: [
    // === 通常習得・閃き技 ===
    { id: "double_stab", name: "二段突き", bp: 5, power: 10, rnd: 5, count: 2, range: "melee" },
    { id: "sweep", name: "足払い", bp: 2, power: 0, rnd: 0, count: 1, range: "melee", area: "row", status: "stun" },
    { id: "windmill", name: "風車", bp: 4, power: 20, rnd: 5, count: 1, range: "self", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "aim", name: "エイミング", bp: 7, power: 27, rnd: 30, count: 1, range: "ranged", delayTurn: true },
    { id: "skewer", name: "くし刺し", bp: 10, power: 17, rnd: 5, count: 1, range: "ranged", area: "col" },
    { id: "charge", name: "チャージ", bp: 6, power: 20, rnd: 5, count: 1, attr: "pyrology", range: "melee" },
    { id: "thunder_thrust", name: "稲妻突き", bp: 10, power: 22, rnd: 5, count: 1, attr: "aerology", range: "melee" },
    { id: "sharp_thrust", name: "一文字突き", bp: 13, power: 21, rnd: 5, count: 1, range: "ranged", area: "col" },
    { id: "petrify_rush", name: "活殺化石衝", bp: 15, power: 25, rnd: 5, count: 1, attr: "terrology", range: "melee", status: "petrify", playable: true },
    { id: "spiral_charge", name: "スパイラルチャージ", bp: 22, power: 8, rnd: 10, count: 4, attr: "pyrology", range: "melee", playable: true },
    { id: "divine_lancer", name: "活殺獣神衝", bp: 20, power: 29, rnd: 5, count: 1, range: "melee", debuff: "str", playable: true },
    { id: "triumvirate", name: "無双三段", bp: 24, power: 13, rnd: 5, count: 3, range: "melee", playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "poseidon_shot", name: "ポセイドンシュート", bp: 9, power: 22, rnd: 5, count: 1, attr: "hydrology", range: "ranged", isWeaponSkill: true },
    { id: "thunder_volt", name: "サンダーボルト", bp: 16, power: 17, rnd: 5, count: 1, attr: "aerology", range: "ranged", area: "all", isWeaponSkill: true },
    { id: "swooping_dragon", name: "下り飛竜", bp: 25, power: 43, rnd: 5, count: 1, range: "ranged", isWeaponSkill: true },
    { id: "psycho_shot", name: "サイコバインド", bp: 14, power: 22, rnd: 5, count: 1, attr: "cosmology", range: "ranged", area: "circle_medium", status: "paralyze", isWeaponSkill: true },
    { id: "heavenly_weaver", name: "天衣無縫", bp: 32, power: 50, rnd: 10, count: 1, attr: "cosmology", range: "melee", isWeaponSkill: true }
  ],
  shortsword: [
    // === 通常習得・閃き技 ===
    { id: "feint", name: "フェイント", bp: 1, power: 0, rnd: 0, count: 1, range: "melee", status: "stun" },
    { id: "shock_rush", name: "感電衝", bp: 3, power: 12, rnd: 5, count: 1, range: "melee", status: "paralyze" },
    { id: "matador", name: "マタドール", bp: 5, power: 24, rnd: 5, count: 1, range: "self", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "sidewinder", name: "サイドワインダー", bp: 5, power: 17, rnd: 5, count: 1, range: "melee", instantDeathTarget: "frog" },
    { id: "plasma_thrust", name: "プラズマスラスト", bp: 10, power: 15, rnd: 5, count: 1, attr: "aerology", range: "ranged", area: "row" },
    { id: "snake_shot", name: "スネークショット", bp: 12, power: 17, rnd: 5, count: 1, range: "ranged", area: "row", instantDeathTarget: "frog" },
    { id: "marionette", name: "マリオネット", bp: 14, power: 0, rnd: 0, count: 1, range: "ranged", area: "all", status: "confuse_target" },
    { id: "glamor_blade", name: "幻惑剣", bp: 15, power: 27, rnd: 5, count: 1, range: "melee", status: "stun" },
    { id: "mega_thrust", name: "乱れ突き", bp: 22, power: 8, rnd: 1, count: 4, range: "melee", playable: true },
    { id: "screwdriver", name: "スクリュードライバ", bp: 19, power: 28, rnd: 5, count: 1, range: "melee" },
    { id: "eulogy", name: "ファイナルレター", bp: 23, power: 38, rnd: 10, count: 1, attr: "pyrology", range: "melee", instantDeath: true, playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "mad_biter", name: "マッドバイター", bp: 4, power: 15, rnd: 5, count: 1, attr: "umbrology", range: "melee", status: "berserk", isWeaponSkill: true },
    { id: "suction_ss", name: "サクション", bp: 7, power: 10, rnd: 5, count: 1, attr: "umbrology", range: "ranged", drainHp: true, isWeaponSkill: true },
    { id: "fire_dragon_flood", name: "火龍出水", bp: 99, power: 50, rnd: 0, rndMin: -90, count: 1, range: "ally", area: "all", healAll: true, status: "berserk", isWeaponSkill: true },
    { id: "floral_extravaganza", name: "百花繚乱", bp: 16, power: 29, rnd: 5, count: 1, range: "melee", instantDeath: true, isWeaponSkill: true },
    { id: "final_strike_ss", name: "ファイナルストライク", bp: 1, power: 36, rnd: 0, count: 1, attr: "pyrology", range: "ranged", area: "circle_large", breaksWeapon: true, isWeaponSkill: true },
    { id: "temptation", name: "テンプテーション", bp: 33, power: 25, rnd: 5, count: 1, range: "ranged", area: "all", status: "charm", isWeaponSkill: true }
  ],
  bow: [
    // === 通常習得・閃き技 ===
    { id: "id_break", name: "イド・ブレイク", bp: 3, power: 14, rnd: 5, count: 1, range: "ranged", status: "confuse" },
    { id: "rapid_volley", name: "でたらめ矢", bp: 5, power: 12, rnd: 50, rndMin: -90, count: 1, range: "ranged", area: "all" },
    { id: "stunner", name: "影ぬい", bp: 2, power: 0, rnd: 0, count: 1, range: "ranged", status: "paralyze" },
    { id: "twin_arrows", name: "二本撃ち", bp: 5, power: 10, rnd: 5, count: 2, range: "ranged" },
    { id: "beast_slayer", name: "ビーストスレイヤー", bp: 8, power: 22, rnd: 5, count: 1, range: "ranged", critTarget: "beast" },
    { id: "falling_phoenix", name: "落鳳破", bp: 12, power: 25, rnd: 5, count: 1, attr: "aerology", range: "ranged", critTarget: "floating" },
    { id: "instant_shot", name: "瞬速の矢", bp: 10, power: 23, rnd: 5, count: 1, attr: "aerology", range: "ranged", nextFirst: true, playable: true, allowSecondWeapon: true },
    { id: "rain_of_arrows", name: "アローレイン", bp: 14, power: 16, rnd: 20, count: 1, range: "ranged", area: "all" },
    { id: "shadow_shot", name: "影矢", bp: 16, power: 27, rnd: 30, count: 1, attr: "umbrology", range: "ranged", instantDeath: true, playable: true },
    { id: "barrage_shot", name: "バラージシュート", bp: 26, power: 24, rnd: 10, count: 1, range: "ranged", area: "all" },
    { id: "izuna", name: "イヅナ", bp: 20, power: 30, rnd: -19.5, rndMin: -19.5, count: 1, attr: "aerology", range: "ranged", area: "col" },

    // === 武器固有技（閃き難度0） ===
    { id: "heart_seeker", name: "ハートシーカー", bp: 4, power: 0, rnd: 0, count: 1, range: "ranged", status: "charm", isWeaponSkill: true },
    { id: "execution_arrows", name: "皆死ね矢", bp: 15, power: 0, rnd: 0, count: 1, range: "ranged", area: "all", instantDeath: true, isWeaponSkill: true },
    { id: "starlight_arrows", name: "スターライトアロー", bp: 30, power: 30, rnd: 5, count: 1, attr: "cosmology", range: "ranged", area: "all", delayTurn: true, isWeaponSkill: true, playable: true },
    { id: "lifesteal", name: "ライフスティール", bp: 29, power: 29, rnd: 0, count: 1, attr: "umbrology", range: "ranged", drainLpOnKill: true, isWeaponSkill: true }
  ],
  martial_arts: [
    // === 通常習得・閃き技 ===
    { id: "way_of_focus", name: "集気法", bp: 5, power: 200, rnd: 0, count: 1, range: "self", healSelf: true },
    { id: "daze", name: "ネコだまし", bp: 1, power: 0, rnd: 0, count: 1, range: "melee", status: "stun" },
    { id: "kick", name: "キック", bp: 0, power: 10, rnd: 5, count: 1, range: "melee" },
    { id: "sobat", name: "ソバット", bp: 3, power: 16, rnd: 5, count: 1, range: "melee" },
    { id: "counter", name: "カウンター", bp: 3, power: 22, rnd: 5, count: 1, range: "self", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "ki_blast", name: "気弾", bp: 5, power: 19, rnd: 1, count: 1, attr: "cosmology", range: "ranged" },
    { id: "corkscrew", name: "コークスクリュー", bp: 7, power: 21, rnd: 1, count: 1, range: "melee" },
    { id: "paralyze", name: "不動金しばり", bp: 3, power: 0, rnd: 0, count: 1, range: "ranged", status: "paralyze" },
    { id: "dual_gunner", name: "マシンガンジャブ", bp: 12, power: 5, rnd: 0, count: 5, attr: "pyrology", range: "melee", playable: true },
    { id: "crescent_kick", name: "カポエラキック", bp: 10, power: 23, rnd: 5, count: 1, range: "ranged", status: "paralyze", playable: true },
    { id: "jolt_counter", name: "ジョルトカウンター", bp: 6, power: 27, rnd: 5, count: 1, range: "self", isCounter: true, counterRate: 0.4, counterAttack: true, playable: true },
    { id: "quadrastrike", name: "クワドラブル", bp: 19, power: 8, rnd: 1, count: 4, range: "melee" },
    { id: "berserk_skill", name: "ベルセルク", bp: 9, power: 250, rnd: 0, count: 1, range: "self", healSelf: true, status: "berserk" },
    { id: "evil_crush", name: "活殺破邪法", bp: 15, power: 28, rnd: 0, count: 1, attr: "cosmology", range: "ranged", critTarget: "undead", playable: true },
    { id: "guanyin", name: "千手観音", bp: 27, power: 45, rnd: 0, count: 1, range: "melee", playable: true },

    // === 固有技（閃き難度0） ===
    { id: "trample", name: "ふみつけ", bp: 15, power: 29, rnd: 5, count: 1, range: "melee", scaleWithHp: true, isWeaponSkill: true },
    { id: "heat_hand_atk", name: "ヒートハンド", bp: 0, power: 10, rnd: 5, count: 1, attr: "pyrology", range: "melee", isSpellTech: true, isWeaponSkill: true },
    { id: "salamander_claw", name: "サラマンダークロー", bp: 3, power: 16, rnd: 5, count: 1, attr: "pyrology", range: "melee", status: "stun", isSpellTech: true, isWeaponSkill: true },
    { id: "red_drake_wave", name: "赤竜波", bp: 12, power: 19, rnd: 5, count: 1, attr: "pyrology", range: "ranged", area: "all", isSpellTech: true, isWeaponSkill: true },
    { id: "claw_attack", name: "爪攻撃", bp: 0, power: 12, rnd: 5, count: 1, attr: "umbrology", range: "melee", isSpellTech: true, isWeaponSkill: true },
    { id: "hells_fury", name: "地獄爪殺法", bp: 11, power: 18, rnd: 5, count: 1, attr: "umbrology", range: "ranged", area: "row", status: "poison", isWeaponSkill: true },
    { id: "beast_gauntlets_atk", name: "百獣の小手", bp: 0, power: 15, rnd: 5, count: 1, attr: "terrology", range: "melee", isWeaponSkill: true },
    { id: "headbutt", name: "ぶちかまし", bp: 36, power: 33, rnd: 40, count: 1, attr: "terrology", range: "ranged", area: "all", isWeaponSkill: true }
  ]
};

// 全術マスタデータ（基本術・合成術・冥術・冥合成術）
export const ALL_SPELLS = [
  // === 火術 (Pyrology) ===
  { id: "fireball", name: "ファイアーボール", bp: 2, type: "magic_dmg", power: 10, rnd: 20, attr: "pyrology", range: "ranged", playable: true },
  { id: "fireball_ii", name: "ファイアーボールLv2", bp: 6, type: "magic_dmg", power: 10, rnd: 20, attr: "pyrology", range: "ranged", area: "circle_medium" },
  { id: "self_immolation", name: "セルフバーニング", bp: 5, type: "buff_self_burning", power: 25, rnd: 5, attr: "pyrology", range: "self", isCounter: true },
  { id: "flame_whip", name: "フレイムウィップ", bp: 8, type: "magic_dmg", power: 20, rnd: 20, attr: "pyrology", range: "ranged", status: "paralyze" },
  { id: "sunspot_destroyer", name: "黒点破", bp: 12, type: "magic_instant_death", power: 0, rnd: 0, attr: "pyrology", range: "ranged", instantDeath: true },
  { id: "reviver", name: "リヴァイヴァ", bp: 50, type: "buff_revive", power: 0, rnd: 0, attr: "pyrology", range: "ally" },

  // === 水術 (Hydrology) ===
  { id: "water_blast", name: "ウォーターガン", bp: 3, type: "magic_dmg", power: 12, rnd: 5, attr: "hydrology", range: "ranged" },
  { id: "water_blast_ii", name: "ウォーターガンLv2", bp: 9, type: "magic_dmg", power: 12, rnd: 5, attr: "hydrology", range: "ranged", area: "col", defDown: true },
  { id: "life_water", name: "生命の水", bp: 3, type: "magic_heal", power: 50, rnd: 0, attr: "hydrology", range: "ally", playable: true },
  { id: "life_water_ii", name: "生命の水Lv2", bp: 9, type: "magic_heal", power: 150, rnd: 0, attr: "hydrology", range: "ally", cureStatus: ["sleep"] },
  { id: "life_water_iii", name: "生命の水Lv3", bp: 16, type: "magic_heal", power: 250, rnd: 0, attr: "hydrology", range: "ally", cureStatus: ["sleep", "paralyze"] },
  { id: "revitalizing_water", name: "元気の水", bp: 4, type: "magic_cure", power: 0, rnd: 0, attr: "hydrology", range: "ally", cureAllExcept: ["petrify", "stun"], playable: true },
  { id: "mist_cover", name: "霧隠れ", bp: 8, type: "buff_stealth", power: 0, rnd: 0, attr: "hydrology", range: "ally", playable: true },
  { id: "water_dance", name: "水舞い", bp: 6, type: "buff_water_dance", power: 0, rnd: 0, attr: "hydrology", range: "ally", pDefBonus: 40, waterMitigation: 0.2 },
  { id: "hastentime", name: "クイックタイム", bp: 60, type: "buff_quick_time", power: 0, rnd: 0, attr: "hydrology", range: "ally", area: "all", playable: true },

  // === 地術 (Terrology) ===
  { id: "stone_shower", name: "ロッククラッシュ", bp: 5, type: "magic_dmg", power: 18, rnd: 30, attr: "terrology", range: "ranged" },
  { id: "strength_of_earth", name: "金剛力", bp: 3, type: "buff_str", power: 0, rnd: 0, attr: "terrology", range: "ally", playable: true },
  { id: "entangle", name: "足がらめ", bp: 4, type: "magic_status", power: 0, rnd: 0, attr: "terrology", range: "ranged", area: "all", status: "stun", groundOnly: true },
  { id: "earth_heal", name: "アースヒール", bp: 5, type: "magic_heal", power: 100, rnd: 0, attr: "terrology", range: "ally" },
  { id: "crag_crush", name: "ストーンシャワー", bp: 22, type: "magic_dmg", power: 21, rnd: 30, attr: "terrology", range: "ranged", area: "all" },
  { id: "stone_shield", name: "金剛盾", bp: 15, type: "buff_shield_kongou", power: 0, rnd: 0, attr: "terrology", range: "ally", physAndEarthMitigation: 0.7 },

  // === 風術 (Aerology) ===
  { id: "blades_of_wind", name: "ウインドカッター", bp: 4, type: "magic_dmg", power: 13, rnd: 5, attr: "aerology", range: "ranged", playable: true },
  { id: "air_screen", name: "エアスクリーン", bp: 6, type: "buff_air_screen", power: 0, rnd: 0, attr: "aerology", range: "ally", pDefBonus: 40, windMitigation: 0.2, playable: true },
  { id: "missile_shield", name: "ミサイルガード", bp: 11, type: "buff_missile_guard", power: 0, rnd: 0, attr: "aerology", range: "ally", area: "all" },
  { id: "hp_absorb", name: "体力吸収", bp: 7, type: "magic_dmg", power: 9, rnd: 5, attr: "aerology", range: "ranged", drainHp: true, playable: true },
  { id: "fujin_blade", name: "風神剣", bp: 14, type: "buff_equip_fuujinken", power: 10, rnd: 5, attr: "aerology", extraWeakKey: "sword", range: "melee" },

  // === 天術 (Cosmology) ===
  { id: "light_ball", name: "ライトボール", bp: 3, type: "magic_dmg", power: 4, rnd: 30, attr: "cosmology", range: "ranged", area: "all", status: "blind", playable: true },
  { id: "moonlight", name: "月光", bp: 4, type: "magic_heal", power: 80, rnd: 0, attr: "cosmology", range: "ally" },
  { id: "moonlight_ii", name: "月光Lv2", bp: 12, type: "magic_heal", power: 200, rnd: 0, attr: "cosmology", range: "ally", cureStatus: ["blind"] },
  { id: "sunray", name: "太陽光線", bp: 10, type: "magic_dmg", power: 22, rnd: 20, attr: "cosmology", range: "ranged", critTarget: "undead" },
  { id: "sword_barrier", name: "ソードバリア", bp: 12, type: "buff_sword_barrier", power: 0, rnd: 0, attr: "cosmology", range: "self", duration: 4 },
  { id: "galactic_rift", name: "ギャラクシィ", bp: 38, type: "magic_dmg", power: 35, rnd: 20, attr: "cosmology", range: "ranged", area: "all", ignoreGuard: true },

  // === 冥術 (Umbrology) ===
  { id: "wracking", name: "ペイン", bp: 2, type: "magic_dmg", power: 12, rnd: 30, attr: "umbrology", range: "ranged", status: "stun", playable: true },
  { id: "horror", name: "ホラー", bp: 4, type: "magic_status", power: 0, rnd: 0, attr: "umbrology", range: "ranged", status: "confuse" },
  { id: "claw_extend", name: "クロウエクステンド", bp: 12, type: "buff_claw_extend", power: 12, rnd: 5, attr: "umbrology", extraWeakKey: "martial_arts", range: "melee", isSpellTech: true },
  { id: "deadly_drive", name: "デッドリードライブ", bp: 15, type: "magic_debuff", power: 0, rnd: 0, attr: "umbrology", range: "ranged", area: "all", debuff: "all", playable: true },
  { id: "shadow_servant", name: "シャドウサーバント", bp: 20, type: "buff_shadow_servant", power: 0, rnd: 0, attr: "umbrology", range: "self" },

  // === 合成術 (Synthesis) ===
  { id: "saint_fire", name: "セイントファイア", bp: 10, type: "magic_dmg", power: 30, rnd: 20, attr: "cosmology", attrs: ["cosmology", "pyrology"], range: "ranged", area: "row", critTargetOnly: ["undead", "demon"] },
  { id: "crimson_flare", name: "クリムゾンフレア", bp: 30, type: "magic_dmg", power: 45, rnd: 20, attr: "pyrology", attrs: ["pyrology", "cosmology"], range: "ranged", status: "blind", debuff: "res" },
  { id: "flashfire", name: "フラッシュファイア", bp: 28, type: "magic_dmg", power: 28, rnd: 5, attr: "pyrology", attrs: ["pyrology", "cosmology"], range: "ranged", area: "all", status: "paralyze", critTarget: "undead" },
  { id: "arc_thunder", name: "アークサンダー", bp: 13, type: "magic_dmg", power: 18, rnd: 5, attr: "cosmology", attrs: ["cosmology", "terrology"], range: "ranged", area: "circle_medium" },
  { id: "light_wall", name: "光の壁", bp: 35, type: "buff_light_wall", power: 0, rnd: 0, attr: "cosmology", attrs: ["cosmology", "terrology"], range: "ally", area: "all", allMitigation: 0.6 },
  { id: "light_wall_ii", name: "光の壁Lv2", bp: 35, type: "buff_light_wall_lv2", power: 20, rnd: 5, attr: "cosmology", attrs: ["cosmology", "terrology"], range: "ally", area: "all", allMitigation: 0.6, endTurnAllDmg: true },
  { id: "fire_wall", name: "炎の壁", bp: 20, type: "buff_fire_wall", power: 0, rnd: 0, attr: "pyrology", attrs: ["pyrology", "terrology"], range: "ally", area: "all", nullifyAttrs: ["pyrology", "hydrology"], playable: true },
  { id: "fire_wall_ii", name: "炎の壁Lv2", bp: 20, type: "buff_fire_wall_lv2", power: 16, rnd: 5, attr: "pyrology", attrs: ["pyrology", "terrology"], range: "ally", area: "all", nullifyAttrs: ["pyrology", "hydrology"], endTurnAllDmg: true },
  { id: "heat_hand", name: "ヒートハンド", bp: 16, type: "buff_heat_hand", power: 10, rnd: 5, attr: "pyrology", attrs: ["pyrology", "terrology"], range: "ranged", isSpellTech: true },
  { id: "elixir", name: "エリクサー", bp: 32, type: "magic_heal", power: 0, rnd: 0, attr: "hydrology", attrs: ["hydrology", "terrology"], range: "ally", fullHeal: true, playable: true },
  { id: "dragon_pulse", name: "竜脈", bp: 12, type: "buff_ryuumyaku", power: 0, rnd: 0, attr: "terrology", attrs: ["terrology", "hydrology"], range: "self" },
  { id: "heat_wave", name: "熱風", bp: 15, type: "magic_dmg", power: 15, rnd: 20, attr: "pyrology", attrs: ["pyrology", "aerology"], range: "ranged", area: "all", debuff: "spd" },
  { id: "firestorm", name: "ファイアストーム", bp: 26, type: "magic_dmg", power: 30, rnd: 20, attr: "pyrology", attrs: ["pyrology", "aerology"], range: "ranged", area: "all", clearLeyline: true, playable: true },
  { id: "faerie_glow", name: "妖精光", bp: 7, type: "buff_spd", power: 0, rnd: 0, attr: "aerology", attrs: ["aerology", "cosmology"], range: "self" },
  { id: "solar_wind", name: "太陽風", bp: 25, type: "magic_dmg", power: 25, rnd: 5, attr: "aerology", attrs: ["aerology", "cosmology"], range: "ranged", area: "all" },
  { id: "restoration", name: "レストレーション", bp: 30, type: "magic_heal_all", power: 100, rnd: 0, attr: "aerology", attrs: ["aerology", "cosmology"], range: "ally", area: "all", cureAll: true },
  { id: "cyclone_squeeze", name: "サイクロンスクィーズ", bp: 12, type: "magic_dmg", power: 24, rnd: 20, attr: "aerology", attrs: ["aerology", "hydrology"], range: "ranged", status: "stun" },
  { id: "call_lightning", name: "召雷", bp: 21, type: "magic_dmg", power: 30, rnd: 20, attr: "aerology", attrs: ["aerology", "hydrology"], range: "ranged", area: "circle_medium" },
  { id: "diamond_dust", name: "ダイアモンドダスト", bp: 13, type: "magic_dmg", power: 15, rnd: 5, attr: "hydrology", attrs: ["hydrology", "cosmology"], range: "ranged", area: "all" },
  { id: "prism_light", name: "プリズムライト", bp: 11, type: "magic_status", power: 0, rnd: 0, attr: "hydrology", attrs: ["hydrology", "cosmology"], range: "ranged", area: "all", status: "confuse" },

  // === 冥合成術 (Umbrology Synthesis) ===
  { id: "hellfire", name: "ヘルファイア", bp: 9, type: "magic_dmg", power: 21, rnd: 5, attr: "umbrology", attrs: ["umbrology", "pyrology"], range: "ranged" },
  { id: "ghost_light", name: "ゴーストライト", bp: 12, type: "magic_status", power: 0, rnd: 0, attr: "umbrology", attrs: ["umbrology", "pyrology"], range: "ranged", status: "charm" },
  { id: "sand_storm", name: "サンドストーム", bp: 14, type: "magic_dmg", power: 14, rnd: 5, attr: "umbrology", attrs: ["umbrology", "terrology"], range: "ranged", area: "all", status: "blind" },
  { id: "wraith_form", name: "レイスフォーム", bp: 17, type: "buff_wraith_form", power: 0, rnd: 0, attr: "umbrology", attrs: ["umbrology", "terrology"], range: "self", lpCost: 1, playable: true },
  { id: "landslide", name: "デブリスフロー", bp: 29, type: "magic_dmg", power: 27, rnd: 20, attr: "umbrology", attrs: ["umbrology", "terrology"], range: "ranged", area: "all", defDown: true, ignoreMagicShield: true, playable: true },
  { id: "dark_sphere", name: "ダークスフィア", bp: 12, type: "magic_percent_hp", power: 0, rnd: 0, attr: "umbrology", attrs: ["umbrology", "aerology"], range: "ranged", percentHpDmg: 0.5 },
  { id: "vortex", name: "ヴォーテクス", bp: 18, type: "magic_dispel", power: 0, rnd: 0, attr: "umbrology", attrs: ["umbrology", "aerology"], range: "all_units", area: "all" },
  { id: "poisonous_blow", name: "ポイゾナスブロウ", bp: 8, type: "magic_dmg", power: 16, rnd: 5, attr: "umbrology", attrs: ["umbrology", "hydrology"], range: "ranged", status: "poison", playable: true },
  { id: "ill_storm", name: "イルストーム", bp: 14, type: "magic_status", power: 0, rnd: 0, attr: "umbrology", attrs: ["umbrology", "hydrology"], range: "ranged", area: "all", status: "poison" },
  { id: "rain_of_death", name: "デスレイン", bp: 19, type: "magic_dmg", power: 18, rnd: 5, attr: "umbrology", attrs: ["umbrology", "hydrology"], range: "ranged", area: "all", instantDeath: true }
];

// 選択された術系統配列（例: ["天", "火", "地"]）から使用可能かつ実装済みの術を全て抽出
export function getAvailableSpells(selectedElements = [], equippedItems = [], unlockAllSpells = false) {
  const active = new Set(selectedElements.filter(Boolean));
  const weaponSpells = new Set(
    equippedItems.map(item => item?.weaponSpell).filter(Boolean)
  );

  return ALL_SPELLS.filter(spell => {
    if (weaponSpells.has(spell.id)) return true;
    if (!unlockAllSpells && !spell.playable) return false;
    if (active.size === 0) return false;
    if (spell.attrs) {
      return spell.attrs.every(a => active.has(a));
    }
    return active.has(spell.attr);
  });
}

// 見切り（difficulty は RS2R の見切り難度）
export const EVASIONS = [
  { id: "none_ev", name: "なし", selectable: true },

  // === 剣技 (Sword) ===
  { id: "stun_slash", name: "なぎ払い", targetSkill: "stun_slash", selectable: false, difficulty: 5 },
  { id: "double_cut", name: "二段斬り", targetSkill: "double_cut", selectable: false, difficulty: 10 },
  { id: "fillet", name: "短冊斬り", targetSkill: "fillet", selectable: false, difficulty: 16 },
  { id: "mince", name: "みじん斬り", targetSkill: "mince", selectable: false, difficulty: 20 },
  { id: "slice", name: "線斬り", targetSkill: "slice", selectable: false, difficulty: 18 },
  { id: "airwave", name: "空圧波", targetSkill: "airwave", selectable: false, difficulty: 20 },
  { id: "cross_cut", name: "十文字斬り", targetSkill: "cross_cut", selectable: false, difficulty: 22 },
  { id: "whirlwind", name: "つむじ風", targetSkill: "whirlwind", selectable: false, difficulty: 35 },
  { id: "mach_blade", name: "音速剣", targetSkill: "mach_blade", selectable: false, difficulty: 27 },
  { id: "vacuum_slash", name: "真空斬り", targetSkill: "vacuum_slash", selectable: false, difficulty: 35 },
  { id: "still_blade", name: "不動剣", targetSkill: "still_blade", selectable: false, difficulty: 14 },
  { id: "final_strike", name: "ファイナルストライク", targetSkill: "final_strike", selectable: false, difficulty: 25 },

  // === 大剣技 (Greatsword) ===
  { id: "blunt_strike", name: "みね打ち", targetSkill: "blunt_strike", selectable: false, difficulty: 10 },
  { id: "hard_slash", name: "巻き打ち", targetSkill: "hard_slash", selectable: false, difficulty: 15 },
  { id: "smash", name: "強撃", targetSkill: "smash", selectable: false, difficulty: 15 },
  { id: "vertical_strike", name: "切り落とし", targetSkill: "vertical_strike", selectable: false, difficulty: 20 },
  { id: "swallow_reversal", name: "ツバメ返し", targetSkill: "swallow_reversal", selectable: false, difficulty: 30 },
  { id: "waterfowl_blade", name: "水鳥剣", targetSkill: "waterfowl_blade", selectable: false, difficulty: 25 },
  { id: "empty_blade", name: "無無剣", targetSkill: "empty_blade", selectable: false, difficulty: 30 },
  { id: "flowing_slash", name: "流し斬り", targetSkill: "flowing_slash", selectable: false, difficulty: 40 },
  { id: "still_stream", name: "清流剣", targetSkill: "still_stream", selectable: false, difficulty: 25 },

  // === 斧技 (Axe) ===
  { id: "axe_bomber", name: "アクスボンバー", targetSkill: "axe_bomber", selectable: false, difficulty: 10 },
  { id: "throw_axe", name: "トマホーク", targetSkill: "throw_axe", selectable: false, difficulty: 15 },
  { id: "yo_yo", name: "ヨーヨー", targetSkill: "yo_yo", selectable: false, difficulty: 15 },
  { id: "cut_timber", name: "大木断", targetSkill: "cut_timber", selectable: false, difficulty: 15 },
  { id: "rolling_slash", name: "ブレードロール", targetSkill: "rolling_slash", selectable: false, difficulty: 20 },
  { id: "reverse_delta", name: "高速ナブラ", targetSkill: "reverse_delta", selectable: false, difficulty: 50 },
  { id: "treecleaver", name: "マキ割りスペシャル", targetSkill: "treecleaver", selectable: false, difficulty: 30 },
  { id: "sky_drive", name: "スカイドライブ", targetSkill: "sky_drive", selectable: false, difficulty: 35 },

  // === 棍棒技 (Club) ===
  { id: "spin_thrust", name: "返し突き", targetSkill: "spin_thrust", selectable: false, difficulty: 10 },
  { id: "head_blow", name: "脳天割り", targetSkill: "head_blow", selectable: false, difficulty: 12 },
  { id: "bonecrusher", name: "骨砕き", targetSkill: "bonecrusher", selectable: true, difficulty: 15 },
  { id: "rock_splitter", name: "削岩撃", targetSkill: "rock_splitter", selectable: false, difficulty: 15 },
  { id: "twinstrike", name: "ダブルヒット", targetSkill: "twinstrike", selectable: true, difficulty: 30 },
  { id: "fissure_strike", name: "地裂撃", targetSkill: "fissure_strike", selectable: false, difficulty: 25 },
  { id: "grand_slam", name: "グランドスラム", targetSkill: "grand_slam", selectable: false, difficulty: 35 },
  { id: "ozone_beat", name: "オゾンビート", targetSkill: "ozone_beat", selectable: false, difficulty: 20 },
  { id: "full_flat", name: "フルフラット", targetSkill: "full_flat", selectable: false, difficulty: 30 },

  // === 槍技 (Spear) ===
  { id: "sweep", name: "足払い", targetSkill: "sweep", selectable: false, difficulty: 6 },
  { id: "double_stab", name: "二段突き", targetSkill: "double_stab", selectable: true, difficulty: 10 },
  { id: "thunder_thrust", name: "稲妻突き", targetSkill: "thunder_thrust", selectable: false, difficulty: 15 },
  { id: "skewer", name: "くし刺し", targetSkill: "skewer", selectable: true, difficulty: 10 },
  { id: "charge", name: "チャージ", targetSkill: "charge", selectable: false, difficulty: 20 },
  { id: "aim", name: "エイミング", targetSkill: "aim", selectable: false, difficulty: 15 },
  { id: "sharp_thrust", name: "一文字突き", targetSkill: "sharp_thrust", selectable: false, difficulty: 20 },
  { id: "petrify_rush", name: "活殺化石衝", targetSkill: "petrify_rush", selectable: false, difficulty: 30 },
  { id: "spiral_charge", name: "スパイラルチャージ", targetSkill: "spiral_charge", selectable: false, difficulty: 20 },
  { id: "divine_lancer", name: "活殺獣神衝", targetSkill: "divine_lancer", selectable: true, difficulty: 20 },

  // === 小剣技 (Shortsword) ===
  { id: "feint", name: "フェイント", targetSkill: "feint", selectable: false, difficulty: 10 },
  { id: "marionette", name: "マリオネット", targetSkill: "marionette", selectable: true, difficulty: 50 },
  { id: "snake_shot", name: "スネークショット", targetSkill: "snake_shot", selectable: false, difficulty: 15 },
  { id: "mega_thrust", name: "乱れ突き", targetSkill: "mega_thrust", selectable: false, difficulty: 40 },
  { id: "plasma_thrust", name: "プラズマスラスト", targetSkill: "plasma_thrust", selectable: false, difficulty: 45 },
  { id: "glamor_blade", name: "幻惑剣", targetSkill: "glamor_blade", selectable: false, difficulty: 25 },

  // === 弓技 (Bow) ===
  { id: "rapid_volley", name: "でたらめ矢", targetSkill: "rapid_volley", selectable: false, difficulty: 10 },
  { id: "stunner", name: "影縫い", targetSkill: "stunner", selectable: false, difficulty: 10 },
  { id: "beast_slayer", name: "ビーストスレイヤー", targetSkill: "beast_slayer", selectable: false, difficulty: 10 },
  { id: "rain_of_arrows", name: "アローレイン", targetSkill: "rain_of_arrows", selectable: false, difficulty: 20 },
  { id: "twin_arrows", name: "二本射ち", targetSkill: "twin_arrows", selectable: false, difficulty: 15 },
  { id: "id_break", name: "イド・ブレイク", targetSkill: "id_break", selectable: false, difficulty: 13 },
  { id: "shadow_shot", name: "影矢", targetSkill: "shadow_shot", selectable: false, difficulty: 35 },
  { id: "falling_phoenix", name: "落鳳破", targetSkill: "falling_phoenix", selectable: false, difficulty: 20 },

  // === 体術技 (Martial Arts) ===
  { id: "sobat", name: "ソバット", targetSkill: "sobat", selectable: false, difficulty: 17 },
  { id: "daze", name: "ネコだまし", targetSkill: "daze", selectable: false, difficulty: 20 },
  { id: "ki_blast", name: "気弾", targetSkill: "ki_blast", selectable: false, difficulty: 25 },
  { id: "corkscrew", name: "コークスクリュー", targetSkill: "corkscrew", selectable: false, difficulty: 15 },
  { id: "paralyze", name: "不動金しばり", targetSkill: "paralyze", selectable: false, difficulty: 20 },
  { id: "crescent_kick", name: "カポエラキック", targetSkill: "crescent_kick", selectable: false, difficulty: 20 },
  { id: "dual_gunner", name: "マシンガンジャブ", targetSkill: "dual_gunner", selectable: false, difficulty: 30 },
  { id: "trample", name: "ふみつけ", targetSkill: "trample", selectable: false, difficulty: 45 },
  { id: "hells_fury", name: "地獄爪殺法", targetSkill: "hells_fury", selectable: false, difficulty: 21 },

  // === 敵専用技・その他 (Enemy / Other) ===
  { id: "hypnosis", name: "催眠", targetSkill: "hypnosis", selectable: false, difficulty: 20 },
  { id: "terror_voice", name: "テラーボイス", targetSkill: "terror_voice", selectable: false, difficulty: 23 },
  { id: "pheromone", name: "フェロモン", targetSkill: "pheromone", selectable: false, difficulty: 20 },
  { id: "reaper_scythe", name: "死神のカマ", targetSkill: "reaper_scythe", selectable: false, difficulty: 40 },
  { id: "soulsteal_ev", name: "ソウルスティール", targetSkill: "soulsteal", selectable: true, difficulty: 25 },
  { id: "temptation", name: "テンプテーション", targetSkill: "temptation", selectable: true, difficulty: 15 }
];

// 「敵の技Lv - 見切り難度」による見切り閃き確率算出
export function getEvasionSparkRate(evasion, enemySkillLevel) {
  if (!evasion || evasion.difficulty == null) return 0;

  const diff = enemySkillLevel - evasion.difficulty;
  if (diff <= -6) return 0;

  let numerator = 0;
  if (diff >= 6) numerator = 25;       // 9.80%
  else if (diff >= 4) numerator = 24;  // 9.41%
  else if (diff >= 2) numerator = 22;  // 8.63%
  else if (diff === 1) numerator = 20; // 7.84%
  else if (diff === 0) numerator = 52; // 20.39% (20.4%)
  else if (diff === -1) numerator = 13; // 5.10%
  else if (diff === -2) numerator = 6;  // 2.35%
  else if (diff === -3) numerator = 4;  // 1.57%
  else if (diff === -4) numerator = 2;  // 0.78%
  else if (diff === -5) numerator = 1;  // 0.39%

  return numerator / 255;
}

// 陣形
export const FORMATIONS = {
  // 1. フリーファイト
  free_for_all: {
    name: "フリーファイト",
    slots: [
      { pos: 1, row: 2.0, col: 2.0, aggro: 0.20, spdBonus: 0, effectText: "" },
      { pos: 2, row: 2.0, col: 2.8, aggro: 0.20, spdBonus: 0, effectText: "" },
      { pos: 3, row: 2.0, col: 1.2, aggro: 0.20, spdBonus: 0, effectText: "" },
      { pos: 4, row: 2.0, col: 3.6, aggro: 0.20, spdBonus: 0, effectText: "" },
      { pos: 5, row: 2.0, col: 0.4, aggro: 0.20, spdBonus: 0, effectText: "" }
    ]
  },
  // 2. インペリアルクロス
  imperial_cross: {
    name: "インペリアルクロス",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.07, spdBonus: 0, effectText: "" },
      { pos: 2, row: 3.7, col: 2.0, aggro: 0.03, spdBonus: -1, effectText: "素早1↓" },
      { pos: 3, row: 0.7, col: 2.0, aggro: 0.66, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 4, row: 2.2, col: 3.5, aggro: 0.12, spdBonus: 0, effectText: "" },
      { pos: 5, row: 2.2, col: 0.5, aggro: 0.12, spdBonus: 0, effectText: "" }
    ]
  },
  // 3. インペリアルシールド
  imperial_shield: {
    name: "インペリアルシールド",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.10, spdBonus: 0, effectText: "" },
      { pos: 2, row: 3.7, col: 2.0, aggro: 0.05, spdBonus: -1, effectText: "素早1↓" },
      { pos: 3, row: 0.7, col: 2.0, aggro: 0.35, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 4, row: 1.5, col: 3.5, aggro: 0.25, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 5, row: 1.5, col: 0.5, aggro: 0.25, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" }
    ]
  },
  // 4. インペリアルアタック（▲前 後▼ 最前列:5・4、前衛中央:3、中列:1、最後尾:2）
  imperial_attack: {
    name: "インペリアルアタック",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.05, spdBonus: 0, effectText: "" },
      { pos: 2, row: 3.7, col: 2.0, aggro: 0.05, spdBonus: -1, effectText: "素早1↓" },
      { pos: 3, row: 0.7, col: 2.0, aggro: 0.30, spdBonus: 0, meleeBonus: 0.05, effectText: "近5%↑" },
      { pos: 4, row: 0.7, col: 3.5, aggro: 0.30, spdBonus: 0, meleeBonus: 0.05, effectText: "近5%↑" },
      { pos: 5, row: 0.7, col: 0.5, aggro: 0.30, spdBonus: 0, meleeBonus: 0.05, effectText: "近5%↑" }
    ]
  },
  // 5. インペリアルレイ
  imperial_ray: {
    name: "インペリアルレイ",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.20, spdBonus: 0, rangedBonus: 0.03, effectText: "遠3%↑" },
      { pos: 2, row: 3.7, col: 2.0, aggro: 0.10, spdBonus: -1, rangedBonus: 0.05, effectText: "遠5%↑,素早1↓" },
      { pos: 3, row: 0.7, col: 2.0, aggro: 0.50, spdBonus: 0, rangedBonus: 0.03, effectText: "遠3%↑" },
      { pos: 4, row: 3.7, col: 3.5, aggro: 0.10, spdBonus: -1, rangedBonus: 0.05, effectText: "遠5%↑,素早1↓" },
      { pos: 5, row: 3.7, col: 0.5, aggro: 0.10, spdBonus: -1, rangedBonus: 0.05, effectText: "遠5%↑,素早1↓" }
    ]
  },
  // 6. インペリアルマジック（1行目:3、2行目右:4、3行目中:1、4行目左:5、5行目:2）
  imperial_magic: {
    name: "インペリアルマジック",
    slots: [
      { pos: 1, row: 2.0, col: 2.0, aggro: 0.12, spdBonus: 0, magAtkBonus: 0.05, effectText: "術攻5%↑" },
      { pos: 2, row: 4.0, col: 2.0, aggro: 0.03, spdBonus: -1, effectText: "素早1↓" },
      { pos: 3, row: 0.0, col: 2.0, aggro: 0.66, spdBonus: 0, effectText: "" },
      { pos: 4, row: 1.0, col: 4.0, aggro: 0.12, spdBonus: 0, magAtkBonus: 0.05, effectText: "術攻5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.07, spdBonus: 0, magAtkBonus: 0.05, effectText: "術攻5%↑" }
    ]
  },
  // 7. インペリアルアロー
  imperial_arrow: {
    name: "インペリアルアロー",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.10, spdBonus: 1, effectText: "素早1↑" },
      { pos: 2, row: 3.8, col: 2.0, aggro: 0.02, spdBonus: 1, effectText: "素早1↑" },
      { pos: 3, row: 0.7, col: 2.0, aggro: 0.80, spdBonus: 3, postGuard: true, effectText: "素早3↑,後防御" },
      { pos: 4, row: 3.0, col: 3.5, aggro: 0.04, spdBonus: 1, effectText: "素早1↑" },
      { pos: 5, row: 3.0, col: 0.5, aggro: 0.04, spdBonus: 1, effectText: "素早1↑" }
    ]
  },
  // 8. インペリアルフォース（2行目中央:1、4行目左右:3・2、5行目両端:5・4）
  imperial_force: {
    name: "インペリアルフォース",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.40, spdBonus: 0, physAtkBonus: 0.10, pDefBonus: -0.20, effectText: "物攻1割↑,物防2割↓" },
      { pos: 2, row: 3.0, col: 3.0, aggro: 0.20, spdBonus: 0, magAtkBonus: 0.05, mDefBonus: -0.10, effectText: "術攻5%↑,術防1割↓" },
      { pos: 3, row: 3.0, col: 1.0, aggro: 0.20, spdBonus: 0, magAtkBonus: 0.05, mDefBonus: -0.10, effectText: "術攻5%↑,術防1割↓" },
      { pos: 4, row: 4.0, col: 4.0, aggro: 0.10, spdBonus: 0, physAtkBonus: 0.05, pDefBonus: -0.10, effectText: "物攻5%↑,物防1割↓" },
      { pos: 5, row: 4.0, col: 0.0, aggro: 0.10, spdBonus: 0, physAtkBonus: 0.05, pDefBonus: -0.10, effectText: "物攻5%↑,物防1割↓" }
    ]
  },
  // 9. アサルトファング（1行目2列:4、2行目4列:2、3行目3列:3、4行目1列:5、5行目5列:1）
  fanged_assault: {
    name: "アサルトファング",
    slots: [
      { pos: 1, row: 4.0, col: 4.0, aggro: 0.10, spdBonus: 0, effectText: "" },
      { pos: 2, row: 1.0, col: 3.0, aggro: 0.30, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 3, row: 2.0, col: 2.0, aggro: 0.20, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 4, row: 0.0, col: 1.0, aggro: 0.30, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.10, spdBonus: 0, effectText: "" }
    ]
  },
  // 10. マジカルハット（1行目3列:1、2行目4列:2、4行目1・3・5列:5・3・4）
  witchs_cap: {
    name: "マジカルハット",
    slots: [
      { pos: 1, row: 0.0, col: 2.0, aggro: 0.40, spdBonus: 0, magAtkBonus: 0.03, mDefBonus: 0.10, effectText: "術攻3%↑,術防1割↑" },
      { pos: 2, row: 1.0, col: 3.0, aggro: 0.30, spdBonus: 0, magAtkBonus: 0.03, mDefBonus: 0.10, effectText: "術攻3%↑,術防1割↑" },
      { pos: 3, row: 3.0, col: 2.0, aggro: 0.10, spdBonus: -1, magAtkBonus: 0.05, mDefBonus: 0.03, effectText: "素早1↓,術攻5%↑,術防3%↑" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.10, spdBonus: -1, magAtkBonus: 0.05, mDefBonus: 0.03, effectText: "素早1↓,術攻5%↑,術防3%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.10, spdBonus: -1, magAtkBonus: 0.05, mDefBonus: 0.03, effectText: "素早1↓,術攻5%↑,術防3%↑" }
    ]
  },
  // 11. フリーファイト-1（3行目1・2・4・5列:5・3・2・4、5行目3列:1）
  free_for_all_2: {
    name: "フリーファイト-1",
    slots: [
      { pos: 1, row: 4.0, col: 2.0, aggro: 0.04, spdBonus: 0, physAtkBonus: 0.05, magAtkBonus: 0.05, effectText: "物攻5%↑,術攻5%↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.24, spdBonus: 1, effectText: "素早1↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.24, spdBonus: 1, effectText: "素早1↑" },
      { pos: 4, row: 2.0, col: 4.0, aggro: 0.24, spdBonus: 1, effectText: "素早1↑" },
      { pos: 5, row: 2.0, col: 0.0, aggro: 0.24, spdBonus: 1, effectText: "素早1↑" }
    ]
  },
  // 12. 鉄槌陣（1行目1・5列:3・2、3行目3列:1、4行目1列:4、5行目5列:5）
  iron_forge: {
    name: "鉄槌陣",
    slots: [
      { pos: 1, row: 2.0, col: 2.0, aggro: 0.20, spdBonus: 0, physAtkBonus: 0.05, pDefBonus: 0.10, effectText: "物攻5%↑,物防1割↑" },
      { pos: 2, row: 0.0, col: 4.0, aggro: 0.30, spdBonus: 0, physAtkBonus: 0.10, effectText: "物攻1割↑" },
      { pos: 3, row: 0.0, col: 0.0, aggro: 0.30, spdBonus: 0, physAtkBonus: 0.10, effectText: "物攻1割↑" },
      { pos: 4, row: 3.0, col: 0.0, aggro: 0.15, spdBonus: 0, pDefBonus: 0.10, effectText: "物防1割↑" },
      { pos: 5, row: 4.0, col: 4.0, aggro: 0.05, spdBonus: 0, pDefBonus: 0.20, effectText: "物防2割↑" }
    ]
  },
  // 13. 鳳天舞の陣
  rising_phoenix: {
    name: "鳳天舞の陣",
    slots: [
      { pos: 1, row: 2.2, col: 2.0, aggro: 0.70, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, shieldBonus: 0.20, effectText: "盾2割↑,物防2割↑,術防2割↑" },
      { pos: 2, row: 0.7, col: 3.5, aggro: 0.10, spdBonus: -1, shieldBonus: 0.10, effectText: "盾1割↑,素早1↓" },
      { pos: 3, row: 0.7, col: 0.5, aggro: 0.10, spdBonus: -1, shieldBonus: 0.10, effectText: "盾1割↑,素早1↓" },
      { pos: 4, row: 3.7, col: 3.5, aggro: 0.05, spdBonus: -1, shieldBonus: 0.10, effectText: "盾1割↑,素早1↓" },
      { pos: 5, row: 3.7, col: 0.5, aggro: 0.05, spdBonus: -1, shieldBonus: 0.10, effectText: "盾1割↑,素早1↓" }
    ]
  },
  // 14. 龍陣
  dragon_stance: {
    name: "龍陣",
    globalEffect: "fixed_order",
    slots: [
      { pos: 1, row: 0.5, col: 2.0, aggro: 0.30, spdBonus: 3, postGuard: true, meleeBonus: 0.10, effectText: "素早3↑,近1割↑,後防御" },
      { pos: 2, row: 1.5, col: 3.5, aggro: 0.18, spdBonus: 0, effectText: "" },
      { pos: 3, row: 2.2, col: 2.5, aggro: 0.18, spdBonus: 0, effectText: "" },
      { pos: 4, row: 3.0, col: 1.5, aggro: 0.08, spdBonus: 0, effectText: "" },
      { pos: 5, row: 3.6, col: 0.5, aggro: 0.26, spdBonus: -3, rangedBonus: 0.10, effectText: "素早3↓,遠1割↑" }
    ]
  },
  // 15. ムー・フェンス（2行目3列:1、3行目2・4列:3・2、4行目1・5列:5・4）
  mu_rampart: {
    name: "ムー・フェンス",
    globalEffect: "attacks_last",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.24, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, effectText: "物防2割↑,術防2割↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.20, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, effectText: "物防2割↑,術防2割↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.20, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, effectText: "物防2割↑,術防2割↑" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.18, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, effectText: "物防2割↑,術防2割↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.18, spdBonus: 0, pDefBonus: 0.20, mDefBonus: 0.20, effectText: "物防2割↑,術防2割↑" }
    ]
  },
  // 16. ラピッドストリーム（2行目3列:1、3行目1・2・4・5列:5・3・2・4）
  rapid_stream: {
    name: "ラピッドストリーム",
    globalEffect: "attacks_first",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.24, spdBonus: 3, shieldBonus: -1.00, effectText: "素早3↑,盾無効" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.19, spdBonus: 1, shieldBonus: -1.00, effectText: "素早1↑,盾無効" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.19, spdBonus: 1, shieldBonus: -1.00, effectText: "素早1↑,盾無効" },
      { pos: 4, row: 2.0, col: 4.0, aggro: 0.19, spdBonus: 1, shieldBonus: -1.00, effectText: "素早1↑,盾無効" },
      { pos: 5, row: 2.0, col: 0.0, aggro: 0.19, spdBonus: 1, shieldBonus: -1.00, effectText: "素早1↑,盾無効" }
    ]
  },
  // 17. パワーレイズ（2行目1・5列:5・4、3行目2・4列:3・2、4行目3列:1）
  seers_focus: {
    name: "パワーレイズ",
    slots: [
      { pos: 1, row: 3.0, col: 2.0, aggro: 0.10, spdBonus: -1, magAtkBonus: 0.10, effectText: "素早1↓,術攻1割↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.20, spdBonus: 0, magAtkBonus: 0.05, effectText: "術攻5%↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.20, spdBonus: 0, magAtkBonus: 0.05, effectText: "術攻5%↑" },
      { pos: 4, row: 1.0, col: 4.0, aggro: 0.25, spdBonus: 0, magAtkBonus: 0.03, effectText: "術攻3%↑" },
      { pos: 5, row: 1.0, col: 0.0, aggro: 0.25, spdBonus: 0, magAtkBonus: 0.03, effectText: "術攻3%↑" }
    ]
  },
  // 18. チャームドライブ（2行目3列:1、3行目1・5列:3・2、4行目2・4列:5・4）
  charming_drive: {
    name: "チャームドライブ",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.76, spdBonus: 3, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "素早3↑,物防1割↑,術防1割↑" },
      { pos: 2, row: 2.0, col: 4.0, aggro: 0.10, spdBonus: 1, effectText: "素早1↑" },
      { pos: 3, row: 2.0, col: 0.0, aggro: 0.10, spdBonus: 1, effectText: "素早1↑" },
      { pos: 4, row: 3.0, col: 3.0, aggro: 0.02, spdBonus: 1, effectText: "素早1↑" },
      { pos: 5, row: 3.0, col: 1.0, aggro: 0.02, spdBonus: 1, effectText: "素早1↑" }
    ]
  },
  // 19. ホーリーウォール（2行目1・3・5列:3・1・2、4行目2・4列:5・4）
  divine_wall: {
    name: "ホーリーウォール",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.40, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 2, row: 1.0, col: 4.0, aggro: 0.30, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 3, row: 1.0, col: 0.0, aggro: 0.30, spdBonus: 0, pDefBonus: 0.10, mDefBonus: 0.10, effectText: "物防1割↑,術防1割↑" },
      { pos: 4, row: 3.0, col: 3.0, aggro: 0.00, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑,狙われない" },
      { pos: 5, row: 3.0, col: 1.0, aggro: 0.00, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑,狙われない" }
    ]
  },
  // 20. ワールウインド（2行目2・4列:3・2、3行目3列:1、4行目1・5列:5・4）
  whirlwind: {
    name: "ワールウインド",
    slots: [
      { pos: 1, row: 2.0, col: 2.0, aggro: 0.20, spdBonus: 1, effectText: "素早1↑" },
      { pos: 2, row: 1.0, col: 3.0, aggro: 0.30, spdBonus: 1, postGuard: true, effectText: "素早1↑,後防御" },
      { pos: 3, row: 1.0, col: 1.0, aggro: 0.30, spdBonus: 1, postGuard: true, effectText: "素早1↑,後防御" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.10, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.10, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑" }
    ]
  },
  // 21. ハンターシフト（2行目2・4列:3・2、3行目1・5列:5・4、5行目3列:1）
  hunters_gambit: {
    name: "ハンターシフト",
    slots: [
      { pos: 1, row: 4.0, col: 2.0, aggro: 0.04, spdBonus: -3, rangedBonus: 0.10, effectText: "素早3↓,遠1割↑" },
      { pos: 2, row: 1.0, col: 3.0, aggro: 0.28, spdBonus: 1, postGuard: true, effectText: "素早1↑,後防御" },
      { pos: 3, row: 1.0, col: 1.0, aggro: 0.28, spdBonus: 1, postGuard: true, effectText: "素早1↑,後防御" },
      { pos: 4, row: 2.0, col: 4.0, aggro: 0.20, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑" },
      { pos: 5, row: 2.0, col: 0.0, aggro: 0.20, spdBonus: 0, rangedBonus: 0.05, effectText: "遠5%↑" }
    ]
  },
  // 22. アマゾンストライク（2行目3列:1、3行目2・4列:3・2、4行目1・5列:5・4）
  amazon_raid: {
    name: "アマゾンストライク",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.30, spdBonus: 3, meleeBonus: 0.10, effectText: "素早3↑,近1割↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.20, spdBonus: 1, meleeBonus: 0.05, effectText: "素早1↑,近5%↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.20, spdBonus: 1, meleeBonus: 0.05, effectText: "素早1↑,近5%↑" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.15, spdBonus: 0, effectText: "" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.15, spdBonus: 0, effectText: "" }
    ]
  },
  // 23. デザートフォックス（2行目3列:1、3行目1・5列:3・2、4行目2・4列:5・4）
  desert_fox: {
    name: "デザートフォックス",
    slots: [
      { pos: 1, row: 1.0, col: 2.0, aggro: 0.40, spdBonus: 1, postGuard: true, physAtkBonus: 0.05, magAtkBonus: 0.05, effectText: "素早1↑,物攻5%↑,術攻5%↑,後防御" },
      { pos: 2, row: 2.0, col: 4.0, aggro: 0.20, spdBonus: 0, physAtkBonus: 0.05, magAtkBonus: 0.05, effectText: "物攻5%↑,術攻5%↑" },
      { pos: 3, row: 2.0, col: 0.0, aggro: 0.20, spdBonus: 0, physAtkBonus: 0.05, magAtkBonus: 0.05, effectText: "物攻5%↑,術攻5%↑" },
      { pos: 4, row: 3.0, col: 3.0, aggro: 0.10, spdBonus: 0, effectText: "" },
      { pos: 5, row: 3.0, col: 1.0, aggro: 0.10, spdBonus: 0, effectText: "" }
    ]
  },
  // 24. 稲妻（1行目1・5列:3・2、2行目2・4列:5・4、4行目3列:1）
  lightning_flash: {
    name: "稲妻",
    globalEffect: "fixed_order",
    actionOrder: [2, 3, 4, 5, 1],
    slots: [
      { pos: 1, row: 4.1, col: 2.0, aggro: 0.05, spdBonus: 0, physAtkBonus: 0.10, magAtkBonus: 0.10, effectText: "物攻1割↑,術攻1割↑" },
      { pos: 2, row: 0.5, col: 4.0, aggro: 0.35, spdBonus: 0, effectText: "" },
      { pos: 3, row: 1.4, col: 0.0, aggro: 0.25, spdBonus: 0, effectText: "" },
      { pos: 4, row: 2.3, col: 3.0, aggro: 0.20, spdBonus: 0, effectText: "" },
      { pos: 5, row: 3.2, col: 1.0, aggro: 0.15, spdBonus: 0, effectText: "" }
    ]
  },
  // 25. 飛苦無（1行目5列:1、3行目2列:2、4行目2・3列:4・3、5行目1列:5）
  flying_sword: {
    name: "飛苦無",
    slots: [
      { pos: 1, row: 0.0, col: 4.0, aggro: 0.40, spdBonus: 3, overdriveBonus: 0.50, effectText: "素早3↑,連携1.5倍" },
      { pos: 2, row: 2.0, col: 1.0, aggro: 0.18, spdBonus: 0, overdriveBonus: 0.20, effectText: "連携1.2倍" },
      { pos: 3, row: 3.0, col: 2.0, aggro: 0.19, spdBonus: 0, overdriveBonus: 0.20, effectText: "連携1.2倍" },
      { pos: 4, row: 3.0, col: 1.0, aggro: 0.18, spdBonus: 0, overdriveBonus: 0.20, effectText: "連携1.2倍" },
      { pos: 5, row: 4.0, col: 0.0, aggro: 0.05, spdBonus: 1, overdriveBonus: 0.20, effectText: "素早1↑,連携1.2倍" }
    ]
  },
  // 26. 陰陽天星陣（1行目3列:1、3行目1・5列:4・3、5行目2・4列:2・5）
  cosmic_ring: {
    name: "陰陽天星陣",
    slots: [
      { pos: 1, row: 0.0, col: 2.0, aggro: 0.30, spdBonus: -3, elemAtkBonus: { cosmology: 0.10, umbrology: 0.10 }, effectText: "素早3↓,天攻1割↑,冥攻1割↑" },
      { pos: 2, row: 4.0, col: 1.0, aggro: 0.05, spdBonus: 0, effectText: "" },
      { pos: 3, row: 2.0, col: 4.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { cosmology: 0.05, umbrology: 0.05 }, effectText: "天攻5%↑,冥攻5%↑" },
      { pos: 4, row: 2.0, col: 0.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { cosmology: 0.05, umbrology: 0.05 }, effectText: "天攻5%↑,冥攻5%↑" },
      { pos: 5, row: 4.0, col: 3.0, aggro: 0.05, spdBonus: 0, effectText: "" }
    ]
  },
  // 27. ボルカニックハート（1行目3列:1、3行目2・4列:3・2、4行目1・5列:5・4）
  volcanic_heart: {
    name: "ボルカニックハート",
    slots: [
      { pos: 1, row: 0.0, col: 2.0, aggro: 0.40, spdBonus: 0, elemAtkBonus: { pyrology: 0.10 }, elemDefBonus: { pyrology: 0.20 }, effectText: "火攻1割↑,火防2割↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.25, spdBonus: 0, elemAtkBonus: { pyrology: 0.03 }, elemDefBonus: { pyrology: 0.10 }, effectText: "火攻3%↑,火防1割↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.25, spdBonus: 0, elemAtkBonus: { pyrology: 0.03 }, elemDefBonus: { pyrology: 0.10 }, effectText: "火攻3%↑,火防1割↑" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.05, spdBonus: -1, elemAtkBonus: { pyrology: 0.05 }, elemDefBonus: { pyrology: 0.05 }, effectText: "素早1↓,火攻5%↑,火防5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.05, spdBonus: -1, elemAtkBonus: { pyrology: 0.05 }, elemDefBonus: { pyrology: 0.05 }, effectText: "素早1↓,火攻5%↑,火防5%↑" }
    ]
  },
  // 28. ツインピラミッド（2行目2・4列:3・2、4行目1・3・5列:5・1・4）
  twin_pyramids: {
    name: "ツインピラミッド",
    slots: [
      { pos: 1, row: 3.0, col: 2.0, aggro: 0.14, spdBonus: 0, elemAtkBonus: { terrology: 0.10 }, elemDefBonus: { terrology: 0.05 }, effectText: "地攻1割↑,地防5%↑" },
      { pos: 2, row: 1.0, col: 3.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { terrology: 0.03 }, elemDefBonus: { terrology: 0.20 }, effectText: "地攻3%↑,地防2割↑" },
      { pos: 3, row: 1.0, col: 1.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { terrology: 0.03 }, elemDefBonus: { terrology: 0.20 }, effectText: "地攻3%↑,地防2割↑" },
      { pos: 4, row: 3.0, col: 4.0, aggro: 0.13, spdBonus: -1, elemAtkBonus: { terrology: 0.05 }, elemDefBonus: { terrology: 0.05 }, effectText: "素早1↓,地攻5%↑,地防5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.13, spdBonus: -1, elemAtkBonus: { terrology: 0.05 }, elemDefBonus: { terrology: 0.05 }, effectText: "素早1↓,地攻5%↑,地防5%↑" }
    ]
  },
  // 29. アクアムーン（1行目4列:1、3行目5列:2、4行目1・4列:5・3、5行目3列:4）
  crescent_tide: {
    name: "アクアムーン",
    slots: [
      { pos: 1, row: 0.0, col: 3.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { hydrology: 0.03 }, elemDefBonus: { hydrology: 0.20 }, effectText: "水攻3%↑,水防2割↑" },
      { pos: 2, row: 2.0, col: 4.0, aggro: 0.20, spdBonus: 0, elemAtkBonus: { hydrology: 0.05 }, elemDefBonus: { hydrology: 0.05 }, effectText: "水攻5%↑,水防5%↑" },
      { pos: 3, row: 3.0, col: 3.0, aggro: 0.25, spdBonus: -3, elemAtkBonus: { hydrology: 0.10 }, elemDefBonus: { hydrology: 0.05 }, effectText: "素早3↓,水攻1割↑,水防5%↑" },
      { pos: 4, row: 4.0, col: 2.0, aggro: 0.15, spdBonus: 0, elemAtkBonus: { hydrology: 0.05 }, elemDefBonus: { hydrology: 0.05 }, effectText: "水攻5%↑,水防5%↑" },
      { pos: 5, row: 3.0, col: 0.0, aggro: 0.10, spdBonus: 0, elemAtkBonus: { hydrology: 0.03 }, elemDefBonus: { hydrology: 0.20 }, effectText: "水攻3%↑,水防2割↑" }
    ]
  },
  // 30. クインテットウィング（1行目2・5列:1・2、3行目1・5列:3・4、5行目1列:5）
  winged_quintet: {
    name: "クインテットウィング",
    slots: [
      { pos: 1, row: 0.0, col: 1.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { aerology: 0.03 }, elemDefBonus: { aerology: 0.20 }, effectText: "風攻3%↑,風防2割↑" },
      { pos: 2, row: 0.0, col: 4.0, aggro: 0.30, spdBonus: 0, elemAtkBonus: { aerology: 0.03 }, elemDefBonus: { aerology: 0.20 }, effectText: "風攻3%↑,風防2割↑" },
      { pos: 3, row: 2.0, col: 0.0, aggro: 0.18, spdBonus: 0, elemAtkBonus: { aerology: 0.03 }, elemDefBonus: { aerology: 0.10 }, effectText: "風攻3%↑,風防1割↑" },
      { pos: 4, row: 2.0, col: 4.0, aggro: 0.17, spdBonus: 0, elemAtkBonus: { aerology: 0.03 }, elemDefBonus: { aerology: 0.10 }, effectText: "風攻3%↑,風防1割↑" },
      { pos: 5, row: 4.0, col: 0.0, aggro: 0.05, spdBonus: -1, elemAtkBonus: { aerology: 0.10 }, elemDefBonus: { aerology: 0.05 }, effectText: "素早1↓,風攻1割↑,風防5%↑" }
    ]
  },
  // 31. パペットアーミー（1行目1・5列:5・4、3行目2・4列:3・2、5行目3列:1）
  puppet_army: {
    name: "パペットアーミー",
    slots: [
      { pos: 1, row: 4.0, col: 2.0, aggro: 0.05, spdBonus: 0, statusResBonus: 0.50, effectText: "状態異常耐性5割↑" },
      { pos: 2, row: 2.0, col: 3.0, aggro: 0.18, spdBonus: 0, statusResBonus: 0.25, effectText: "状態異常耐性25%↑" },
      { pos: 3, row: 2.0, col: 1.0, aggro: 0.17, spdBonus: 0, statusResBonus: 0.25, effectText: "状態異常耐性25%↑" },
      { pos: 4, row: 0.0, col: 4.0, aggro: 0.30, spdBonus: 0, statusResBonus: 0.25, effectText: "状態異常耐性25%↑" },
      { pos: 5, row: 0.0, col: 0.0, aggro: 0.30, spdBonus: 0, statusResBonus: 0.25, effectText: "状態異常耐性25%↑" }
    ]
  },
  // 32. ゴブリンアタック（3行目1・5列:5・4、4行目2・3・4列:3・1・2）
  goblin_offense: {
    name: "ゴブリンアタック",
    slots: [
      { pos: 1, row: 3.0, col: 2.0, aggro: 0.20, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 2, row: 3.0, col: 3.0, aggro: 0.14, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 3, row: 3.0, col: 1.0, aggro: 0.14, spdBonus: 0, physAtkBonus: 0.05, effectText: "物攻5%↑" },
      { pos: 4, row: 2.0, col: 4.0, aggro: 0.26, spdBonus: 1, rangedBonus: 0.05, effectText: "素早1↑,遠5%↑" },
      { pos: 5, row: 2.0, col: 0.0, aggro: 0.26, spdBonus: 1, rangedBonus: 0.05, effectText: "素早1↑,遠5%↑" }
    ]
  }
};