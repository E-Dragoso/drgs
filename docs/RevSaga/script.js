(() => {
    'use strict';

    // =========================================================================
    // 定数・マスタデータ
    // =========================================================================
    const STORAGE_KEY = 'rs2r_kawazanyo_state_v3';
    const INITIAL_YEAR = 1000;
    const ELAPSED_YEAR_DIVISOR = 32;
    const INITIAL_HIRAGA_GENERATION = 3;
    const FINAL_EMPEROR_HERO_THRESHOLD = 5;
    const TOAST_DURATION_MS = 2400;

    // 敵勢力レベル参照テーブル（Lv.1〜Lv.16）
    const ENEMY_LEVEL_TABLE = Object.freeze([
        { level: 1, threshold: 0 },
        { level: 2, threshold: 300 },
        { level: 3, threshold: 600 },
        { level: 4, threshold: 1100 },
        { level: 5, threshold: 1600 },
        { level: 6, threshold: 2100 },
        { level: 7, threshold: 2600 },
        { level: 8, threshold: 3100 },
        { level: 9, threshold: 3600 },
        { level: 10, threshold: 4100 },
        { level: 11, threshold: 4600 },
        { level: 12, threshold: 5100 },
        { level: 13, threshold: 5600 },
        { level: 14, threshold: 6100 },
        { level: 15, threshold: 6600 },
        { level: 16, threshold: 7100 }
    ]);

    // イベントポイント → 敵勢力ポイント換算表
    const EVENT_POINT_TO_ENEMY_FORCE = Object.freeze({
        1: 50,
        3: 100,
        4: 150,
        8: 250,
        15: 50
    });

    // 七英雄撃破イベント名セット
    const SEVEN_HERO_EVENTS = new Set([
        'クジンシー撃破',
        'ダンターグ撃破',
        'ボクオーン撃破',
        'ノエル撃破',
        'ロックブーケ撃破',
        'スービエ撃破',
        'ワグナス撃破'
    ]);

    // 特殊ルール対象イベント名セット
    const CORONATION_EVENTS = new Set(['JR戴冠', '戴冠']);
    const EDITABLE_BATTLES_EVENTS = new Set(['クジンシーの館', '東のダンジョン']);
    // 戦闘による加算Ptを計上しないイベント（イベントPt換算分は通常通り加算、eraBattles計上も行う）
    const SKIP_BATTLE_PT_EVENTS = new Set(['東のダンジョン']);
    const LOCKED_ORDER_EVENTS = new Set([
        '封印の地',
        'ウオッチマンの巣',
        'クジンシーの館',
        'レオンの死',
        'ゴブリン襲撃',
        'クジンシー撃破',
        'JR戴冠'
    ]);
    const FINAL_ERA_ONLY_EVENTS = new Set(['クジンシー2撃破']);

    // 単一前提イベント（キー発生には値のイベントの先行達成が必要）
    const SIMPLE_PREREQUISITES = Object.freeze({
        'クローラー撃破': 'ゼラチナスマター撃破',
        '宝石鉱山': 'ゼラチナスマター撃破',
        'ルドン平定': '宝石鉱山',
        'ザ・ドラゴンと戦闘': 'クローラー撃破',
        '東のダンジョン': 'ルドン平定',
        '南のダンジョン': '東のダンジョン',
        'ナゼール平定': '南のダンジョン',
        '子供と子ムー救出': 'ナゼール平定',
        'クィーン撃破': 'モールの穴',
        'サバンナ平定': 'クィーン撃破'
    });

    const JUMP_CONDITION_TOOLTIPS = Object.freeze({
        A: '条件A（現年代イベントPt15以上＋字幕）により年代ジャンプ発生',
        B: '条件B（現年代イベントPt8〜14＋戦闘80回以上または字幕前Pt≧戦闘数÷16の余り）により年代ジャンプ発生',
        C: '条件C（七英雄5人以上撃破＋字幕）により最終皇帝へ移行'
    });

    // 初期プリセットデータ（全41件・順番厳守）
    const PRESET_EVENTS = Object.freeze([
        { name: '封印の地', pt: 1, battle: 4, sub: false, orderLocked: true },
        { name: 'ウオッチマンの巣', pt: 1, battle: 1, sub: false, orderLocked: true },
        { name: 'クジンシーの館', pt: 0, battle: 2, sub: false, orderLocked: true, editableBattles: true },
        { name: 'レオンの死', pt: 1, battle: 0, sub: false, orderLocked: true },
        { name: 'ゴブリン襲撃', pt: 1, battle: 4, sub: false, orderLocked: true },
        { name: 'ゴブリンの穴', pt: 1, battle: 1, sub: false },
        { name: 'クジンシー撃破', pt: 1, battle: 2, sub: false, hero: true, orderLocked: true },
        { name: 'JR戴冠', pt: 0, battle: 0, sub: false, coronation: true, orderLocked: true },
        { name: 'ディープワン撃破', pt: 1, battle: 1, sub: false },
        { name: '運河要塞解放', pt: 8, battle: 1, sub: true },
        { name: 'ゼラチナスマター撃破', pt: 1, battle: 1, sub: false },
        { name: 'クローラー撃破', pt: 1, battle: 1, sub: false },
        { name: 'ザ・ドラゴンと戦闘', pt: 1, battle: 1, sub: false },
        { name: 'メルー平定', pt: 4, battle: 0, sub: true },
        { name: '宝石鉱山', pt: 0, battle: 1, sub: true },
        { name: 'ルドン平定', pt: 4, battle: 0, sub: true },
        { name: '東のダンジョン', pt: 1, battle: 0, sub: false, editableBattles: true },
        { name: '南のダンジョン', pt: 4, battle: 1, sub: false },
        { name: 'ナゼール平定', pt: 1, battle: 0, sub: true },
        { name: '子供と子ムー救出', pt: 1, battle: 0, sub: true },
        { name: '詩人の洞窟', pt: 1, battle: 1, sub: false },
        { name: 'モールの穴', pt: 0, battle: 1, sub: false },
        { name: 'クィーン撃破', pt: 3, battle: 1, sub: false },
        { name: 'サバンナ平定', pt: 1, battle: 0, sub: true },
        { name: '北ロンギット平定', pt: 4, battle: 0, sub: true },
        { name: 'ギャロンの側近撃破', pt: 4, battle: 2, sub: false },
        { name: 'ギャロン追放', pt: 1, battle: 0, sub: true },
        { name: '幻の人魚追跡', pt: 15, battle: 1, sub: true },
        { name: '亡霊ギャロン撃破', pt: 4, battle: 1, sub: false },
        { name: '南ロンギット平定', pt: 1, battle: 0, sub: true },
        { name: 'カンバーランド平定', pt: 8, battle: 1, sub: true },
        { name: '溶岩を固める', pt: 3, battle: 0, sub: false },
        { name: 'コムルーン平定', pt: 1, battle: 0, sub: true },
        { name: '溶岩を破壊する', pt: 3, battle: 1, sub: false },
        { name: 'ボクオーン撃破', pt: 8, battle: 2, sub: true, hero: true },
        { name: 'ロックブーケ撃破', pt: 8, battle: 2, sub: true, hero: true },
        { name: 'ノエル撃破', pt: 4, battle: 1, sub: false, hero: true },
        { name: 'ダンターグ撃破', pt: 8, battle: 1, sub: false, hero: true },
        { name: 'クジンシー2撃破', pt: 0, battle: 1, sub: false, finalEraOnly: true },
        { name: 'スービエ撃破', pt: 8, battle: 1, sub: true, hero: true },
        { name: 'ワグナス撃破', pt: 8, battle: 1, sub: true, hero: true }
    ]);

    const BLOCKED_INTEGER_KEYS = new Set(['e', 'E', '+', '-', '.']);
    const BLOCKED_DECIMAL_KEYS = new Set(['e', 'E', '+']);

    // =========================================================================
    // アプリケーション状態 & DOMキャッシュ
    // =========================================================================
    const state = {
        rows: [],
        customColumns: [], // [{ id: 'col-...', name: '' }]
        lastSummary: createInitialSummary(),
        toastTimer: null,
        drag: null
    };

    const dom = {
        thead: document.getElementById('table-head'),
        tbody: document.getElementById('table-body'),
        tableScroll: document.getElementById('table-scroll'),
        refModal: document.getElementById('ref-modal'),
        resetModal: document.getElementById('reset-modal'),
        toast: document.getElementById('toast'),
        importInput: document.getElementById('input-import-json')
    };

    // =========================================================================
    // ユーティリティ関数
    // =========================================================================
    function createInitialSummary() {
        return {
            year: INITIAL_YEAR,
            generation: INITIAL_HIRAGA_GENERATION,
            isFinalEmperor: false,
            jumpCount: 0,
            cumulativeEnemyPts: 0,
            totalBattles: 0,
            enemyLevel: 1,
            sevenHeroesDefeated: 0
        };
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function parseNonNegativeInt(val) {
        const parsed = parseInt(val, 10);
        return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    }

    /**
     * 数値文字列のサニタイズ（空欄はそのまま許容）
     */
    function sanitizeNumericString(val) {
        if (val === null || val === undefined) return '';
        const str = String(val).trim();
        if (str === '') return '';

        // 先頭マイナスと小数点を1つまで許可し、それ以外の文字を除去
        let cleaned = str.replace(/[^0-9.-]/g, '');
        const hasLeadingMinus = cleaned.startsWith('-');
        cleaned = (hasLeadingMinus ? '-' : '') + cleaned.replace(/-/g, '');

        const dotParts = cleaned.split('.');
        if (dotParts.length > 2) {
            cleaned = `${dotParts[0]}.${dotParts.slice(1).join('')}`;
        }
        return cleaned;
    }

    function generateId(prefix, suffix) {
        const rand = suffix !== undefined ? suffix : Math.floor(Math.random() * 1000);
        return `${prefix}-${Date.now()}-${rand}`;
    }

    function findElementByDataset(container, selector, datasetKey, value) {
        return Array.from(container.querySelectorAll(selector))
            .find((el) => el.dataset[datasetKey] === value) || null;
    }

    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add('is-visible');
        if (state.toastTimer) clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(() => {
            dom.toast.classList.remove('is-visible');
        }, TOAST_DURATION_MS);
    }

    /**
     * チェックONの行群の末尾インデックスを返す（ON行が0件なら -1）
     */
    function findLastEnabledIndex() {
        for (let i = state.rows.length - 1; i >= 0; i--) {
            if (state.rows[i].enabled) return i;
        }
        return -1;
    }

    // =========================================================================
    // データモデル・永続化（localStorage / JSON）
    // =========================================================================
    function isBattlesEditable(row) {
        return row.isCustom || Boolean(row.editableBattles) || EDITABLE_BATTLES_EVENTS.has(row.name);
    }

    function isRowOrderLocked(row) {
        return !row.isCustom && (Boolean(row.orderLocked) || LOCKED_ORDER_EVENTS.has(row.name));
    }

    function isEnabledLocked(row) {
        return !row.isCustom && (isRowOrderLocked(row) || Boolean(row.isHero) || SEVEN_HERO_EVENTS.has(row.name));
    }

    function createRow(overrides = {}) {
        const isCustom = Boolean(overrides.isCustom);
        const name = typeof overrides.name === 'string' ? overrides.name : '';
        const isHero = isCustom ? false : (Boolean(overrides.isHero) || SEVEN_HERO_EVENTS.has(name));
        const orderLocked = !isCustom && (Boolean(overrides.orderLocked) || LOCKED_ORDER_EVENTS.has(name));
        const enabled = (!isCustom && (orderLocked || isHero))
            ? true
            : (overrides.enabled !== undefined ? Boolean(overrides.enabled) : true);

        return {
            id: overrides.id,
            enabled,
            isCustom,
            name,
            eventPoints: isCustom ? 0 : (Number.isFinite(Number(overrides.eventPoints)) ? Number(overrides.eventPoints) : 0),
            battles: parseNonNegativeInt(overrides.battles),
            subtitle: isCustom ? false : Boolean(overrides.subtitle),
            isHero,
            isCoronation: isCustom ? false : (Boolean(overrides.isCoronation) || CORONATION_EVENTS.has(name)),
            editableBattles: isCustom || Boolean(overrides.editableBattles) || EDITABLE_BATTLES_EVENTS.has(name),
            ignoresEnemyPt: !isCustom && (Boolean(overrides.ignoresEnemyPt) || SKIP_BATTLE_PT_EVENTS.has(name)),
            orderLocked,
            finalEraOnly: !isCustom && (Boolean(overrides.finalEraOnly) || FINAL_ERA_ONLY_EVENTS.has(name)),
            customValues: overrides.customValues || {}
        };
    }

    function createDefaultRows() {
        return PRESET_EVENTS.map((ev, idx) => createRow({
            id: `preset-${idx + 1}`,
            enabled: true,
            isCustom: false,
            name: ev.name,
            eventPoints: ev.pt,
            battles: ev.battle,
            subtitle: ev.sub,
            isHero: ev.hero,
            isCoronation: ev.coronation,
            editableBattles: ev.editableBattles,
            orderLocked: ev.orderLocked,
            finalEraOnly: ev.finalEraOnly
        }));
    }

    function normalizeRow(raw, idx) {
        const r = raw && typeof raw === 'object' ? raw : {};
        const customValues = {};
        if (r.customValues && typeof r.customValues === 'object') {
            Object.keys(r.customValues).forEach((key) => {
                customValues[key] = sanitizeNumericString(r.customValues[key]);
            });
        }

        return createRow({
            id: typeof r.id === 'string' && r.id ? r.id : generateId('row', idx),
            enabled: r.enabled,
            isCustom: r.isCustom,
            name: r.name,
            eventPoints: r.eventPoints,
            battles: r.battles,
            subtitle: r.subtitle,
            isHero: r.isHero,
            isCoronation: r.isCoronation,
            editableBattles: r.editableBattles,
            ignoresEnemyPt: r.ignoresEnemyPt,
            orderLocked: r.orderLocked,
            finalEraOnly: r.finalEraOnly,
            customValues
        });
    }

    function normalizeCustomColumns(cols) {
        if (!Array.isArray(cols)) return [];
        return cols.map((raw, idx) => {
            const c = raw && typeof raw === 'object' ? raw : {};
            return {
                id: typeof c.id === 'string' && c.id ? c.id : generateId('col', idx),
                name: typeof c.name === 'string' ? c.name : ''
            };
        });
    }

    /**
     * 読み込んだJSONデータをアプリ状態形式へパースする（旧配列形式・v2形式の両対応）
     */
    function parseStatePayload(parsed, { requireNonEmpty = false } = {}) {
        if (Array.isArray(parsed)) {
            if (requireNonEmpty && parsed.length === 0) return null;
            return {
                rows: parsed.map(normalizeRow),
                customColumns: []
            };
        }
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.rows)) {
            if (requireNonEmpty && parsed.rows.length === 0) return null;
            return {
                rows: parsed.rows.map(normalizeRow),
                customColumns: normalizeCustomColumns(parsed.customColumns)
            };
        }
        return null;
    }

    function saveState() {
        try {
            const payload = {
                version: 2,
                rows: state.rows,
                customColumns: state.customColumns
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch (err) {
            console.error('localStorage保存エラー:', err);
        }
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const loaded = parseStatePayload(JSON.parse(raw));
                if (loaded) {
                    state.rows = loaded.rows;
                    state.customColumns = loaded.customColumns;
                    return;
                }
            }
        } catch (err) {
            console.error('localStorage読み込みエラー:', err);
        }
        state.rows = createDefaultRows();
        state.customColumns = [];
    }

    // =========================================================================
    // 計算ロジック（仕様準拠）
    // =========================================================================
    function convertEventPointsToEnemyForce(ep) {
        return EVENT_POINT_TO_ENEMY_FORCE[ep] ?? 0;
    }

    function getEnemyLevel(cumulativePts) {
        for (let i = ENEMY_LEVEL_TABLE.length - 1; i >= 0; i--) {
            if (cumulativePts >= ENEMY_LEVEL_TABLE[i].threshold) {
                return ENEMY_LEVEL_TABLE[i].level;
            }
        }
        return 1;
    }

    function getNextLevelThreshold(currentLv) {
        const next = ENEMY_LEVEL_TABLE.find((item) => item.level === currentLv + 1);
        return next ? next.threshold : null;
    }

    function calcJumpYears(eraBattles) {
        if (eraBattles <= 10) return 58;
        if (eraBattles <= 15) return eraBattles + 48;
        if (eraBattles <= 25) return eraBattles + 32;
        if (eraBattles <= 204) return eraBattles + 50;
        return 255;
    }

    function evaluateJumpCondition({
        isFinalEmperor,
        subtitle,
        sevenHeroesDefeated,
        eraEventPts,
        preEventPts,
        eraBattles
    }) {
        if (isFinalEmperor || !subtitle) {
            return null;
        }
        if (sevenHeroesDefeated >= FINAL_EMPEROR_HERO_THRESHOLD) {
            return { jumpCondition: 'C', toFinalEmperor: true };
        }
        if (eraEventPts >= 15) {
            return { jumpCondition: 'A', toFinalEmperor: false };
        }
        const meetsCondB = (eraEventPts >= 8 && eraEventPts <= 14) &&
            (eraBattles >= 80 || preEventPts >= (eraBattles % 16));
        if (meetsCondB) {
            return { jumpCondition: 'B', toFinalEmperor: false };
        }
        return null;
    }

    function createDisabledCalcResult(disabledReason = '計上対象外', disabledTooltip = '', disabledBadgeVariant = '') {
        return {
            enabled: false,
            disabledReason,
            disabledTooltip,
            disabledBadgeVariant,
            year: null,
            generation: null,
            enemyPts: null,
            cumulativeEnemyPts: null,
            enemyLevel: null,
            isCoronation: false,
            jumped: false,
            jumpCondition: null,
            jumpYears: 0,
            toFinalEmperor: false,
            eraEventPtsAfter: null,
            eraBattlesAfter: null
        };
    }

    function getHiragaGeneration(year) {
        return INITIAL_HIRAGA_GENERATION + Math.floor((year - INITIAL_YEAR) / ELAPSED_YEAR_DIVISOR);
    }

    function hasElapsedGenerations(completedAtElapsed, eventName, currentYear, requiredGens) {
        if (!completedAtElapsed.has(eventName)) return false;
        return (getHiragaGeneration(currentYear) - completedAtElapsed.get(eventName)) >= requiredGens;
    }

    function isGaronRevoltActive(completedAtElapsed, currentYear) {
        return hasElapsedGenerations(completedAtElapsed, '北ロンギット平定', currentYear, 6) ||
            hasElapsedGenerations(completedAtElapsed, '運河要塞解放', currentYear, 15);
    }

    function isSunkenShipTriggered(completedAtElapsed, currentYear) {
        return hasElapsedGenerations(completedAtElapsed, 'ギャロン追放', currentYear, 6);
    }

    /**
     * 行のイベント発生前提条件・達成可否を評価する（利用可能なら null、不可なら非計上理由オブジェクトを返す）
     */
    function evaluateEventAvailability(row, { year, isFinalEmperor, completedAtElapsed }) {
        if (row.isCustom) return null;

        const isFinalEraOnly = Boolean(row.finalEraOnly) || FINAL_ERA_ONLY_EVENTS.has(row.name);
        if (isFinalEraOnly && !isFinalEmperor) {
            return {
                reason: '最終世代のみ計上',
                tooltip: '最終皇帝登場後のみ計上されます',
                badgeVariant: 'subinfo'
            };
        }

        const simplePrereq = SIMPLE_PREREQUISITES[row.name];
        if (simplePrereq && !completedAtElapsed.has(simplePrereq)) {
            return {
                reason: `前提未達（${simplePrereq}）`,
                tooltip: `先に「${simplePrereq}」を達成している必要があります`,
                badgeVariant: 'prereq'
            };
        }

        switch (row.name) {
            case '溶岩を破壊する':
                if (!hasElapsedGenerations(completedAtElapsed, '溶岩を固める', year, 5)) {
                    return {
                        reason: '前提未達（溶岩+5世代）',
                        tooltip: '「溶岩を固める」から5世代以上経過すると発生します',
                        badgeVariant: 'prereq'
                    };
                }
                break;

            case 'ギャロンの側近撃破':
            case 'ギャロン追放':
                if (!isGaronRevoltActive(completedAtElapsed, year)) {
                    return {
                        reason: '前提未達（世代未到達）',
                        tooltip: '「北ロンギット平定」から6世代経過、または「運河要塞解放」から15世代経過で発生します',
                        badgeVariant: 'prereq'
                    };
                }
                break;

            case '幻の人魚追跡':
                if (isSunkenShipTriggered(completedAtElapsed, year)) {
                    return {
                        reason: '達成不可（沈没船発生）',
                        tooltip: '「ギャロン追放」から6世代経過で「嵐と沈没船（亡霊ギャロン撃破）」が発生したため達成できなくなります',
                        badgeVariant: 'blocked'
                    };
                }
                break;

            case '亡霊ギャロン撃破':
                if (!isSunkenShipTriggered(completedAtElapsed, year)) {
                    return {
                        reason: '前提未達（追放+6世代）',
                        tooltip: '「ギャロン追放」から6世代経過で「嵐と沈没船（亡霊ギャロン撃破）」が発生します',
                        badgeVariant: 'prereq'
                    };
                }
                break;

            case 'スービエ撃破':
                if (isGaronRevoltActive(completedAtElapsed, year) && !completedAtElapsed.has('ギャロン追放')) {
                    return {
                        reason: '達成不可（ギャロン追放未完了）',
                        tooltip: '武装商船団反乱の発生後、「ギャロン追放」をクリアするまで達成できなくなります',
                        badgeVariant: 'blocked'
                    };
                }
                if (!hasElapsedGenerations(completedAtElapsed, 'ギャロン追放', year, 16) && !isFinalEmperor) {
                    return {
                        reason: '前提未達（追放+16世代/最終）',
                        tooltip: '「ギャロン追放」から16世代経過、または最終皇帝登場で発生します',
                        badgeVariant: 'prereq'
                    };
                }
                break;

            case '南ロンギット平定':
                if (!completedAtElapsed.has('亡霊ギャロン撃破') && !completedAtElapsed.has('スービエ撃破')) {
                    return {
                        reason: '前提未達（沈没船/スービエ）',
                        tooltip: '「嵐と沈没船（亡霊ギャロン撃破）」または「スービエ撃破」の達成が前提です',
                        badgeVariant: 'prereq'
                    };
                }
                break;

            default:
                break;
        }

        return null;
    }

    /**
     * 全行の計算結果とサマリーを算出
     */
    function calculateAll() {
        let year = INITIAL_YEAR;
        let isFinalEmperor = false;
        let jumpCount = 0;

        let eraEventPts = 0;
        let eraBattles = 0;
        let sevenHeroesDefeated = 0;

        let cumulativeEnemyPts = 0;
        let totalBattles = 0;
        const completedAtElapsed = new Map();

        const results = state.rows.map((row) => {
            if (!row.enabled) {
                return createDisabledCalcResult('計上対象外');
            }

            const unavailable = evaluateEventAvailability(row, {
                year,
                isFinalEmperor,
                completedAtElapsed
            });
            if (unavailable) {
                return createDisabledCalcResult(
                    unavailable.reason,
                    unavailable.tooltip,
                    unavailable.badgeVariant
                );
            }

            const isCoronation = !row.isCustom && (row.isCoronation || CORONATION_EVENTS.has(row.name));
            const isHero = !row.isCustom && (row.isHero || SEVEN_HERO_EVENTS.has(row.name));

            // 1. 「戴冠」の特殊処理：年数を+1
            if (isCoronation) {
                year += 1;
            }

            // 2. この行の表示用年代・ヒラガ世代（3世始まり＋経過年数÷32）
            const displayYear = year;
            const displayGen = getHiragaGeneration(displayYear);

            // 3. 敵勢力ポイント計算（戴冠でも通常通り加算）
            const battles = parseNonNegativeInt(row.battles);
            const ignoresEnemyPt = !row.isCustom && (row.ignoresEnemyPt || SKIP_BATTLE_PT_EVENTS.has(row.name));
            // 戦闘によるPtはスキップ対象なら計上しない。イベントPt換算分は通常通り。
            const rowEnemyPts = ignoresEnemyPt
                ? convertEventPointsToEnemyForce(row.eventPoints)
                : ((battles * 5) + convertEventPointsToEnemyForce(row.eventPoints));
            cumulativeEnemyPts += rowEnemyPts;
            totalBattles += battles;
            const enemyLevel = getEnemyLevel(cumulativeEnemyPts);

            // 4. 字幕発生「前」の現年代イベントポイント合計を保持
            const preEventPts = eraEventPts;

            // 5. 現年代カウンタ加算
            eraEventPts += row.eventPoints;
            eraBattles += battles;

            // 6. 七英雄撃破カウント
            if (isHero) {
                sevenHeroesDefeated += 1;
            }

            // 7. 「戴冠」の特殊処理：年代ジャンプに用いる現年代の戦闘回数カウントをリセット
            if (isCoronation) {
                eraBattles = 0;
            }

            // 達成済みイベントの記録（経過年(÷32)を基準値として保持）
            if (!row.isCustom && !completedAtElapsed.has(row.name)) {
                completedAtElapsed.set(row.name, displayGen);
            }

            const eraEventPtsAfter = eraEventPts;
            const eraBattlesAfter = eraBattles;

            // 8. 年代ジャンプ判定（最終皇帝登場前 かつ 字幕「○」イベント時のみ）
            const jumpEval = evaluateJumpCondition({
                isFinalEmperor,
                subtitle: row.subtitle,
                sevenHeroesDefeated,
                eraEventPts,
                preEventPts,
                eraBattles
            });

            let jumped = false;
            let jumpCondition = null;
            let jumpYears = 0;
            let toFinalEmperor = false;

            if (jumpEval) {
                jumped = true;
                jumpCondition = jumpEval.jumpCondition;
                toFinalEmperor = jumpEval.toFinalEmperor;
                jumpYears = calcJumpYears(eraBattles);

                year += jumpYears;
                jumpCount += 1;

                if (toFinalEmperor) {
                    isFinalEmperor = true;
                }

                // ジャンプ後、現年代カウンタをリセット
                eraEventPts = 0;
                eraBattles = 0;
            }

            return {
                enabled: true,
                year: displayYear,
                generation: displayGen,
                enemyPts: rowEnemyPts,
                cumulativeEnemyPts,
                enemyLevel,
                isCoronation,
                jumped,
                jumpCondition,
                jumpYears,
                toFinalEmperor,
                eraEventPtsAfter,
                eraBattlesAfter
            };
        });

        const summary = {
            year,
            generation: getHiragaGeneration(year),
            isFinalEmperor,
            jumpCount,
            cumulativeEnemyPts,
            totalBattles,
            enemyLevel: getEnemyLevel(cumulativeEnemyPts),
            sevenHeroesDefeated
        };
        return { results, summary };
    }

    // =========================================================================
    // レンダリング（ヘッダー・テーブル・計算結果のみの部分更新）
    // =========================================================================
    function renderTableHead() {
        const customColsHtml = state.customColumns.map((col) => `
    <th class="col-custom" data-col-id="${escapeHtml(col.id)}">
      <div class="custom-col-th-inner">
        <input
          type="checkbox"
          class="col-checkbox"
          data-action="delete-col"
          data-col-id="${escapeHtml(col.id)}"
          checked
          title="チェックを外すとこの列を削除"
          aria-label="カスタム列の有効切替（チェックを外すと削除）"
        />
        <input
          type="text"
          class="table-input input-custom-col-name"
          data-action="edit-col-name"
          data-col-id="${escapeHtml(col.id)}"
          value="${escapeHtml(col.name)}"
          placeholder="項目名"
          aria-label="カスタム列の項目名"
        />
      </div>
    </th>
  `).join('');

        dom.thead.innerHTML = `
    <tr>
      <th style="width: 38px;" title="ドラッグして並び替え">順</th>
      <th style="width: 44px;" title="チェックONの行を計算対象にする">計上</th>
      <th style="width: 62px;">帝国歴</th>
      <th style="width: 82px;">ヒラガ世代</th>
      <th style="width: 82px;">敵勢力Lv</th>
      <th style="width: 96px;">敵勢力Pt</th>
      <th class="col-event">イベント</th>
      <th style="width: 68px;">EP</th>
      <th style="width: 82px;">戦闘</th>
      <th style="width: 92px;">加算Pt</th>
      <th style="width: 58px;">字幕</th>
      <th class="col-remark">備考</th>
      ${customColsHtml}
    </tr>
  `;
    }

    function buildRemarkHtml(calc) {
        if (!calc.enabled) {
            if (calc.disabledBadgeVariant) {
                const titleAttr = calc.disabledTooltip ? ` title="${escapeHtml(calc.disabledTooltip)}"` : '';
                return `<span class="badge badge-${escapeHtml(calc.disabledBadgeVariant)}"${titleAttr}>${escapeHtml(calc.disabledReason)}</span>`;
            }
            return escapeHtml(calc.disabledReason || '計上対象外');
        }
        const parts = [];
        if (calc.isCoronation) {
            parts.push('<span class="badge badge-coronation" title="年数+1・年代ジャンプ用の現年代戦闘回数カウントを0にリセット"> 年数+1 / 戦闘数リセット</span>');
        }
        if (calc.jumped) {
            const jumpTitle = JUMP_CONDITION_TOOLTIPS[calc.jumpCondition] || `条件${calc.jumpCondition}により年代ジャンプ発生`;
            if (calc.toFinalEmperor) {
                parts.push(`<span class="badge badge-final" title="${jumpTitle}"> 最終皇帝 (+${calc.jumpYears}年)</span>`);
            } else {
                parts.push(`<span class="badge badge-jump" title="${jumpTitle}">+${calc.jumpYears}年 (条件${calc.jumpCondition})</span>`);
            }
        } else {
            // 通常行ではホバーで確認できる現年代カウンタ情報を控えめに表示
            parts.push(`<span class="dash-muted" style="font-size:0.72rem; font-family:var(--font-mono);" title="この行終了時点の現年代累計（イベントPt / 戦闘回数÷16の余り［累計${calc.eraBattlesAfter}回］）">現年代 Pt:${calc.eraEventPtsAfter} / 戦:${calc.eraBattlesAfter % 16}</span>`);
        }
        return parts.join('');
    }

    function buildLevelPillHtml(lv) {
        let cls = 'lv-pill';
        if (lv >= 12) cls += ' lv-high';
        else if (lv >= 6) cls += ' lv-mid';
        return `<span class="${cls}">Lv.${lv}</span>`;
    }

    function buildEventCellHtml(row) {
        if (row.isCustom) {
            return `<div class="event-name-wrap"> <span class="custom-tag">任意</span> <input type="text" class="table-input input-event-name" data-field="name" data-id="${escapeHtml(row.id)}" value="${escapeHtml(row.name)}" placeholder="イベント名を入力" aria-label="任意行のイベント名" /> </div>`;
        }
        const heroBadge = row.isHero ? '<span class="hero-tag">七英雄</span>' : '';
        return `<div class="event-name-wrap"> ${heroBadge} <span>${escapeHtml(row.name)}</span> </div>`;
    }

    function buildCustomCellsHtml(row) {
        const escapedRowId = escapeHtml(row.id);
        return state.customColumns.map((col) => {
            const val = (row.customValues && row.customValues[col.id] !== undefined)
                ? row.customValues[col.id]
                : '';
            return `
    <td class="cell-center">
      <input
        type="number"
        step="any"
        inputmode="decimal"
        class="table-input input-custom-val"
        data-field="customVal"
        data-id="${escapedRowId}"
        data-col-id="${escapeHtml(col.id)}"
        value="${escapeHtml(val)}"
        placeholder="-"
        aria-label="${escapeHtml(col.name || '任意項目')}の数値"
      />
    </td>
  `;
        }).join('');
    }

    function buildRowSkeletonHtml(row) {
        const escapedRowId = escapeHtml(row.id);
        const canEditBattles = isBattlesEditable(row);
        const isSelectBattles = !row.isCustom && SKIP_BATTLE_PT_EVENTS.has(row.name);
        const isOrderLocked = isRowOrderLocked(row);
        const isCheckLocked = isEnabledLocked(row);

        const dragHandleHtml = isOrderLocked
            ? '<span class="drag-handle-locked" title="この行は順番を変更できません" aria-label="順番固定">🔒</span>'
            : '<span class="drag-handle" title="ドラッグして並び替え" aria-label="行を並び替え">⋮⋮</span>';
        const battlesCellHtml = isSelectBattles
            ? `<select class="table-input input-battles" data-field="battles" data-id="${escapedRowId}" aria-label="${escapeHtml(row.name || '行')}の戦闘回数"><option value="0"${row.battles === 0 ? ' selected' : ''}>0</option><option value="1"${row.battles === 1 ? ' selected' : ''}>1</option></select>`
            : canEditBattles
                ? `<input type="number" min="0" step="1" inputmode="numeric" class="table-input input-battles" data-field="battles" data-id="${escapedRowId}" value="${row.battles}" aria-label="${escapeHtml(row.name || '行')}の戦闘回数" />`
                : `<span class="cell-num">${row.battles}</span>`;
        const subtitleHtml = row.subtitle
            ? '<span class="subtitle-mark">○</span>'
            : '<span class="dash-muted">-</span>';
        let checkboxTitle = 'チェックを外すと計上対象外になり末尾へ移動';
        if (row.isCustom) {
            checkboxTitle = 'チェックを外すとこの行を削除';
        } else if (isCheckLocked) {
            checkboxTitle = '必須イベントのためチェック固定（変更不可）';
        } else if (isOrderLocked) {
            checkboxTitle = 'チェックを外すと計上対象外になります（順番固定）';
        }

        return `
  <td class="cell-center">
    ${dragHandleHtml}
  </td>
  <td class="cell-center">
    <input
      type="checkbox"
      class="row-checkbox ${row.isCustom ? 'is-custom-check' : ''}"
      data-field="enabled"
      data-id="${escapedRowId}"
      ${row.enabled || isCheckLocked ? 'checked' : ''}
      ${isCheckLocked ? 'disabled' : ''}
      title="${checkboxTitle}"
      aria-label="${escapeHtml(row.name || '行')}の計上オンオフ"
    />
  </td>
  <td class="cell-center cell-year" data-calc="year"></td>
  <td class="cell-center cell-gen" data-calc="gen"></td>
  <td class="cell-center cell-level" data-calc="level"></td>
  <td class="cell-num cell-cum-pt" data-calc="cumPts"></td>
  <td>${buildEventCellHtml(row)}</td>
  <td class="cell-num">${row.eventPoints}</td>
  <td class="${(isSelectBattles || canEditBattles) ? 'cell-center' : 'cell-num'}">${battlesCellHtml}</td>
  <td class="cell-num cell-enemy-pt" data-calc="enemyPts"></td>
  <td class="cell-center">${subtitleHtml}</td>
  <td><div class="remark-wrap" data-calc="remark"></div></td>
  ${buildCustomCellsHtml(row)}
`;
    }

    /**
     * 行TR要素に計算結果（クラス・A〜E列・備考列）を反映する
     */
    function applyCalcToRowElement(tr, row, calc) {
        tr.classList.toggle('row-disabled', !calc.enabled);
        tr.classList.toggle('row-jumped', calc.enabled && calc.jumped && !calc.toFinalEmperor);
        tr.classList.toggle('row-final-jump', calc.enabled && calc.jumped && calc.toFinalEmperor);

        const yearEl = tr.querySelector('[data-calc="year"]');
        const genEl = tr.querySelector('[data-calc="gen"]');
        const enemyPtsEl = tr.querySelector('[data-calc="enemyPts"]');
        const cumPtsEl = tr.querySelector('[data-calc="cumPts"]');
        const levelEl = tr.querySelector('[data-calc="level"]');
        const remarkEl = tr.querySelector('[data-calc="remark"]');

        if (yearEl) yearEl.textContent = calc.enabled ? calc.year : '-';
        if (genEl) {
            genEl.textContent = calc.enabled ? calc.generation : '-';
        }
        if (enemyPtsEl) enemyPtsEl.textContent = calc.enabled ? `+${calc.enemyPts}` : '-';
        if (cumPtsEl) cumPtsEl.textContent = calc.enabled ? calc.cumulativeEnemyPts.toLocaleString() : '-';
        if (levelEl) levelEl.innerHTML = calc.enabled ? buildLevelPillHtml(calc.enemyLevel) : '-';
        if (remarkEl) remarkEl.innerHTML = buildRemarkHtml(calc);
    }

    function renderTable() {
        renderTableHead();
        const { results, summary } = calculateAll();
        state.lastSummary = summary;

        const frag = document.createDocumentFragment();
        state.rows.forEach((row, index) => {
            const tr = document.createElement('tr');
            tr.dataset.id = row.id;
            tr.innerHTML = buildRowSkeletonHtml(row);
            applyCalcToRowElement(tr, row, results[index]);
            frag.appendChild(tr);
        });

        dom.tbody.innerHTML = '';
        dom.tbody.appendChild(frag);
        renderSummary(summary);
    }

    /**
     * 入力フォーカスを維持したまま、計算結果（A〜E列・備考列・行ハイライト）とサマリーのみを更新
     */
    function updateCalculatedDisplay() {
        const { results, summary } = calculateAll();
        state.lastSummary = summary;

        const trList = dom.tbody.querySelectorAll('tr[data-id]');
        trList.forEach((tr, idx) => {
            const row = state.rows[idx];
            const calc = results[idx];
            if (!row || !calc) return;
            applyCalcToRowElement(tr, row, calc);
        });

        renderSummary(summary);
    }

    function renderSummary(summary) {
        const sumYearEl = document.getElementById('sum-year');
        if (!sumYearEl) return;

        sumYearEl.textContent = `${summary.year}年`;
        const totalElapsed = Math.floor((summary.year - INITIAL_YEAR) / ELAPSED_YEAR_DIVISOR);
        document.getElementById('sum-year-sub').textContent = `累計経過年(÷32): ${totalElapsed}`;

        const genEl = document.getElementById('sum-gen');
        genEl.textContent = `ヒラガ${summary.generation}世`;
        genEl.classList.remove('final-emperor');
        document.getElementById('sum-gen-sub').textContent = `年代ジャンプ: ${summary.jumpCount}回`;

        document.getElementById('sum-enemy-pts').textContent = `${summary.cumulativeEnemyPts.toLocaleString()} pt`;
        document.getElementById('sum-battles-sub').textContent = `総戦闘回数: ${summary.totalBattles.toLocaleString()}回`;

        document.getElementById('sum-enemy-lv').textContent = `Lv.${summary.enemyLevel}`;
        const nextThreshold = getNextLevelThreshold(summary.enemyLevel);
        document.getElementById('sum-next-lv-sub').textContent = nextThreshold !== null
            ? `次Lvまで: ${(nextThreshold - summary.cumulativeEnemyPts).toLocaleString()} pt`
            : '最大レベル到達';

        document.getElementById('sum-heroes').textContent = `${summary.sevenHeroesDefeated} / 7`;
        document.getElementById('sum-heroes-sub').textContent = summary.isFinalEmperor
            ? '最終皇帝 登場済み'
            : (summary.sevenHeroesDefeated >= FINAL_EMPEROR_HERO_THRESHOLD
                ? '次の字幕イベントで最終皇帝へ'
                : `最終皇帝まであと ${Math.max(0, FINAL_EMPEROR_HERO_THRESHOLD - summary.sevenHeroesDefeated)}人`);
    }

    function renderRefEnemyLevelTables() {
        const leftBody = document.getElementById('ref-enemy-lv-left');
        const rightBody = document.getElementById('ref-enemy-lv-right');
        const currentLv = state.lastSummary.enemyLevel;

        const buildRows = (items) => items.map((item) => `
  <tr class="${item.level === currentLv ? 'is-current-lv' : ''}">
    <td>Lv.${item.level}${item.level === currentLv ? ' ◀ 現在' : ''}</td>
    <td class="num">${item.threshold.toLocaleString()} pt 以上</td>
  </tr>
`).join('');

        leftBody.innerHTML = buildRows(ENEMY_LEVEL_TABLE.slice(0, 8));
        rightBody.innerHTML = buildRows(ENEMY_LEVEL_TABLE.slice(8, 16));
    }

    // =========================================================================
    // ドラッグ＆ドロップ（Pointer Events：PC・スマホ両対応）
    // =========================================================================
    function finishDrag(e) {
        if (!state.drag || e.pointerId !== state.drag.pointerId) return;
        const { draggingTr, handle, moved } = state.drag;

        draggingTr.classList.remove('row-dragging');
        try {
            if (handle.hasPointerCapture(e.pointerId)) {
                handle.releasePointerCapture(e.pointerId);
            }
        } catch (_) {
            // 既に解放済みの場合は無視
        }

        if (moved) {
            // DOM順に rows 配列を再構築
            const rowMap = new Map(state.rows.map((r) => [r.id, r]));
            const newOrderIds = Array.from(dom.tbody.querySelectorAll('tr[data-id]'))
                .map((tr) => tr.dataset.id);
            state.rows = newOrderIds.map((id) => rowMap.get(id)).filter(Boolean);
            saveState();
            updateCalculatedDisplay();
        }
        state.drag = null;
    }

    function bindDragAndDrop() {
        dom.tbody.addEventListener('pointerdown', (e) => {
            const handle = e.target.closest('.drag-handle');
            if (!handle) return;
            const tr = handle.closest('tr[data-id]');
            if (!tr) return;

            e.preventDefault();
            handle.setPointerCapture(e.pointerId);
            tr.classList.add('row-dragging');
            state.drag = {
                pointerId: e.pointerId,
                handle,
                draggingTr: tr,
                moved: false
            };
        });

        dom.tbody.addEventListener('pointermove', (e) => {
            if (!state.drag || e.pointerId !== state.drag.pointerId) return;
            const { draggingTr } = state.drag;
            const clientY = e.clientY;

            // テーブルコンテナ端に近い場合は自動スクロール
            const scrollRect = dom.tableScroll.getBoundingClientRect();
            if (clientY < scrollRect.top + 52) {
                dom.tableScroll.scrollTop -= 12;
            } else if (clientY > scrollRect.bottom - 42) {
                dom.tableScroll.scrollTop += 12;
            }

            // ポインター位置に応じて隣接行とDOMを入れ替え
            const allRows = Array.from(dom.tbody.querySelectorAll('tr[data-id]'));
            for (const targetTr of allRows) {
                if (targetTr === draggingTr) continue;
                const rect = targetTr.getBoundingClientRect();
                if (clientY < rect.top || clientY > rect.bottom) continue;

                const midY = rect.top + rect.height / 2;
                const dragIdx = allRows.indexOf(draggingTr);
                const targetIdx = allRows.indexOf(targetTr);
                if (dragIdx < targetIdx && clientY > midY) {
                    dom.tbody.insertBefore(draggingTr, targetTr.nextSibling);
                    state.drag.moved = true;
                } else if (dragIdx > targetIdx && clientY < midY) {
                    dom.tbody.insertBefore(draggingTr, targetTr);
                    state.drag.moved = true;
                }
                break;
            }
        });

        dom.tbody.addEventListener('pointerup', finishDrag);
        dom.tbody.addEventListener('pointercancel', finishDrag);
    }

    // =========================================================================
    // イベントハンドラ（テーブルヘッダー・本体）
    // =========================================================================
    function bindHeaderEvents() {
        dom.thead.addEventListener('input', (e) => {
            const target = e.target;
            if (target.dataset.action !== 'edit-col-name') return;
            const col = state.customColumns.find((c) => c.id === target.dataset.colId);
            if (col) {
                col.name = target.value;
                saveState();
            }
        });

        dom.thead.addEventListener('change', (e) => {
            const target = e.target;
            if (target.dataset.action !== 'delete-col' || target.checked) return;

            const colId = target.dataset.colId;
            state.customColumns = state.customColumns.filter((c) => c.id !== colId);
            state.rows.forEach((row) => {
                if (row.customValues && colId in row.customValues) {
                    delete row.customValues[colId];
                }
            });
            saveState();
            renderTable();
            showToast('任意列を削除しました');
        });
    }

    function updateRowCustomValue(row, colId, rawValue) {
        if (!colId) return '';
        if (!row.customValues) row.customValues = {};
        const cleaned = sanitizeNumericString(rawValue);
        row.customValues[colId] = cleaned;
        return cleaned;
    }

    function handleRowEnabledChange(rowIndex, checked) {
        const row = state.rows[rowIndex];
        if (isEnabledLocked(row)) return;

        // 任意追加行はチェックを外したら即座に削除
        if (row.isCustom && !checked) {
            state.rows.splice(rowIndex, 1);
            saveState();
            renderTable();
            showToast('任意行を削除しました');
            return;
        }

        // プリセット行：順番固定行はその場に留め、通常行はOFFで末尾・再ONでON行群末尾へ移動
        row.enabled = checked;
        if (!isRowOrderLocked(row)) {
            const [movedRow] = state.rows.splice(rowIndex, 1);
            if (!checked) {
                state.rows.push(movedRow);
            } else {
                const lastEnabledIdx = findLastEnabledIndex();
                state.rows.splice(lastEnabledIdx + 1, 0, movedRow);
            }
        }
        saveState();
        renderTable();
    }

    function bindBodyEvents() {
        dom.tbody.addEventListener('keydown', (e) => {
            const field = e.target.dataset.field;
            // 数値入力欄で e / E / + の入力を防止（戦闘回数は - や . も防止）
            if (field === 'battles' && BLOCKED_INTEGER_KEYS.has(e.key)) {
                e.preventDefault();
            } else if (field === 'customVal' && BLOCKED_DECIMAL_KEYS.has(e.key)) {
                e.preventDefault();
            }
        });

        dom.tbody.addEventListener('input', (e) => {
            const target = e.target;
            const { field, id, colId } = target.dataset;
            if (!field || !id) return;

            const row = state.rows.find((r) => r.id === id);
            if (!row) return;

            if (field === 'name' && row.isCustom) {
                row.name = target.value;
                saveState();
            } else if (field === 'battles' && isBattlesEditable(row)) {
                row.battles = parseNonNegativeInt(target.value);
                saveState();
                updateCalculatedDisplay();
            } else if (field === 'customVal' && colId) {
                updateRowCustomValue(row, colId, target.value);
                saveState();
            }
        });

        dom.tbody.addEventListener('change', (e) => {
            const target = e.target;
            const { field, id, colId } = target.dataset;
            if (!field || !id) return;

            const rowIndex = state.rows.findIndex((r) => r.id === id);
            if (rowIndex === -1) return;
            const row = state.rows[rowIndex];

            if (field === 'enabled') {
                handleRowEnabledChange(rowIndex, target.checked);
            } else if (field === 'battles' && isBattlesEditable(row)) {
                const val = parseNonNegativeInt(target.value);
                row.battles = val;
                target.value = String(val);
                saveState();
                updateCalculatedDisplay();
            } else if (field === 'customVal' && colId) {
                target.value = updateRowCustomValue(row, colId, target.value);
                saveState();
            }
        });
    }

    // =========================================================================
    // ツールバー・モーダル操作
    // =========================================================================
    function addCustomRow() {
        const newId = generateId('custom');
        const newRow = createRow({
            id: newId,
            enabled: true,
            isCustom: true,
            name: '任意戦闘',
            eventPoints: 0,
            battles: 0
        });

        const lastEnabledIdx = findLastEnabledIndex();
        state.rows.splice(lastEnabledIdx + 1, 0, newRow);
        saveState();
        renderTable();
        showToast('任意行を追加しました');

        const newTr = findElementByDataset(dom.tbody, 'tr[data-id]', 'id', newId);
        if (newTr) {
            newTr.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const nameInput = newTr.querySelector('input[data-field="name"]');
            if (nameInput) {
                setTimeout(() => nameInput.select(), 200);
            }
        }
    }

    function addCustomColumn() {
        const newColId = generateId('col');
        state.customColumns.push({ id: newColId, name: '' });
        saveState();
        renderTable();
        showToast('任意列を追加しました');

        // 右端へスクロールし、新しい列の項目名入力欄へフォーカス
        dom.tableScroll.scrollTo({ left: dom.tableScroll.scrollWidth, behavior: 'smooth' });
        const colNameInput = findElementByDataset(dom.thead, 'input[data-col-id]', 'colId', newColId);
        if (colNameInput) {
            setTimeout(() => colNameInput.focus(), 180);
        }
    }

    function exportJson() {
        try {
            const payload = {
                version: 2,
                exportedAt: new Date().toISOString(),
                customColumns: state.customColumns,
                rows: state.rows
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `kawazanyo_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast('JSONファイルを書き出しました');
        } catch (err) {
            console.error('JSON書き出しエラー:', err);
            showToast('JSON書き出しに失敗しました');
        }
    }

    function handleImportJsonFile(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const imported = parseStatePayload(JSON.parse(ev.target.result), { requireNonEmpty: true });
                if (!imported) {
                    showToast('無効なJSON形式です');
                    return;
                }
                state.rows = imported.rows;
                state.customColumns = imported.customColumns;
                saveState();
                renderTable();
                showToast('JSONからデータを読み込みました');
            } catch (err) {
                console.error('JSON読み込みエラー:', err);
                showToast('JSONの読み込みに失敗しました');
            }
        };
        reader.readAsText(file);
    }

    function bindToolbarEvents() {
        document.getElementById('btn-add-row').addEventListener('click', addCustomRow);
        document.getElementById('btn-add-col').addEventListener('click', addCustomColumn);
        document.getElementById('btn-export-json').addEventListener('click', exportJson);

        document.getElementById('btn-import-json').addEventListener('click', () => {
            dom.importInput.value = '';
            dom.importInput.click();
        });
        dom.importInput.addEventListener('change', handleImportJsonFile);
    }

    function setModalOpen(modal, isOpen) {
        modal.classList.toggle('is-open', isOpen);
    }

    function bindModal({ modal, openBtnId, closeBtnIds, onOpen }) {
        document.getElementById(openBtnId).addEventListener('click', () => {
            if (onOpen) onOpen();
            setModalOpen(modal, true);
        });
        closeBtnIds.forEach((btnId) => {
            document.getElementById(btnId).addEventListener('click', () => setModalOpen(modal, false));
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) setModalOpen(modal, false);
        });
    }

    function bindModalEvents() {
        bindModal({
            modal: dom.refModal,
            openBtnId: 'btn-open-ref',
            closeBtnIds: ['btn-close-ref', 'btn-close-ref-bottom'],
            onOpen: renderRefEnemyLevelTables
        });

        bindModal({
            modal: dom.resetModal,
            openBtnId: 'btn-reset',
            closeBtnIds: ['btn-close-reset', 'btn-cancel-reset']
        });

        document.getElementById('btn-confirm-reset').addEventListener('click', () => {
            state.rows = createDefaultRows();
            state.customColumns = [];
            saveState();
            renderTable();
            setModalOpen(dom.resetModal, false);
            showToast('初期状態にリセットしました');
        });

        // ESCキーでモーダルを閉じる
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                setModalOpen(dom.refModal, false);
                setModalOpen(dom.resetModal, false);
            }
        });
    }

    // =========================================================================
    // 初期化実行
    // =========================================================================
    function init() {
        loadState();
        renderTable();
        bindDragAndDrop();
        bindHeaderEvents();
        bindBodyEvents();
        bindToolbarEvents();
        bindModalEvents();
    }

    init();
})();
