export const WEAPON_SKILLS = {
  "剣": [
    // === 通常習得・閃き技 ===
    { id: "parry", name: "パリイ", bp: 0, power: 0, rnd: 0, count: 1, range: "自身", isCounter: true, counterRate: 0.8, counterAttack: false, playable: true },
    { id: "nagibarai", name: "なぎ払い", bp: 2, power: 10, rnd: 5, count: 1, range: "近", status: "stun" },
    { id: "nidangiri", name: "二段斬り", bp: 3, power: 8, rnd: 5, count: 2, range: "近" },
    { id: "jumonjigiri", name: "十文字斬り", bp: 6, power: 8, rnd: 4, count: 2, attr: "天", range: "近", critTarget: "undead" },
    { id: "mijingiri", name: "みじん斬り", bp: 5, power: 4, rnd: 50, rndMin: -90, count: 5, range: "近" },
    { id: "tanzakugiri", name: "短冊斬り", bp: 11, power: 6, rnd: 5, count: 4, range: "近" },
    { id: "sengiri", name: "線斬り", bp: 14, power: 7, rnd: 4, count: 4, range: "近", playable: true },
    { id: "kuatsuha", name: "空圧波", bp: 8, power: 0, rnd: 0, count: 1, range: "近", percentHpDmg: 0.5 },
    { id: "onsokuken", name: "音速剣", bp: 9, power: 22, rnd: 5, count: 1, attr: "風", range: "遠", playable: true },
    { id: "kousokuken", name: "光速剣", bp: 18, power: 30, rnd: 5, count: 1, range: "遠" },
    { id: "tsumujikaze", name: "つむじ風", bp: 12, power: 20, rnd: 5, count: 1, attr: "風", range: "遠", area: "col" },
    { id: "shinkugiri", name: "真空斬り", bp: 18, power: 25, rnd: 5, count: 1, attr: "風", range: "遠", area: "col", playable: true },
    { id: "zanzouken", name: "残像剣", bp: 20, power: 21, rnd: 5, count: 1, range: "遠", area: "all" },
    { id: "fudouken", name: "不動剣", bp: 24, power: 42, rnd: 5, count: 1, attr: "火", range: "遠", delayTurn: true },

    // === 武器固有技（閃き難度0） ===
    { id: "swarm", name: "スウォーム", bp: 12, power: 12, rnd: 5, count: 1, range: "遠", area: "all", isWeaponSkill: true },
    { id: "rakugetsu", name: "落月破斬", bp: 3, power: 14, rnd: 5, count: 1, attr: "冥", range: "遠", isWeaponSkill: true },
    { id: "suction", name: "サクション", bp: 7, power: 10, rnd: 5, count: 1, attr: "冥", range: "遠", drainHp: true, isWeaponSkill: true },
    { id: "bunshibunkai", name: "分子分解", bp: 9, power: 0, rnd: 0, count: 1, range: "遠", instantDeath: true, isWeaponSkill: true },
    { id: "prominence", name: "プロミネンス斬", bp: 10, power: 24, rnd: 5, count: 1, attr: "火", range: "近", isWeaponSkill: true },
    { id: "furouken", name: "風狼剣", bp: 5, power: 18, rnd: 5, count: 1, attr: "風", range: "遠", isWeaponSkill: true },
    { id: "kouryuuken", name: "咬竜剣", bp: 15, power: 29, rnd: 5, count: 1, attr: "水", range: "遠", isWeaponSkill: true },
    { id: "fuujinken", name: "風神剣", bp: 0, power: 10, rnd: 5, count: 1, attr: "風", range: "近", isWeaponSkill: true },
    { id: "kamaitachi", name: "カマイタチ", bp: 9, power: 15, rnd: 5, count: 1, attr: "風", range: "遠", area: "row", isWeaponSkill: true },
    { id: "inazumagiri", name: "稲妻斬り", bp: 7, power: 19, rnd: 5, count: 1, attr: "風", range: "近", status: "paralyze", isWeaponSkill: true },
    { id: "final_strike", name: "ファイナルストライク", bp: 1, power: 36, rnd: 0, count: 1, attr: "火", range: "遠", area: "circle_large", breaksWeapon: true, isWeaponSkill: true },
    { id: "rosario", name: "ロザリオインペール", bp: 30, power: 46, rnd: 5, count: 1, attr: "天", range: "近", critTarget: "undead", isWeaponSkill: true }
  ],
  "大剣": [
    // === 通常習得・閃き技 ===
    { id: "deflect", name: "ディフレクト", bp: 0, power: 0, rnd: 0, count: 1, range: "自身", isCounter: true, counterRate: 0.7, counterAttack: false, playable: true },
    { id: "makiuchi", name: "巻き打ち", bp: 4, power: 14, rnd: 5, count: 1, range: "近" },
    { id: "mineuchi", name: "みね打ち", bp: 1, power: 0, rnd: 0, count: 1, range: "近", status: "paralyze" },
    { id: "kyougeki", name: "強撃", bp: 6, power: 19, rnd: 30, count: 1, range: "近" },
    { id: "kiriotoshi", name: "切り落とし", bp: 10, power: 22, rnd: 5, count: 1, range: "近", status: "stun" },
    { id: "tsubamegaeshi", name: "ツバメ返し", bp: 21, power: 15, rnd: 10, count: 2, attr: "風", range: "近", status: "stun", playable: true },
    { id: "mizutoriken", name: "水鳥剣", bp: 14, power: 17, rnd: 5, count: 1, attr: "水", range: "近", area: "row" },
    { id: "mubuken", name: "無無剣", bp: 11, power: 26, rnd: 30, count: 1, attr: "冥", range: "近", area: "random", playable: true },
    { id: "nagashigiri", name: "流し斬り", bp: 16, power: 23, rnd: 5, count: 1, range: "近", debuff: "str" },
    { id: "seiryuuken", name: "清流剣", bp: 19, power: 26, rnd: 5, count: 1, attr: "水", range: "近" },
    { id: "midare", name: "乱れ雪月花", bp: 25, power: 42, rnd: 10, count: 1, attr: "水", range: "近", playable: true },
    { id: "mumyou", name: "無明剣", bp: 28, power: 44, rnd: 4, count: 1, attr: "冥", range: "近", playable: true },
    { id: "katsujinken", name: "活人剣", bp: 20, power: 0, rnd: 0, count: 1, range: "自身", fleeEnemy: true },

    // === 武器固有技（閃き難度0） ===
    { id: "rakugetsu_gs", name: "落月破斬", bp: 3, power: 14, rnd: 5, count: 1, attr: "冥", range: "遠", isWeaponSkill: true },
    { id: "taimashinken", name: "退魔神剣", bp: 12, power: 15, rnd: 5, count: 1, range: "遠", area: "all", targetOnly: ["demon", "undead"], isWeaponSkill: true },
    { id: "raisatsuzan", name: "雷殺斬", bp: 9, power: 21, rnd: 5, count: 1, attr: "風", range: "近", isWeaponSkill: true },
    { id: "dancing_sword", name: "ダンシングソード", bp: 11, power: 24, rnd: 5, count: 1, range: "遠", isWeaponSkill: true },
    { id: "sacchuken", name: "殺虫剣", bp: 8, power: 18, rnd: 5, count: 1, range: "近", critTarget: "insect", isWeaponSkill: true },
    { id: "satsujinken", name: "殺人剣", bp: 13, power: 21, rnd: 5, count: 1, range: "近", critTarget: "human", instantDeath: true, isWeaponSkill: true },
    { id: "seikou", name: "聖光", bp: 14, power: 20, rnd: 5, count: 1, attr: "天", range: "遠", area: "all", critTargetOnly: "undead", isWeaponSkill: true },
    { id: "getsuei", name: "月影", bp: 18, power: 15, rnd: 5, count: 1, attr: "冥", range: "遠", area: "all", isWeaponSkill: true },
    { id: "ittouryoudan", name: "一刀両断", bp: 20, power: 32, rnd: 5, count: 1, range: "近", instantDeath: true, isWeaponSkill: true },
    { id: "mugetsu", name: "無月散水", bp: 34, power: 51, rnd: 10, count: 1, range: "近", isWeaponSkill: true }
  ],
  "斧": [
    // === 通常習得・閃き技 ===
    { id: "tomahawk", name: "トマホーク", bp: 2, power: 12, rnd: 5, count: 1, range: "遠" },
    { id: "axe_bomber", name: "アクスボンバー", bp: 6, power: 18, rnd: 5, count: 1, attr: "火", range: "近", playable: true },
    { id: "yoyo", name: "ヨーヨー", bp: 5, power: 7, rnd: 30, count: 4, range: "遠", multiHitByLevel: true, playable: true },
    { id: "daibokudan", name: "大木断", bp: 7, power: 20, rnd: 5, count: 1, range: "近", critTarget: "plant" },
    { id: "hitorijikansa", name: "一人時間差", bp: 9, power: 22, rnd: 5, count: 1, range: "近" },
    { id: "makiwari", name: "マキ割りスペシャル", bp: 13, power: 29, rnd: 5, count: 1, range: "近", critTarget: "plant" },
    { id: "blade_roll", name: "ブレードロール", bp: 18, power: 26, rnd: 5, count: 1, range: "近", area: "circle_medium", playable: true },
    { id: "jigendan", name: "次元断", bp: 17, power: 0, rnd: 0, count: 1, range: "遠", area: "all", instantDeath: true },
    { id: "nabla", name: "高速ナブラ", bp: 20, power: 33, rnd: 5, count: 1, range: "近" },
    { id: "skydrive", name: "スカイドライブ", bp: 24, power: 39, rnd: 20, count: 1, attr: "風", range: "遠", playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "feather_seal", name: "フェザーシール", bp: 5, power: 0, rnd: 0, count: 1, range: "自身", stealth: true, isWeaponSkill: true },
    { id: "denkou_boomerang", name: "電光ブーメラン", bp: 4, power: 17, rnd: 5, count: 1, attr: "風", range: "遠", status: "paralyze", isWeaponSkill: true },
    { id: "shi_no_mai", name: "死の舞い", bp: 14, power: 0, rnd: 0, count: 1, range: "遠", area: "all", instantDeath: true, isWeaponSkill: true },
    { id: "gentai_senshihou", name: "幻体戦士法", bp: 28, power: 0, rnd: 0, count: 1, range: "自身", phantom: true, isWeaponSkill: true },
    { id: "destruction", name: "デストラクション", bp: 22, power: 33, rnd: 5, count: 1, attr: "地", range: "遠", area: "circle_medium", isWeaponSkill: true },
    { id: "fugaku", name: "富岳八景", bp: 31, power: 48, rnd: 30, count: 1, attr: "天", range: "近", isWeaponSkill: true }
  ],
  "棍棒": [
    // === 通常習得・閃き技 ===
    { id: "kaeshizuki", name: "返し突き", bp: 3, power: 14, rnd: 5, count: 1, range: "近" },
    { id: "noutenwari", name: "脳天割り", bp: 5, power: 16, rnd: 5, count: 1, range: "近", status: "sleep" },
    { id: "double_hit", name: "ダブルヒット", bp: 8, power: 11, rnd: 5, count: 2, range: "近" },
    { id: "honekudaki", name: "骨砕き", bp: 9, power: 18, rnd: 5, count: 1, range: "近", debuff: "str" },
    { id: "sakugangeki", name: "削岩撃", bp: 10, power: 6, rnd: 5, count: 4, attr: "地", range: "近", playable: true },
    { id: "jiretsugeki", name: "地裂撃", bp: 12, power: 18, rnd: 5, count: 1, attr: "地", range: "遠", area: "col", status: "stun", groundOnly: true },
    { id: "grand_slam", name: "グランドスラム", bp: 18, power: 20, rnd: 5, count: 1, attr: "地", range: "遠", area: "all", delayTurn: true, groundOnly: true },
    { id: "ozone_beat", name: "オゾンビート", bp: 7, power: 21, rnd: 5, count: 1, attr: "風", range: "近", playable: true },
    { id: "full_flat", name: "フルフラット", bp: 14, power: 26, rnd: 5, count: 1, range: "近", instantDeath: true },
    { id: "kamegoura", name: "かめごうら割り", bp: 21, power: 33, rnd: 5, count: 1, range: "近", defDown: true, playable: true },

    // === 武器固有技（閃き難度0） ===
    { id: "were_buster", name: "ウェアバスター", bp: 4, power: 17, rnd: 5, count: 1, range: "近", critTarget: "therianthrope", isWeaponSkill: true },
    { id: "ugokuna", name: "動くな！", bp: 6, power: 0, rnd: 0, count: 1, range: "遠", area: "all", status: "paralyze", isWeaponSkill: true },
    { id: "spell_enhance", name: "スペルエンハンス", bp: 4, power: 0, rnd: 0, count: 1, range: "味方", buff: "mag", isWeaponSkill: true },
    { id: "shukufuku", name: "祝福", bp: 7, power: 0, rnd: 0, count: 1, range: "味方", buff: "str_mag", isWeaponSkill: true },
    { id: "grand_buster", name: "グランドバスター", bp: 15, power: 17, rnd: 5, count: 1, attr: "地", range: "遠", area: "all", critTarget: "earth_elemental", groundOnly: true, isWeaponSkill: true },
    { id: "seikou_club", name: "聖光", bp: 14, power: 20, rnd: 5, count: 1, attr: "天", range: "遠", area: "all", critTargetOnly: "undead", isWeaponSkill: true },
    { id: "shatter_staff_atk", name: "シャッタースタッフ", bp: 1, power: 45, rnd: 5, count: 1, attr: "火", range: "遠", area: "all", breaksWeapon: true, isWeaponSkill: true },
    { id: "shatter_staff_heal", name: "シャッタースタッフ", bp: 1, power: 0, rnd: 0, count: 1, range: "味方", area: "all", healAll: true, breaksWeapon: true, isWeaponSkill: true },
    { id: "watermoon", name: "ウォータームーン", bp: 28, power: 42, rnd: 3, count: 1, attr: "水", range: "近", debuff: "mag", isWeaponSkill: true }
  ],
  "槍": [
    // === 通常習得・閃き技 ===
    { id: "nidanzuki", name: "二段突き", bp: 5, power: 10, rnd: 5, count: 2, range: "近" },
    { id: "ashibarai", name: "足払い", bp: 2, power: 0, rnd: 0, count: 1, range: "近", area: "row", status: "stun" },
    { id: "kazaguruma", name: "風車", bp: 4, power: 20, rnd: 5, count: 1, range: "自身", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "aiming", name: "エイミング", bp: 7, power: 27, rnd: 30, count: 1, range: "遠", delayTurn: true },
    { id: "kushizashi", name: "くし刺し", bp: 10, power: 17, rnd: 5, count: 1, range: "遠", area: "col" },
    { id: "charge", name: "チャージ", bp: 6, power: 20, rnd: 5, count: 1, attr: "火", range: "近" },
    { id: "inazumazuki", name: "稲妻突き", bp: 10, power: 22, rnd: 5, count: 1, attr: "風", range: "近" },
    { id: "ichimonjizuki", name: "一文字突き", bp: 13, power: 21, rnd: 5, count: 1, range: "遠", area: "col" },
    { id: "kassatsukasekishou", name: "活殺化石衝", bp: 15, power: 25, rnd: 5, count: 1, attr: "地", range: "近", status: "petrify", playable: true },
    { id: "spiral_charge", name: "スパイラルチャージ", bp: 22, power: 8, rnd: 10, count: 4, attr: "火", range: "近", playable: true },
    { id: "kassatsu_juushinshou", name: "活殺獣神衝", bp: 20, power: 29, rnd: 5, count: 1, range: "近", debuff: "str", playable: true },
    { id: "musou", name: "無双三段", bp: 24, power: 13, rnd: 5, count: 3, range: "近", playable: true },
    // === 武器固有技（閃き難度0） ===
    { id: "poseidon_shoot", name: "ポセイドンシュート", bp: 9, power: 22, rnd: 5, count: 1, attr: "水", range: "遠", isWeaponSkill: true },
    { id: "thunderbolt", name: "サンダーボルト", bp: 16, power: 17, rnd: 5, count: 1, attr: "風", range: "遠", area: "all", isWeaponSkill: true },
    { id: "kudariryuu", name: "下り飛竜", bp: 25, power: 43, rnd: 5, count: 1, range: "遠", isWeaponSkill: true },
    { id: "psychobind", name: "サイコバインド", bp: 14, power: 22, rnd: 5, count: 1, attr: "天", range: "遠", area: "circle_medium", status: "paralyze", isWeaponSkill: true },
    { id: "tenimuhou", name: "天衣無縫", bp: 32, power: 50, rnd: 10, count: 1, attr: "天", range: "近", isWeaponSkill: true }
  ],
  "小剣": [
    // === 通常習得・閃き技 ===
    { id: "feint", name: "フェイント", bp: 1, power: 0, rnd: 0, count: 1, range: "近", status: "stun" },
    { id: "kandenshou", name: "感電衝", bp: 3, power: 12, rnd: 5, count: 1, range: "近", status: "paralyze" },
    { id: "matador", name: "マタドール", bp: 5, power: 24, rnd: 5, count: 1, range: "自身", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "sidewinder", name: "サイドワインダー", bp: 5, power: 17, rnd: 5, count: 1, range: "近", instantDeathTarget: "frog" },
    { id: "plasma_thrust", name: "プラズマスラスト", bp: 10, power: 15, rnd: 5, count: 1, attr: "風", range: "遠", area: "row" },
    { id: "snake_shot", name: "スネークショット", bp: 12, power: 17, rnd: 5, count: 1, range: "遠", area: "row", instantDeathTarget: "frog" },
    { id: "marionette_skill", name: "マリオネット", bp: 14, power: 0, rnd: 0, count: 1, range: "遠", area: "all", status: "confuse_target" },
    { id: "genwakuken", name: "幻惑剣", bp: 15, power: 27, rnd: 5, count: 1, range: "近", status: "stun" },
    { id: "midarezuki", name: "乱れ突き", bp: 22, power: 8, rnd: 1, count: 4, range: "近", playable: true },
    { id: "screwdriver", name: "スクリュードライバ", bp: 19, power: 28, rnd: 5, count: 1, range: "近" },
    { id: "final_letter", name: "ファイナルレター", bp: 23, power: 38, rnd: 10, count: 1, attr: "火", range: "近", instantDeath: true, playable: true },
    // === 武器固有技（閃き難度0） ===
    { id: "mad_biter", name: "マッドバイター", bp: 4, power: 15, rnd: 5, count: 1, attr: "冥", range: "近", status: "berserk", isWeaponSkill: true },
    { id: "suction_ss", name: "サクション", bp: 7, power: 10, rnd: 5, count: 1, attr: "冥", range: "遠", drainHp: true, isWeaponSkill: true },
    { id: "karyu_shutsuisui", name: "火龍出水", bp: 99, power: 50, rnd: 5, count: 1, range: "味方", area: "all", healAll: true, status: "berserk", isWeaponSkill: true },
    { id: "hyakkaryouran", name: "百花繚乱", bp: 16, power: 29, rnd: 5, count: 1, range: "近", instantDeath: true, isWeaponSkill: true },
    { id: "final_strike_ss", name: "ファイナルストライク", bp: 1, power: 36, rnd: 0, count: 1, attr: "火", range: "遠", area: "circle_large", breaksWeapon: true, isWeaponSkill: true },
    { id: "temptation_skill", name: "テンプテーション", bp: 33, power: 25, rnd: 5, count: 1, range: "遠", area: "all", status: "charm", isWeaponSkill: true }
  ],
  "弓": [
    // === 通常習得・閃き技 ===
    { id: "id_break", name: "イド・ブレイク", bp: 3, power: 14, rnd: 5, count: 1, range: "遠", status: "confuse" },
    { id: "detarameya", name: "でたらめ矢", bp: 5, power: 12, rnd: 50, rndMin: -90, count: 1, range: "遠", area: "all" },
    { id: "kagenui", name: "影ぬい", bp: 2, power: 0, rnd: 0, count: 1, range: "遠", status: "paralyze" },
    { id: "nihonuchi", name: "二本撃ち", bp: 5, power: 10, rnd: 5, count: 2, range: "遠" },
    { id: "beast_slayer", name: "ビーストスレイヤー", bp: 8, power: 22, rnd: 5, count: 1, range: "遠", critTarget: "beast" },
    { id: "rakuhouha", name: "落鳳破", bp: 12, power: 25, rnd: 5, count: 1, attr: "風", range: "遠", critTarget: "floating" },
    { id: "shunsoku", name: "瞬速の矢", bp: 10, power: 23, rnd: 5, count: 1, attr: "風", range: "遠", nextFirst: true, playable: true, allowSecondWeapon: true },
    { id: "arrow_rain", name: "アローレイン", bp: 14, power: 16, rnd: 20, count: 1, range: "遠", area: "all" },
    { id: "kageya", name: "影矢", bp: 16, power: 27, rnd: 30, count: 1, attr: "冥", range: "遠", instantDeath: true, playable: true },
    { id: "barrage", name: "バラージシュート", bp: 26, power: 24, rnd: 10, count: 1, range: "遠", area: "all" },
    { id: "izuna", name: "イヅナ", bp: 20, power: 30, rnd: -19.5, rndMin: -19.5, count: 1, attr: "風", range: "遠", area: "col" },
    // === 武器固有技（閃き難度0） ===
    { id: "minashineya", name: "皆死ね矢", bp: 15, power: 0, rnd: 0, count: 1, range: "遠", area: "all", instantDeath: true, isWeaponSkill: true },
    { id: "starlight_arrow", name: "スターライトアロー", bp: 30, power: 30, rnd: 5, count: 1, attr: "天", range: "遠", area: "all", delayTurn: true, isWeaponSkill: true },
    { id: "life_steal_bow", name: "ライフスティール", bp: 29, power: 29, rnd: 0, count: 1, attr: "冥", range: "遠", drainLpOnKill: true, isWeaponSkill: true }
  ],
  "体術": [
    // === 通常習得・閃き技 ===
    { id: "shuukihou", name: "集気法", bp: 5, power: 200, rnd: 0, count: 1, range: "自身", healSelf: true },
    { id: "nekodamashi", name: "ネコだまし", bp: 1, power: 0, rnd: 0, count: 1, range: "近", status: "stun" },
    { id: "kick", name: "キック", bp: 0, power: 10, rnd: 5, count: 1, range: "近" },
    { id: "sobat", name: "ソバット", bp: 3, power: 16, rnd: 5, count: 1, range: "近" },
    { id: "counter", name: "カウンター", bp: 3, power: 22, rnd: 5, count: 1, range: "自身", isCounter: true, counterRate: 0.5, counterAttack: true, playable: true },
    { id: "kidan", name: "気弾", bp: 5, power: 19, rnd: 1, count: 1, attr: "天", range: "遠" },
    { id: "corkscrew", name: "コークスクリュー", bp: 7, power: 21, rnd: 1, count: 1, range: "近" },
    { id: "fudou_kanashibari", name: "不動金しばり", bp: 3, power: 0, rnd: 0, count: 1, range: "遠", status: "paralyze" },
    { id: "machinegun_jab", name: "マシンガンジャブ", bp: 12, power: 5, rnd: 0, count: 5, attr: "火", range: "近", playable: true },
    { id: "capoeira_kick", name: "カポエラキック", bp: 10, power: 23, rnd: 5, count: 1, range: "遠", status: "paralyze", playable: true },
    { id: "jolt_counter", name: "ジョルトカウンター", bp: 6, power: 27, rnd: 5, count: 1, range: "自身", isCounter: true, counterRate: 0.4, counterAttack: true, playable: true },
    { id: "quadruple", name: "クワドラブル", bp: 19, power: 8, rnd: 1, count: 4, range: "近" },
    { id: "berserk_skill", name: "ベルセルク", bp: 9, power: 250, rnd: 0, count: 1, range: "自身", healSelf: true, status: "berserk" },
    { id: "kassatsu_hajahou", name: "活殺破邪法", bp: 15, power: 28, rnd: 0, count: 1, attr: "天", range: "遠", critTarget: "undead", playable: true },
    { id: "senju_kannon", name: "千手観音", bp: 27, power: 45, rnd: 0, count: 1, range: "近", playable: true },
    // === 固有技（閃き難度0） ===
    { id: "fumitsuke", name: "ふみつけ", bp: 15, power: 29, rnd: 5, count: 1, range: "近", scaleWithHp: true, isWeaponSkill: true },
    { id: "salamander_claw", name: "サラマンダークロー", bp: 3, power: 16, rnd: 5, count: 1, attr: "火", range: "近", status: "stun", isSpellTech: true, isWeaponSkill: true },
    { id: "sekiryuha_ma", name: "赤竜波", bp: 12, power: 19, rnd: 5, count: 1, attr: "火", range: "遠", area: "all", isSpellTech: true, isWeaponSkill: true },
    { id: "jigokusousappou", name: "地獄爪殺法", bp: 11, power: 18, rnd: 5, count: 1, attr: "冥", range: "遠", area: "row", status: "poison", isWeaponSkill: true },
    { id: "buchikamashi", name: "ぶちかまし", bp: 36, power: 33, rnd: 40, count: 1, attr: "地", range: "遠", area: "all", isWeaponSkill: true }
  ]
};

// 全術マスタデータ（基本術・合成術・冥術・冥合成術）
export const ALL_SPELLS = [
  // === 火術 ===
  { id: "fireball", name: "ファイアーボール", bp: 2, type: "magic_dmg", power: 10, rnd: 20, attr: "火", range: "遠", playable: true },
  { id: "fireball_lv2", name: "ファイアーボールLv2", bp: 6, type: "magic_dmg", power: 10, rnd: 20, attr: "火", range: "遠", area: "circle_medium" },
  { id: "self_burning", name: "セルフバーニング", bp: 5, type: "buff_self_burning", power: 25, rnd: 5, attr: "火", range: "自身", isCounter: true },
  { id: "flame_whip", name: "フレイムウィップ", bp: 8, type: "magic_dmg", power: 20, rnd: 20, attr: "火", range: "遠", status: "paralyze" },
  { id: "kokutenha", name: "黒点破", bp: 12, type: "magic_instant_death", power: 0, rnd: 0, attr: "火", range: "遠", instantDeath: true },
  { id: "reviver", name: "リヴァイヴァ", bp: 50, type: "buff_revive", power: 0, rnd: 0, attr: "火", range: "味方" },

  // === 水術 ===
  { id: "water_gun", name: "ウォーターガン", bp: 3, type: "magic_dmg", power: 12, rnd: 5, attr: "水", range: "遠", playable: true },
  { id: "water_gun_lv2", name: "ウォーターガンLv2", bp: 9, type: "magic_dmg", power: 12, rnd: 5, attr: "水", range: "遠", area: "col", defDown: true },
  { id: "water_of_life", name: "生命の水", bp: 3, type: "magic_heal", power: 150, rnd: 0, attr: "水", range: "味方", playable: true },
  { id: "water_of_life_lv2", name: "生命の水Lv2", bp: 9, type: "magic_heal", power: 150, rnd: 0, attr: "水", range: "味方", cureStatus: ["sleep"] },
  { id: "water_of_life_lv3", name: "生命の水Lv3", bp: 16, type: "magic_heal", power: 250, rnd: 0, attr: "水", range: "味方", cureStatus: ["sleep", "paralyze"] },
  { id: "genki_no_mizu", name: "元気の水", bp: 4, type: "magic_cure", power: 0, rnd: 0, attr: "水", range: "味方", cureAllExcept: ["petrify", "stun"] },
  { id: "kirigakure", name: "霧隠れ", bp: 8, type: "buff_stealth", power: 0, rnd: 0, attr: "水", range: "味方", playable: true },
  { id: "mizumai", name: "水舞い", bp: 6, type: "buff_water_dance", power: 0, rnd: 0, attr: "水", range: "味方", pDefBonus: 40, waterMitigation: 0.2 },
  { id: "quick_time", name: "クイックタイム", bp: 60, type: "buff_quick_time", power: 0, rnd: 0, attr: "水", range: "味方", area: "all" },

  // === 地術 ===
  { id: "rock_crash", name: "ロッククラッシュ", bp: 5, type: "magic_dmg", power: 18, rnd: 30, attr: "地", range: "遠", playable: true },
  { id: "kongouryoku", name: "金剛力", bp: 3, type: "buff_str", power: 0, rnd: 0, attr: "地", range: "味方", playable: true },
  { id: "ashigarame", name: "足がらめ", bp: 4, type: "magic_status", power: 0, rnd: 0, attr: "地", range: "遠", area: "all", status: "stun", groundOnly: true },
  { id: "earth_heal", name: "アースヒール", bp: 5, type: "magic_heal", power: 200, rnd: 0, attr: "地", range: "味方" },
  { id: "stone_shower", name: "ストーンシャワー", bp: 22, type: "magic_dmg", power: 21, rnd: 30, attr: "地", range: "遠", area: "all" },
  { id: "kongou_tate", name: "金剛盾", bp: 15, type: "buff_shield_kongou", power: 0, rnd: 0, attr: "地", range: "味方", physAndEarthMitigation: 0.7 },

  // === 風術 ===
  { id: "wind_cutter", name: "ウインドカッター", bp: 4, type: "magic_dmg", power: 13, rnd: 5, attr: "風", range: "遠", playable: true },
  { id: "air_screen", name: "エアスクリーン", bp: 6, type: "buff_air_screen", power: 0, rnd: 0, attr: "風", range: "味方", pDefBonus: 40, windMitigation: 0.2 },
  { id: "missile_guard", name: "ミサイルガード", bp: 11, type: "buff_missile_guard", power: 0, rnd: 0, attr: "風", range: "味方", area: "all" },
  { id: "tairyoku_kyuushuu", name: "体力吸収", bp: 7, type: "magic_dmg", power: 9, rnd: 5, attr: "風", range: "遠", drainHp: true, playable: true },
  { id: "fuujinken_spell", name: "風神剣", bp: 14, type: "buff_equip_fuujinken", power: 10, rnd: 5, attr: "風", range: "近" },

  // === 天術 ===
  { id: "light_ball", name: "ライトボール", bp: 3, type: "magic_dmg", power: 4, rnd: 30, attr: "天", range: "遠", area: "all", status: "blind", playable: true },
  { id: "gekkou", name: "月光", bp: 4, type: "magic_heal", power: 200, rnd: 0, attr: "天", range: "味方" },
  { id: "gekkou_lv2", name: "月光Lv2", bp: 12, type: "magic_heal", power: 200, rnd: 0, attr: "天", range: "味方", cureStatus: ["blind"] },
  { id: "taiyou_kousen", name: "太陽光線", bp: 10, type: "magic_dmg", power: 22, rnd: 20, attr: "天", range: "遠", critTarget: "undead" },
  { id: "sword_barrier", name: "ソードバリア", bp: 12, type: "buff_sword_barrier", power: 0, rnd: 0, attr: "天", range: "自身", duration: 4 },
  { id: "galaxy", name: "ギャラクシィ", bp: 38, type: "magic_dmg", power: 35, rnd: 20, attr: "天", range: "遠", area: "all", ignoreGuard: true },

  // === 冥術 ===
  { id: "pain", name: "ペイン", bp: 2, type: "magic_dmg", power: 12, rnd: 30, attr: "冥", range: "遠", status: "stun", playable: true },
  { id: "horror", name: "ホラー", bp: 4, type: "magic_status", power: 0, rnd: 0, attr: "冥", range: "遠", status: "confuse" },
  { id: "claw_extend", name: "クロウエクステンド", bp: 12, type: "buff_claw_extend", power: 12, rnd: 5, attr: "冥", range: "近", isSpellTech: true },
  { id: "deadly_drive", name: "デッドリードライブ", bp: 15, type: "magic_debuff", power: 0, rnd: 0, attr: "冥", range: "遠", area: "all", debuff: "all" },
  { id: "shadow_servant", name: "シャドウサーバント", bp: 20, type: "buff_shadow_servant", power: 0, rnd: 0, attr: "冥", range: "自身" },

  // === 合成術 ===
  { id: "saint_fire", name: "セイントファイア", bp: 10, type: "magic_dmg", power: 30, rnd: 20, attr: "天", attrs: ["天", "火"], range: "遠", area: "row", critTargetOnly: ["undead", "demon"] },
  { id: "crimson_flare", name: "クリムゾンフレア", bp: 30, type: "magic_dmg", power: 45, rnd: 20, attr: "火", attrs: ["火", "天"], range: "遠", status: "blind", debuff: "res" },
  { id: "flash_fire", name: "フラッシュファイア", bp: 28, type: "magic_dmg", power: 28, rnd: 5, attr: "火", attrs: ["火", "天"], range: "遠", area: "all", status: "paralyze", critTarget: "undead" },
  { id: "arc_thunder", name: "アークサンダー", bp: 13, type: "magic_dmg", power: 18, rnd: 5, attr: "天", attrs: ["天", "地"], range: "遠", area: "circle_medium" },
  { id: "light_wall", name: "光の壁", bp: 35, type: "buff_light_wall", power: 0, rnd: 0, attr: "天", attrs: ["天", "地"], range: "味方", area: "all", allMitigation: 0.6 },
  { id: "light_wall_lv2", name: "光の壁Lv2", bp: 35, type: "buff_light_wall_lv2", power: 20, rnd: 5, attr: "天", attrs: ["天", "地"], range: "味方", area: "all", allMitigation: 0.6, endTurnAllDmg: true },
  { id: "fire_wall", name: "炎の壁", bp: 20, type: "buff_fire_wall", power: 0, rnd: 0, attr: "火", attrs: ["火", "地"], range: "味方", area: "all", nullifyAttrs: ["火", "水"], playable: true },
  { id: "fire_wall_lv2", name: "炎の壁Lv2", bp: 20, type: "buff_fire_wall_lv2", power: 16, rnd: 5, attr: "火", attrs: ["火", "地"], range: "味方", area: "all", nullifyAttrs: ["火", "水"], endTurnAllDmg: true },
  { id: "heat_hand", name: "ヒートハンド", bp: 16, type: "buff_heat_hand", power: 10, rnd: 5, attr: "火", attrs: ["火", "地"], range: "遠", isSpellTech: true },
  { id: "elixir", name: "エリクサー", bp: 32, type: "magic_heal", power: 0, rnd: 0, attr: "水", attrs: ["水", "地"], range: "味方", fullHeal: true, playable: true },
  { id: "ryuumyaku", name: "竜脈", bp: 12, type: "buff_ryuumyaku", power: 0, rnd: 0, attr: "地", attrs: ["地", "水"], range: "自身" },
  { id: "neppuu", name: "熱風", bp: 15, type: "magic_dmg", power: 15, rnd: 20, attr: "火", attrs: ["火", "風"], range: "遠", area: "all", debuff: "spd" },
  { id: "fire_storm", name: "ファイアストーム", bp: 26, type: "magic_dmg", power: 30, rnd: 20, attr: "火", attrs: ["火", "風"], range: "遠", area: "all", clearLeyline: true, playable: true },
  { id: "youseikou", name: "妖精光", bp: 7, type: "buff_spd", power: 0, rnd: 0, attr: "風", attrs: ["風", "天"], range: "自身" },
  { id: "taiyoufuu", name: "太陽風", bp: 25, type: "magic_dmg", power: 25, rnd: 5, attr: "風", attrs: ["風", "天"], range: "遠", area: "all" },
  { id: "restoration", name: "レストレーション", bp: 30, type: "magic_heal_all", power: 100, rnd: 0, attr: "風", attrs: ["風", "天"], range: "味方", area: "all", cureAll: true },
  { id: "cyclone_squeeze", name: "サイクロンスクィーズ", bp: 12, type: "magic_dmg", power: 24, rnd: 20, attr: "風", attrs: ["風", "水"], range: "遠", status: "stun" },
  { id: "shourai", name: "召雷", bp: 21, type: "magic_dmg", power: 30, rnd: 20, attr: "風", attrs: ["風", "水"], range: "遠", area: "circle_medium" },
  { id: "diamond_dust", name: "ダイアモンドダスト", bp: 13, type: "magic_dmg", power: 15, rnd: 5, attr: "水", attrs: ["水", "天"], range: "遠", area: "all" },
  { id: "prism_light", name: "プリズムライト", bp: 11, type: "magic_status", power: 0, rnd: 0, attr: "水", attrs: ["水", "天"], range: "遠", area: "all", status: "confuse" },

  // === 冥合成術 ===
  { id: "hellfire", name: "ヘルファイア", bp: 9, type: "magic_dmg", power: 21, rnd: 5, attr: "冥", attrs: ["冥", "火"], range: "遠" },
  { id: "ghost_light", name: "ゴーストライト", bp: 12, type: "magic_status", power: 0, rnd: 0, attr: "冥", attrs: ["冥", "火"], range: "遠", status: "charm" },
  { id: "sand_storm", name: "サンドストーム", bp: 14, type: "magic_dmg", power: 14, rnd: 5, attr: "冥", attrs: ["冥", "地"], range: "遠", area: "all", status: "blind" },
  { id: "wraith_form", name: "レイスフォーム", bp: 17, type: "buff_wraith_form", power: 0, rnd: 0, attr: "冥", attrs: ["冥", "地"], range: "自身", lpCost: 1 },
  { id: "debris_flow", name: "デブリスフロー", bp: 29, type: "magic_dmg", power: 27, rnd: 20, attr: "冥", attrs: ["冥", "地"], range: "遠", area: "all", defDown: true, ignoreMagicShield: true, playable: true },
  { id: "dark_sphere", name: "ダークスフィア", bp: 12, type: "magic_percent_hp", power: 0, rnd: 0, attr: "冥", attrs: ["冥", "風"], range: "遠", percentHpDmg: 0.5 },
  { id: "vortex", name: "ヴォーテクス", bp: 18, type: "magic_dispel", power: 0, rnd: 0, attr: "冥", attrs: ["冥", "風"], range: "敵味方", area: "all" },
  { id: "poisonous_blow", name: "ポイゾナスブロウ", bp: 8, type: "magic_dmg", power: 16, rnd: 5, attr: "冥", attrs: ["冥", "水"], range: "遠", status: "poison", playable: true },
  { id: "ill_storm", name: "イルストーム", bp: 14, type: "magic_status", power: 0, rnd: 0, attr: "冥", attrs: ["冥", "水"], range: "遠", area: "all", status: "poison" },
  { id: "death_rain", name: "デスレイン", bp: 19, type: "magic_dmg", power: 18, rnd: 5, attr: "冥", attrs: ["冥", "水"], range: "遠", area: "all", instantDeath: true }
];

// 選択された術系統配列（例: ["天", "火", "地"]）から使用可能かつ実装済みの術を全て抽出
export function getAvailableSpells(selectedElements = [], equippedItems = []) {
  const active = new Set(selectedElements.filter(Boolean));
  const weaponSpells = new Set(
    equippedItems.map(item => item?.weaponSpell).filter(Boolean)
  );

  return ALL_SPELLS.filter(spell => {
    if (!spell.playable) return false;
    if (weaponSpells.has(spell.id)) return true;
    if (active.size === 0) return false;
    if (spell.attrs) {
      return spell.attrs.every(a => active.has(a));
    }
    return active.has(spell.attr);
  });
}

// 見切り
export const EVASIONS = [
  { id: "none_ev", name: "なし", selectable: true, sparkRate: 0 },
  // 〇：編成選択可 ＋ 戦闘中閃き可（PT誰かが編成装備時は閃かない）
  { id: "temptation", name: "テンプテーション", targetSkill: "テンプテーション", mark: "〇", selectable: true, sparkRate: 0.098 },
  { id: "nidan_zuki", name: "二段突き", targetSkill: "二段突き", mark: "〇", selectable: true, sparkRate: 0.098 },
  { id: "kassatsu", name: "活殺獣神衝", targetSkill: "活殺獣神衝", mark: "〇", selectable: true, sparkRate: 0.098 },
  { id: "honekudaki", name: "骨砕き", targetSkill: "骨砕き", mark: "〇", selectable: true, sparkRate: 0.098 },
  { id: "double_hit", name: "ダブルヒット", targetSkill: "ダブルヒット", mark: "〇", selectable: true, sparkRate: 0.098 },
  { id: "skewer_ev", name: "くし刺し", targetSkill: "くし刺し", sparkRate: 0.15, selectable: true },
  // ✕・☆：編成選択可 ＋ 戦闘中閃き不可
  { id: "marionette", name: "マリオネット", targetSkill: "マリオネット", mark: "✕", selectable: true, sparkRate: 0 },
  { id: "soul_steal", name: "ソウルスティール", targetSkill: "ソウルスティール", mark: "☆", selectable: true, sparkRate: 0 },
  // △：編成選択不可 ＋ 戦闘中閃き可
  { id: "nagashigiri", name: "流し斬り", targetSkill: "流し斬り", mark: "△", selectable: false, sparkRate: 0.0941 },
  { id: "midare_zuki", name: "乱れ突き", targetSkill: "乱れ突き", mark: "△", selectable: false, sparkRate: 0.0941 },
  { id: "plasma_thrust", name: "プラズマスラスト", targetSkill: "プラズマスラスト", mark: "△", selectable: false, sparkRate: 0.051 },
  { id: "full_flat", name: "フルフラット", targetSkill: "フルフラット", mark: "△", selectable: false, sparkRate: 0.098 }
];

// 陣形
export const FORMATIONS = {
  phoenix_dance: {
    name: "鳳天舞の陣",
    slots: [
      { pos: 1, row: 2.2, col: 2, aggro: 0.70, spdBonus: 0, defBonus: 0.20, shieldBonus: 0.20, effectText: "盾発動率Up大、防御20%Up" },
      { pos: 2, row: 0.7, col: 3.5, aggro: 0.10, spdBonus: -1, shieldBonus: 0.10, effectText: "盾発動率Up小、素早さ-1" },
      { pos: 3, row: 0.7, col: 0.5, aggro: 0.10, spdBonus: -1, shieldBonus: 0.10, effectText: "盾発動率Up小、素早さ-1" },
      { pos: 4, row: 3.7, col: 3.5, aggro: 0.05, spdBonus: -1, shieldBonus: 0.10, effectText: "盾発動率Up小、素早さ-1" },
      { pos: 5, row: 3.7, col: 0.5, aggro: 0.05, spdBonus: -1, shieldBonus: 0.10, effectText: "盾発動率Up小、素早さ-1" }
    ]
  },
  imperial_arrow: {
    name: "インペリアルアロー",
    slots: [
      { pos: 1, row: 2.2, col: 2, aggro: 0.10, spdBonus: 1, effectText: "素早さ+1" },
      { pos: 2, row: 3.8, col: 2, aggro: 0.02, spdBonus: 1, effectText: "素早さ+1" },
      { pos: 3, row: 0.7, col: 2, aggro: 0.80, spdBonus: 3, postGuard: true, effectText: "素早さ+3、行動後防御" },
      { pos: 4, row: 3.0, col: 3.5, aggro: 0.04, spdBonus: 1, effectText: "素早さ+1" },
      { pos: 5, row: 3.0, col: 0.5, aggro: 0.04, spdBonus: 1, effectText: "素早さ+1" }
    ]
  },
  dragon_stance: {
    name: "龍陣",
    slots: [
      { pos: 1, row: 0.5, col: 2, aggro: 0.30, spdBonus: 3, postGuard: true, meleeBonus: 0.10, effectText: "素早さ+3、近距離攻撃+10%、行動後防御" },
      { pos: 2, row: 1.5, col: 3.5, aggro: 0.18, spdBonus: 0, effectText: "" },
      { pos: 3, row: 2.2, col: 2.5, aggro: 0.18, spdBonus: 0, effectText: "" },
      { pos: 4, row: 3.0, col: 1.5, aggro: 0.08, spdBonus: 0, effectText: "" },
      { pos: 5, row: 3.6, col: 0.5, aggro: 0.26, spdBonus: -3, rangedBonus: 0.10, effectText: "素早さ-3、遠距離攻撃+10%" }
    ]
  }
};

