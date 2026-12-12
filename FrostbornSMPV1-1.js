/* ============================================================
   Frostborn SMP Sourcecode V0.9, game version: 0.4
   Credit: RevivedKaitouVn, Revived_KaitouVn, quanqueozz, papalia and Claude Sonnet 5.5
   ============================================================ */


/* ============================================================
   CONFIG
   ============================================================ */

const CONFIG = {
    SERVER_NAME: "Frostborn SMP",
    SPAWN_POS: [992.46, 10000, -0.55],
    JAIL_POS: [964.49, 9984, 27.61],
    DAILY_REWARD: 10,
    DAILY_COOLDOWN: 86400000,
    KIT_COOLDOWN: 86400000,
    KIT_ITEM_COUNT: 3,                  /* so mon nhan duoc moi lan !dailykit */
    LOTTERY_WIN_CHANCE: 0.30,
    LOTTERY_MULTIPLIER: 3,
    LOTTERY_MAX_BET: 1000000,
    COINFLIP_WIN_CHANCE: 0.45,
    COINFLIP_MAX_BET: 500000,
    DEFAULT_JAIL_MS: 3600000,
    KILL_REWARD: 100,
    MAX_HOMES: 3,
    CHAT_COOLDOWN_MS: 1000,
    RTP_MIN: -1000,
    RTP_MAX: 100000,
    RTP_Y: 20,
    FROST_FROZEN_MS: 5000,              /* thoi gian Frozen */
    FROST_SLOW_MS: 10000,               /* thoi gian Slowness */
    FROST_SLOW_LEVEL: 3,                /* Slowness III */
    FROST_COOLDOWN_MS: 10000            /* chong khoa cung: 1 nan nhan chi bi dong bang lai sau ngan nay (0 = tat) */,
    MAX_ITEM_AMOUNT: 1000,              /* toi da moi lan !buy / !sell / !trade */
    TRADE_EXPIRE_MS: 60000,             /* loi moi !trade het han sau ngan nay */
    PORTAL_RTP_RANGE: 400000,           /* Cyan Portal: x, z ngau nhien trong [-RANGE, +RANGE] */
    PORTAL_RTP_Y: 20,
    JAIL_RADIUS: 6,                     /* nguoi bi jail khong duoc di xa JAIL_POS qua ngan nay (block) */
    XMAS_COOLDOWN: 86400000,            /* !gift: moi nguoi nhan 1 lan / ngay khi su kien Noel dang bat */
    DEFAULT_LANG: "en",                   /* ngon ngu mac dinh cua UI: "en" (English) hoac "vi" (Tieng Viet) */
    GAME_VERSION: "1.0"                  /* phien ban game hien cho nguoi choi khi vao game */
};

const spawnPos = CONFIG.SPAWN_POS.slice();


/* ============================================================
   ROLES  (Owner, Co-Owner, Builder, Coder, ... )
   - 1 nguoi co the co NHIEU role. Chat hien tat ca role, leaderboard chi hien role CAO NHAT.
   - Moi role 1 mau, tu NONG (cao) -> LANH (thap). Chat / leaderboard lay mau cua role cao nhat.
   - level cang cao cang manh. Owner = 11, Co-Owner = 10 (Co-Owner dung duoc lenh owner
     nhung khong tac dong len Owner).
   ============================================================ */

const ROLES = {
    "Owner":          { level: 11, emoji: "👑", color: "#FF0000" },
    "Co-Owner":       { level: 10, emoji: "💎", color: "#FF4000" },
    "Head Operator":  { level: 9,  emoji: "🔱", color: "#FF8000" },
    "Operator":       { level: 8,  emoji: "⚙️", color: "#FFB300" },
    "Head Admin":     { level: 7,  emoji: "🛡️", color: "#FFE600" },
    "Admin":          { level: 6,  emoji: "🔰", color: "#BFFF00" },
    "Head Moderator": { level: 5,  emoji: "🚨", color: "#66FF33" },
    "Moderator":      { level: 4,  emoji: "🔧", color: "#00FF88" },
    "Head Coder":     { level: 3,  emoji: "🖥️", color: "#00FFD5" },
    "Head Builder":   { level: 3,  emoji: "🏛️", color: "#00D5FF" },
    "Coder":          { level: 2,  emoji: "💻", color: "#0099FF" },
    "Builder":        { level: 2,  emoji: "🧱", color: "#3366FF" },
    "Developer":      { level: 2,  emoji: "🛠️", color: "#6644FF" },
    "Youtuber":       { level: 1,  emoji: "📺", color: "#9966FF" },
    "Player":         { level: 0,  emoji: "🧊", color: "#B8E6FF" },
    "Prisoner":       { level: 0,  emoji: "⛓️", color: "#9E9E9E" }      /* role tam thoi khi dang bi jail (tu dong) */
};

/* Thu tu uu tien tu CAO -> THAP (role dung truoc la "role cao nhat"). Player / Prisoner khong nam day. */
const ROLE_ORDER = ["Owner", "Co-Owner", "Head Operator", "Operator", "Head Admin", "Admin", "Head Moderator", "Moderator",
    "Head Coder", "Head Builder", "Coder", "Builder", "Developer", "Youtuber"];

/* true: hien emoji truoc ten role (chat, nametag, sidebar, leaderboard...). false: chi hien ten role */
const SHOW_ROLE_EMOJI = true;

function roleLabel(role) {
    return (SHOW_ROLE_EMOJI && ROLES[role].emoji ? ROLES[role].emoji + " " : "") + role;
}


/* Moc quyen dung trong bang lenh (sua so o day neu muon doi) */
const LV = { MOD: 4, ADMIN: 6, HEAD_ADMIN: 7, OWNER: 10, TOP: 11 };

/* Role co dinh theo ten (khong bi !delrole go bo). Them ten vao mang la xong; 1 ten co the nam trong nhieu mang. */
const ROLE_NAMES = {
    "Owner": ["RevivedKaitouVn", "Revived_KaitouVn"],
    "Co-Owner": ["Papalia"],
    "Head Operator": ["IFoundTheMasterPiece", "username","Void_Warrior1"],
    "Operator": [],
    "Head Admin": [],
    "Admin": [],
    "Head Moderator": [],
    "Moderator": ["Leonardo_Mc_alt2","WildJester767478"],
    "Head Coder": ["RevivedKaitouVn"],
    "Head Builder": [],
    "Coder": ["Revived_KaitouVn"],
    "Builder": ["Slimy_nek_moi_nguoi_o"],
    "Developer": ["RevivedKaitouVn"],
    "Youtuber": ["RevivedKaitouVn"]
};

/* ============================================================
   PVP RANK  (Newbie -> God of PVP, tinh theo so KILLS)  [ten, kills toi thieu]
   ============================================================ */

const PVP_RANKS = [
    ["Newbie", 0], ["Rookie", 5], ["Fighter", 15], ["Brawler", 30], ["Warrior", 60],
    ["Gladiator", 100], ["Veteran", 175], ["Elite", 275], ["Champion", 400], ["Slayer", 600],
    ["Warlord", 850], ["Legend", 1200], ["Mythic", 1700], ["Immortal", 2500], ["God of PVP", 4000]
];
const PVP_RANK_BROADCAST_FROM = 8;     /* tu rank thu may (0 = Newbie) tro len thi thong bao cho ca server khi len rank */

function pvpRankIndex(kills) {
    let idx = 0;
    for (let i = 0; i < PVP_RANKS.length; i++) if (kills >= PVP_RANKS[i][1]) idx = i;
    return idx;
}
function pvpRankName(kills) {
    return PVP_RANKS[pvpRankIndex(kills)][0];
}
/* "Rookie (12/15 kills to Fighter)" / "God of PVP (MAX)" */
function pvpRankProgress(kills) {
    let i = pvpRankIndex(kills);
    if (i >= PVP_RANKS.length - 1) return PVP_RANKS[i][0] + " (MAX)";
    return PVP_RANKS[i][0] + " (" + kills + "/" + PVP_RANKS[i + 1][1] + " kills to " + PVP_RANKS[i + 1][0] + ")";
}

const ownerRainbowColors = [
    "#FFD700", "#FFCC00", "#FFBB00", "#FFA500", "#FF8C00",
    "#FF5733", "#FF3366", "#CC33FF", "#9933FF", "#3366FF",
    "#33CCFF", "#33FF99", "#33FF66", "#66FF33", "#99FF33"
];

/* cac role co dinh (trong ROLE_NAMES) cua 1 ten */
function hardcodedRoles(name) {
    if (!name) return [];
    let l = String(name).toLowerCase();
    return ROLE_ORDER.filter(r => (ROLE_NAMES[r] || []).some(n => n && n.toLowerCase() === l));
}

/* role do !addrole gan (luu trong block data) */
function storedRoles(dbId) {
    return (roleMap[dbId] || []).filter(r => ROLE_ORDER.includes(r));
}

/* TAT CA role cua nguoi choi, xep CAO -> THAP. Khong co role nao -> ["Player"] */
function getRoles(playerId) {
    let have = hardcodedRoles(api.getEntityName(playerId));
    storedRoles(api.getPlayerDbId(playerId)).forEach(r => { if (!have.includes(r)) have.push(r); });
    have.sort((a, b) => ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b));
    return have.length ? have : ["Player"];
}

function getTopRole(playerId) {
    return getRoles(playerId)[0];
}

/* role HIEN THI: dang bi jail -> chi con "Prisoner" */
function displayRoles(playerId) {
    return isJailed(api.getPlayerDbId(playerId)) ? ["Prisoner"] : getRoles(playerId);
}
function displayTopRole(playerId) {
    return displayRoles(playerId)[0];
}

/* quyen = level cua role CAO NHAT */
function getRoleLevel(playerId) {
    return Math.max.apply(null, getRoles(playerId).map(r => ROLES[r].level));
}

function levelLabel(l) {
    if (l >= LV.OWNER) return "Co-Owner / Owner";
    for (let i = 0; i < ROLE_ORDER.length; i++) if (ROLES[ROLE_ORDER[i]].level === l) return ROLE_ORDER[i];
    return "Staff";
}

/* Chi duoc tac dong len nguoi co cap THAP HON minh. Owner tac dong duoc tat ca. */
function canTarget(senderId, targetId) {
    let s = getRoleLevel(senderId);
    return s >= LV.TOP || s > getRoleLevel(targetId);
}


/* ============================================================
   STATE
   ============================================================ */

let langMap = {};            /* dbId -> "en" | "vi" (do !trans) */
let roleMap = {};            /* dbId -> [role, ...] (do !addrole) */
let playerRanks = {};        /* dbId -> "[Prisoner]" */
let bannedPlayers = {};      /* ten (viet thuong) -> expiry (-1 = vinh vien) */
let jailExpiries = {};
let mutedPlayers = {};       /* dbId -> true | expiry */
let dailyClaims = {};
let kitClaims = {};
let homes = {};              /* dbId -> { ten: [x,y,z] } */
let christmasOn = false;     /* su kien Noel (bat/tat bang !christmas on/off, duoc luu) */
let xmasClaims = {};         /* dbId -> thoi diem nhan qua gan nhat */
let codeClaims = {};         /* dbId -> { MA_CODE: [[item, so luong con thieu]] }  (co key = da dung; mang rong = nhan du) */
let loadedPlayers = {};      /* playerId -> da nap du lieu rieng cua nguoi choi tu DB trong phien nay */
let dbReadFailed = {};       /* playerId -> doc DB bi loi (khong ghi de DB de tranh mat du lieu) */
let codeLastTry = {};        /* playerId -> thoi diem go !code gan nhat (chong do ma) */
let noelClaims = {};         /* dbId -> { "1": [[item, so luong con thieu]], ... }  (co key = da nhan goi; mang rong = nhan du) */

let middleTextExpires = {};
let gameModes = {};          /* playerId -> Survival | Creative | Peaceful */
let statsCache = {};
let pendingInit = {};
let playerPlaytimeUpdateTracker = {};
let lastChatTime = {};
let deadMark = {};            /* playerId -> thoi diem da tinh 1 death cho lan chet hien tai */
let pendingTrades = {};       /* receiverId -> { from, item, qty, price, expires } */
let frostCooldown = {};       /* victimId -> thoi diem co the bi dong bang lai */

let currentTick = 0;
let hasLoaded = false;
let dirty = false;


/* ============================================================
   UTILS
   ============================================================ */

/* Goi api an toan: khong bao gio lam crash code neu 1 ham loi */
function A(name, ...args) {
    try {
        let f = api[name];
        if (typeof f !== "function") return null;
        return f.apply(api, args);
    } catch (e) {
        api.log("API error (" + name + "): " + e);
        return null;
    }
}

function msg(playerId, text, color) {
    api.sendMessage(playerId, text, { color: color || "white" });
}

function fmt(n) {
    return String(Math.floor(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function parseAmount(str) {
    if (!str || !/^\d+$/.test(str)) return NaN;
    let n = parseInt(str, 10);
    return n > 1e12 ? NaN : n;
}

function parseTime(input) {
    if (!input) return null;
    let time = parseInt(input, 10);
    if (isNaN(time)) return null;
    let unit = String(input).replace(/[0-9]/g, "").toLowerCase();
    if (unit === "s") return time * 1000;
    if (unit === "h") return time * 3600000;
    if (unit === "d") return time * 86400000;
    return time * 60000;      /* m hoac khong ghi = phut */
}

function isTimeToken(s) {
    return /^[0-9]+[smhd]?$/i.test(s || "");
}

function formatDuration(ms) {
    if (!ms || ms < 0) return "Permanent";
    let seconds = Math.floor(ms / 1000);
    let days = Math.floor(seconds / 86400); seconds %= 86400;
    let hours = Math.floor(seconds / 3600); seconds %= 3600;
    let minutes = Math.floor(seconds / 60);
    let r = [];
    if (days > 0) r.push(days + "d");
    if (hours > 0) r.push(hours + "h");
    if (minutes > 0) r.push(minutes + "m");
    if (r.length === 0) r.push("<1m");
    return r.join(" ");
}

function titleCase(s) {
    return String(s).split(" ").map(w => w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : w).join(" ");
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

/* Tim player online theo ten (khong phan biet hoa thuong).
   Uu tien: ten day du > bat dau bang > chua chuoi */
function matchPlayers(token) {
    let lower = String(token || "").toLowerCase();
    let ids = api.getPlayerIds().filter(id => api.getEntityName(id));
    let nameOf = id => api.getEntityName(id).toLowerCase();

    let exact = ids.filter(id => nameOf(id) === lower);
    if (exact.length === 1) return { ids: exact };

    let starts = ids.filter(id => nameOf(id).startsWith(lower));
    if (starts.length >= 1) return { ids: starts };

    return { ids: ids.filter(id => nameOf(id).indexOf(lower) !== -1) };
}

function findPlayer(name) {
    if (!name) return null;
    let m = matchPlayers(name);
    return m.ids.length === 1 ? m.ids[0] : null;
}

function skippedNote(r) {
    return r && r.skipped ? " (" + r.skipped + " skipped: equal or higher role)" : "";
}

/* Muc tieu cua lenh: all / others (tu Head Admin) hoac ten player.
   protect = true: khong tac dong duoc nguoi co role cao hon hoac bang minh */
function resolveTargets(c, token, allowGroups, protect) {
    let t = String(token || "").trim();
    let tl = t.toLowerCase();

    if (allowGroups && (tl === "all" || tl === "others")) {
        if (getRoleLevel(c.id) < LV.HEAD_ADMIN) {
            msg(c.id, "❌ '" + tl + "' requires " + levelLabel(LV.HEAD_ADMIN) + " or higher.", "#FF0000");
            return null;
        }
        let ids = api.getPlayerIds().filter(id => api.playerIsInGame(id) && (tl === "all" || id !== c.id));
        let allowed = protect ? ids.filter(id => id === c.id || canTarget(c.id, id)) : ids;
        return { ids: allowed, group: tl, skipped: ids.length - allowed.length };
    }

    let m = matchPlayers(t);
    if (m.ids.length === 0) {
        msg(c.id, 'No player found matching "' + t + '".', "#FF5555");
        return null;
    }
    if (m.ids.length > 1) {
        msg(c.id, 'Multiple players found matching "' + t + '":\n' +
            m.ids.map(i => api.getEntityName(i)).join(", "), "#FF5555");
        return null;
    }
    let id = m.ids[0];
    if (protect && id !== c.id && !canTarget(c.id, id)) {
        msg(c.id, "❌ You cannot target someone with an equal or higher role.", "#FF0000");
        return null;
    }
    return { ids: [id], group: null, skipped: 0 };
}

function maxHealthOf(id) {
    let h = A("getClientOption", id, "maxHealth");
    return (typeof h === "number" && h > 0) ? h : 100;
}

function healFull(id) {
    A("setHealth", id, maxHealthOf(id));
}


/* ============================================================
   SAVE / LOAD
   Luu NGAY khi co thay doi quan trong (persist) thay vi doi chu ky,
   de thoat game / dong lobby khong lam mat nha, daily, kit...
   ============================================================ */

function markDirty() {
    dirty = true;
}

/* ---- Du lieu CHUNG cua lobby: su kien Noel, danh sach ban/mute ---- */

function saveGlobalData() {
    try {
        api.setLobbyDbValue("fs_global", JSON.stringify({ xmas: !!christmasOn, bans: bannedPlayers, mutes: mutedPlayers }));
        return true;
    } catch (e) {
        api.log("saveGlobalData error: " + e);
        return false;
    }
}

function loadGlobalData() {
    let raw = api.getLobbyDbValue("fs_global");
    if (typeof raw === "string" && raw) {
        let d = JSON.parse(raw);
        christmasOn = !!d.xmas;
        bannedPlayers = {};
        if (d.bans) for (let k in d.bans) bannedPlayers[k.toLowerCase()] = d.bans[k];
        if (d.mutes) mutedPlayers = d.mutes;
    }
}

/* ---- Du lieu RIENG cua tung nguoi choi: role, nha, jail, luot nhan qua ---- */

function savePlayerData(id) {
    if (!loadedPlayers[id] || dbReadFailed[id]) return false;      /* chua nap / nap loi -> khong ghi de */
    let k = api.getPlayerDbId(id);
    let o = {};
    if (roleMap[k] && roleMap[k].length) o.r = roleMap[k];
    if (langMap[k]) o.l = langMap[k];
    if (homes[k] && Object.keys(homes[k]).length) o.h = homes[k];
    if (isJailed(k)) o.j = jailExpiries[k] || 0;
    if (dailyClaims[k]) o.d = dailyClaims[k];
    if (kitClaims[k]) o.k = kitClaims[k];
    if (xmasClaims[k]) o.g = xmasClaims[k];
    if (noelClaims[k] && Object.keys(noelClaims[k]).length) o.n = noelClaims[k];
    if (codeClaims[k] && Object.keys(codeClaims[k]).length) o.c = codeClaims[k];
    try {
        api.setPlayerDbValue(id, "fs", JSON.stringify(o));
        return true;
    } catch (e) {
        api.log("savePlayerData error: " + e);
        return false;
    }
}

/* nap du lieu cua nguoi choi vao bo nho, 1 lan moi phien. Phai chay TRUOC moi logic dung role / jail / claims. */
function ensurePlayerLoaded(id) {
    if (loadedPlayers[id]) return;
    let k = api.getPlayerDbId(id);
    let raw = null;
    try {
        raw = api.getPlayerDbValue(id, "fs");
    } catch (e) {
        dbReadFailed[id] = true;
        api.log("getPlayerDbValue error: " + e);
    }
    loadedPlayers[id] = true;
    if (typeof raw !== "string" || !raw) return;

    try {
        let o = JSON.parse(raw);
        if (o.r) roleMap[k] = o.r;
        if (o.l) langMap[k] = o.l;
        if (o.h) homes[k] = o.h;
        if (o.j !== undefined) {
            playerRanks[k] = "[Prisoner]";
            jailExpiries[k] = o.j;
        }
        if (o.d) dailyClaims[k] = o.d;
        if (o.k) kitClaims[k] = o.k;
        if (o.g) xmasClaims[k] = o.g;
        if (o.n) noelClaims[k] = o.n;
        if (o.c) codeClaims[k] = o.c;
    } catch (e) {
        dbReadFailed[id] = true;
        api.log("player data parse error: " + e);
    }
}

/* luu tat ca: du lieu chung + du lieu cua moi nguoi dang online */
function saveRanks() {
    if (hasLoaded) saveGlobalData();
    api.getPlayerIds().forEach(id => savePlayerData(id));
    dirty = false;
    return true;
}

/* luu NGAY khi co thay doi (khong doi chu ky) de thoat game / dong lobby khong lam mat du lieu */
function persist() {
    dirty = true;
    saveRanks();
}

/* nap du lieu chung luc khoi dong (du lieu rieng cua tung nguoi nap bang ensurePlayerLoaded) */
function loadRanks() {
    try {
        loadGlobalData();
        hasLoaded = true;
    } catch (e) {
        api.log("loadGlobalData error (se thu lai): " + e);     /* chua doc duoc -> khong ghi de DB, tick se thu lai */
    }
}

/* giu ten cu cho cac lenh nhan qua: luu ngay */
function persistClaims(id) {
    persist();
}


/* ============================================================
   NAMETAG / CHAT TAGS
   ============================================================ */

/* mang {str, style}: [Role][Role] ... (dung chung cho nametag + chat).
   Moi tag giu MAU RIENG cua role do; TEN nguoi choi (chat, nametag) lay mau cua role CAO NHAT. */
function getTitleParts(playerId) {
    let roles = displayRoles(playerId);
    return roles.map(r => ({
        str: "[" + roleLabel(r) + "]",
        style: { color: ROLES[r].color }
    }));
}

function updateNametag(pId) {
    if (!api.playerIsInGame(pId)) return;
    let n = api.getEntityName(pId);
    let tags = getTitleParts(pId);
    tags.push({ str: " " + n, style: { color: ROLES[displayTopRole(pId)].color } });
    A("setTargetedPlayerSettingForEveryone", pId, "nameTagInfo", { content: tags }, true);
}

function refreshAllNametags() {
    api.getPlayerIds().forEach(id => { updateNametag(id); updateLeaderboard(id); });
}


/* ============================================================
   PLAYER STATS (cache trong RAM, ghi xuong Moonstone Chest)
   ============================================================ */

function readStatsFromChest(id) {
    let slot = A("getMoonstoneChestItemSlot", id, 0);
    let a = (slot && slot.attributes && slot.attributes.customAttributes) || {};
    return {
        money: Number(a.money) || 0,
        kills: Number(a.kills) || 0,
        deaths: Number(a.deaths) || 0,
        playtime: Number(a.playtime) || 0
    };
}

function initializePlayerStats(id) {
    let slot = A("getMoonstoneChestItemSlot", id, 0);
    if (!slot || !slot.attributes || !slot.attributes.customAttributes) {
        A("setMoonstoneChestItemSlot", id, 0, "Dirt", 1, {
            customAttributes: { money: 0, kills: 0, deaths: 0, playtime: 0 }
        });
    }
    statsCache[id] = readStatsFromChest(id);
}

function getPlayerStats(id) {
    if (!statsCache[id]) statsCache[id] = readStatsFromChest(id);
    return statsCache[id];
}

function setPlayerStats(id, stats) {
    let clean = {
        money: Math.max(0, Math.floor(Number(stats.money) || 0)),
        kills: Number(stats.kills) || 0,
        deaths: Number(stats.deaths) || 0,
        playtime: Number(stats.playtime) || 0
    };
    statsCache[id] = clean;
    A("setMoonstoneChestItemSlot", id, 0, "Dirt", 1, { customAttributes: clean });
    updateLeaderboard(id);
}

function kdrOf(s) {
    return s.deaths === 0 ? s.kills.toFixed(2) : (s.kills / s.deaths).toFixed(2);
}


/* ============================================================
   DEATH COUNTER
   Moi lan chet chi +1 death, du bao nhieu callback cung bao ve cai chet do.
   Cac nguon: onAttemptKillPlayer (moi kieu chet: roi, void, mob, PvP, !kill),
   onPlayerKilledOtherPlayer, onMobKilledPlayer va onRespawnRequest (du phong).
   ============================================================ */

function markDeath(id) {
    if (!id || deadMark[id]) return;
    deadMark[id] = Date.now();
    let s = getPlayerStats(id);
    s.deaths += 1;
    setPlayerStats(id, s);
}

/* ============================================================
   LOBBY LEADERBOARD  (Kills, Deaths, Playtime + Balance + Role)
   ============================================================ */

function formatPlaytime(ms) {
    let m = Math.floor((Number(ms) || 0) / 60000);
    return Math.floor(m / 60) + "h " + (m % 60) + "m";
}

/* ============================================================
   DA NGON NGU (UI)  -  doi bang !trans Eng / !trans Vie
   Ap dung cho: sidebar (RightInfoText), tieu de cot leaderboard, loi chao / goi y khi vao game.
   Cac thong bao con lai cua lenh van la tieng Anh. Kills / Deaths / KDR giu nguyen o ca 2 ngon ngu.
   ============================================================ */

const I18N = {
    en: {
        name: "Name", kills: "Kills", deaths: "Deaths", kdr: "KDR", playtime: "Playtime", balance: "Balance", rank: "Rank", role: "Role",
        sRole: "ROLE", sRank: "RANK", sBalance: "BALANCE", sCombat: "COMBAT", sPlaytime: "PLAYTIME", sMode: "MODE", sChristmas: "CHRISTMAS",
        hour: "h", minute: "m",
        modes: { Survival: "Survival", Creative: "Creative", Peaceful: "Peaceful" },
        hint: "Type !help to see all commands",
        welcomeTitle: "Welcome to {server}, {name}!",
        welcomeMsg: "👋 Welcome! Type !help for commands. Free rewards: !dailyreward and !dailykit",
        xmasOn: "🎄 Christmas event is ON! Type !gift and !noelgift <1-3> to claim your gifts!",
        version: "🛡️Phiên Bản Game/Game Version: {version}",
        langHint: "🌐 Language: !trans Eng | !trans Vie",
        langSet: "🌐 Language set to English.",
        langUsage: "🌐 Current language: English.  Use: !trans <Eng/Vie>",
        shopTitle: "🛒 {server} SHOP",
        shopItems: "{n} items",
        shopHelp: "!shop <category | type | item>   e.g. !shop pickaxe\n!buy <item> <amount>\n!sell <item> <amount>\n💰 Your balance: ${money}",
        shopTierNote: "(tiers show Buy/Sell)   !buy <item> <amount>  |  !sell <item> <amount>",
        buyWord: "Buy", sellWord: "Sell",
        shopNone: '❌ Nothing matches "{q}". Use !shop to see categories.',
        buyUsage: "Use: !buy <item> <amount>   (see !shop)",
        sellUsage: "Use: !sell <item> <amount>   (see !shop)",
        amountRange: "❌ Amount must be 1 - {max}.",
        notInShop: '❌ "{q}" is not in the shop. Use !shop',
        cantBuy: "❌ {item} cannot be bought (sell only).",
        cantSell: "❌ {item} cannot be sold (buy only).",
        needMoney: "❌ Not enough money! Need ${need}, you have ${have}.",
        giveFail: "❌ Could not give the item (inventory full?). You were not charged.",
        bought: "✅ Bought {n}x {item} for ${price}",
        invRead: "❌ Could not read your inventory.",
        onlyHave: "❌ You only have {n}x {item}.",
        takeFail: "❌ Could not take the item from your inventory.",
        sold: "✅ Sold {n}x {item} for ${price}",
        cat_tools: "⛏️ Tools", cat_weapons: "⚔️ Weapons", cat_armor: "🛡️ Armor", cat_ores: "💎 Ores & Bars", cat_logs: "🪵 Logs", cat_blocks: "🧱 Blocks"
    },
    vi: {
        name: "Tên", kills: "Kills", deaths: "Deaths", kdr: "KDR", playtime: "Thời gian chơi", balance: "Tài sản", rank: "Cấp", role: "Chức vụ",
        sRole: "CHỨC VỤ", sRank: "CẤP", sBalance: "TÀI SẢN", sCombat: "CHIẾN ĐẤU", sPlaytime: "THỜI GIAN CHƠI", sMode: "CHẾ ĐỘ", sChristmas: "NOEL",
        hour: " giờ", minute: " phút",
        modes: { Survival: "Sinh tồn", Creative: "Sáng tạo", Peaceful: "Hòa bình" },
        hint: "Gõ !help để xem tất cả lệnh",
        welcomeTitle: "Chào mừng đến với {server}, {name}!",
        welcomeMsg: "👋 Chào mừng bạn! Gõ !help để xem lệnh. Quà miễn phí: !dailyreward và !dailykit",
        xmasOn: "🎄 Sự kiện Noel đang BẬT! Gõ !gift và !noelgift <1-3> để nhận quà!",
        version: "🛡️Phiên Bản Game/Game Version: {version}",
        langHint: "🌐 Ngôn ngữ: !trans Eng | !trans Vie",
        langSet: "🌐 Đã chuyển sang Tiếng Việt.",
        langUsage: "🌐 Ngôn ngữ hiện tại: Tiếng Việt.  Dùng: !trans <Eng/Vie>",
        shopTitle: "🛒 CỬA HÀNG {server}",
        shopItems: "{n} món",
        shopHelp: "!shop <danh mục | loại | món>   vd: !shop pickaxe\n!buy <món> <số lượng>\n!sell <món> <số lượng>\n💰 Tài sản của bạn: ${money}",
        shopTierNote: "(các bậc hiển thị Mua/Bán)   !buy <món> <số lượng>  |  !sell <món> <số lượng>",
        buyWord: "Mua", sellWord: "Bán",
        shopNone: '❌ Không tìm thấy "{q}". Gõ !shop để xem các danh mục.',
        buyUsage: "Dùng: !buy <món> <số lượng>   (xem !shop)",
        sellUsage: "Dùng: !sell <món> <số lượng>   (xem !shop)",
        amountRange: "❌ Số lượng phải từ 1 - {max}.",
        notInShop: '❌ "{q}" không có trong cửa hàng. Gõ !shop',
        cantBuy: "❌ {item} không thể mua (chỉ bán được).",
        cantSell: "❌ {item} không thể bán (chỉ mua được).",
        needMoney: "❌ Không đủ tiền! Cần ${need}, bạn có ${have}.",
        giveFail: "❌ Không thể đưa vật phẩm (túi đầy?). Bạn chưa bị trừ tiền.",
        bought: "✅ Đã mua {n}x {item} với giá ${price}",
        invRead: "❌ Không đọc được túi đồ của bạn.",
        onlyHave: "❌ Bạn chỉ có {n}x {item}.",
        takeFail: "❌ Không lấy được vật phẩm khỏi túi của bạn.",
        sold: "✅ Đã bán {n}x {item} được ${price}",
        cat_tools: "⛏️ Dụng cụ", cat_weapons: "⚔️ Vũ khí", cat_armor: "🛡️ Giáp", cat_ores: "💎 Khoáng sản & Thỏi", cat_logs: "🪵 Gỗ", cat_blocks: "🧱 Khối"
    }
};

function langOf(id) {
    let l = langMap[api.getPlayerDbId(id)] || CONFIG.DEFAULT_LANG;
    return I18N[l] ? l : "en";
}

/* lay chuoi theo ngon ngu cua nguoi choi (thieu thi dung tieng Anh) */
function tr(id, key) {
    let v = I18N[langOf(id)][key];
    return v !== undefined ? v : I18N.en[key];
}

/* nhu tr() nhung thay {bien} bang gia tri: trf(id, "bought", { n: 5, item: "Coal", price: "250" }) */
function trf(id, key, vars) {
    return String(tr(id, key)).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined) ? vars[k] : m);
}

/* cot cua bang xep hang: moi nguoi choi goi 1 lan luc vao game (va moi khi doi ngon ngu) */
function initLeaderboard(id) {
    A("setClientOption", id, "lobbyLeaderboardInfo", {
        pfp: {},
        name:     { displayName: tr(id, "name"),     sortPriority: 2 },
        kills:    { displayName: tr(id, "kills"),    sortPriority: 0 },
        deaths:   { displayName: tr(id, "deaths"),   sortPriority: 1 },
        playtime: { displayName: tr(id, "playtime"), sortPriority: 3 },
        money:    { displayName: tr(id, "balance"),  sortPriority: 4 },
        rank:     { displayName: tr(id, "rank"),     sortPriority: 5 },
        role:     { displayName: tr(id, "role"),     sortPriority: 6 }
    });
    updateLeaderboard(id);
}

/* gia tri cua 1 nguoi choi (hien cho tat ca moi nguoi). Chi hien 1 ROLE (cao nhat) + mau theo role do. */
function updateLeaderboard(id) {
    if (!api.playerIsInGame(id) || pendingInit[id]) return;
    let st = getPlayerStats(id);
    let top = displayTopRole(id);
    A("setTargetedPlayerSettingForEveryone", id, "colorInLobbyLeaderboard", ROLES[top].color, true);
    A("setTargetedPlayerSettingForEveryone", id, "lobbyLeaderboardValues", {
        kills: String(st.kills),
        deaths: String(st.deaths),
        playtime: formatPlaytime(st.playtime),
        money: "$" + fmt(st.money),
        rank: pvpRankName(st.kills),
        role: roleLabel(top)
    }, true);
}


/* ============================================================
   GAME MODE / JAIL HELPERS
   ============================================================ */

function getMode(id) {
    return gameModes[id] || "Survival";
}

function isInvulnerable(id) {
    return getMode(id) !== "Survival";
}

function isJailed(dbId) {
    return playerRanks[dbId] === "[Prisoner]";
}

function isMuted(dbId) {
    let m = mutedPlayers[dbId];
    if (!m) return false;
    if (m === true) return true;
    if (Date.now() < m) return true;
    delete mutedPlayers[dbId];
    return false;
}

/* Creative  : option creative = true + bat tu
   Peaceful  : bat tu, khong the danh nguoi khac, mob khong gay sat thuong
   Survival  : binh thuong */
function applyProtection(id) {
    A("setClientOption", id, "invincible", isInvulnerable(id));
}

function setGameMode(id, mode) {
    gameModes[id] = mode;
    let dbId = api.getPlayerDbId(id);
    A("setClientOption", id, "creative", mode === "Creative");
    A("setClientOption", id, "canPickBlocks", true);
    A("setClientOption", id, "canChange", !isJailed(dbId));
    applyProtection(id);
    if (mode !== "Survival") healFull(id);
}

function parseMode(s) {
    if (!s) return null;
    let l = String(s).toLowerCase();
    if (l === "creative" || l === "c" || l === "1") return "Creative";
    if (l === "survival" || l === "s" || l === "0") return "Survival";
    if (l === "peaceful" || l === "p" || l === "2") return "Peaceful";
    return null;
}

function jailPlayer(targetId, ms) {
    let dbId = api.getPlayerDbId(targetId);
    playerRanks[dbId] = "[Prisoner]";
    jailExpiries[dbId] = Date.now() + ms;
    if (getMode(targetId) !== "Survival") setGameMode(targetId, "Survival");
    else applyProtection(targetId);
    delete spLunges[targetId];
    delete pendingTrades[targetId];
    A("applyEffect", targetId, "Slowness", ms, {});
    A("setClientOption", targetId, "canChange", false);
    A("setPosition", targetId, CONFIG.JAIL_POS[0], CONFIG.JAIL_POS[1], CONFIG.JAIL_POS[2]);
    updateNametag(targetId);
}

function unjailPlayer(targetId) {
    let dbId = api.getPlayerDbId(targetId);
    delete playerRanks[dbId];
    delete jailExpiries[dbId];
    A("removeEffect", targetId, "Slowness");
    A("setClientOption", targetId, "canChange", true);
    A("setPosition", targetId, spawnPos[0], spawnPos[1], spawnPos[2]);
    updateNametag(targetId);
}

/* nguoi bi jail ma di xa qua JAIL_RADIUS (hoac hoi sinh o cho khac) -> keo ve nha giam */
function enforceJail(id) {
    let p = A("getPosition", id);
    if (!p) return;
    let J = CONFIG.JAIL_POS, R = CONFIG.JAIL_RADIUS;
    if (Math.abs(p[0] - J[0]) > R || Math.abs(p[1] - J[1]) > R || Math.abs(p[2] - J[2]) > R) {
        A("setPosition", id, J[0], J[1], J[2]);
        msg(id, "🔒 You cannot leave jail!", "#FF5555");
    }
}

/* Give item co kiem tra that su co vao tui hay khong.
   Thu nhieu cach viet ten (ten goc, Title Case, UPPER, dau _ -> khoang trang) */
function giveItemSafe(targetId, rawName, amount, extraNames, attrs) {
    let base = String(rawName).trim();
    let spaced = base.replace(/_/g, " ");
    let candidates = [];
    [base].concat(extraNames || [], [titleCase(base), spaced, titleCase(spaced), base.toUpperCase()]).forEach(c => {
        if (c && !candidates.includes(c)) candidates.push(c);
    });

    for (let i = 0; i < candidates.length; i++) {
        let c = candidates[i];
        let before = A("getInventoryItemAmount", targetId, c);
        let threw = false;
        try {
            if (attrs) api.giveItem(targetId, c, amount, attrs);
            else api.giveItem(targetId, c, amount);
        } catch (e) {
            threw = true;
        }
        if (threw) continue;
        let after = A("getInventoryItemAmount", targetId, c);
        if (typeof before === "number" && typeof after === "number") {
            if (after > before) return { ok: true, name: c, given: after - before };
        } else {
            return { ok: true, name: c, given: amount };   /* khong doc duoc tui do -> tin giveItem */
        }
    }
    return { ok: false };
}


/* ============================================================
   RAINBOW OWNER CHAT
   ============================================================ */

function createRainbowMessage(name, text, titleParts) {
    let out = [];
    (titleParts || []).forEach(p => out.push(p));

    let rainbowPart = name + ": " + text;
    let pos = 0;

    for (let ch of rainbowPart) {
        if (!/\s/.test(ch)) {
            let idx = Math.floor(pos) % ownerRainbowColors.length;
            out.push({ str: ch, style: { color: ownerRainbowColors[idx] } });
            pos += 0.45;
        } else {
            out.push({ str: ch });
        }
    }
    return out;
}


/* ============================================================
   COMMAND SYSTEM
   def(["ten", "alias1", ...], levelCanDung, "cach dung", ham)
   level 0 = ai cung dung | 4 Moderator+ | 6 Admin+ | 10 Co-Owner/Owner
   ============================================================ */

const COMMANDS = {};
const LEVELS = {};
const USAGE = {};
const ALIASES = {};
const ALIAS_LIST = {};

function def(names, level, usage, fn) {
    let main = names[0];
    COMMANDS[main] = fn;
    LEVELS[main] = level;
    USAGE[main] = usage;
    ALIAS_LIST[main] = names.slice(1);
    names.slice(1).forEach(a => { ALIASES[a] = main; });
}

function requiredLevel(cmdName) {
    return LEVELS[cmdName] || 0;
}

/* Cac lenh dung duoc ngay ca khi du lieu chua load xong */
const LOAD_SAFE = { help: true, adhelp: true, ownerhelp: true, pos: true };

function suggestCommands(typed, level) {
    if (typed.length < 2) return [];
    let seen = {}, list = [];
    Object.keys(COMMANDS).concat(Object.keys(ALIASES)).forEach(n => {
        if (seen[n]) return;
        seen[n] = true;
        let close = n.indexOf(typed) !== -1 || (n.length >= 3 && typed.indexOf(n) !== -1);
        if (close && requiredLevel(ALIASES[n] || n) <= level) list.push("!" + n);
    });
    return list.slice(0, 5);
}

function processPlayerChatCommand(id, text) {
    text = String(text).trim();
    if (!/^![a-zA-Z]/.test(text)) return false;
    ensurePlayerLoaded(id);

    /* dang bi jail: khong dung duoc bat ky lenh nao */
    if (isJailed(api.getPlayerDbId(id))) {
        msg(id, "🔒 You are in jail and cannot use commands.", "#FF5555");
        return true;
    }

    let parts = text.split(/\s+/);
    let name = parts[0].slice(1).toLowerCase();
    name = ALIASES[name] || name;
    let args = parts.slice(1);

    let handler = COMMANDS[name];
    if (!handler) {
        let typed = parts[0].slice(1).toLowerCase();
        let hints = suggestCommands(typed, getRoleLevel(id));
        msg(id, '❌ Unknown command "' + parts[0] + '". Type !help to see available commands.' +
            (hints.length ? "\nDid you mean: " + hints.join(", ") : ""), "#FF5555");
        return true;
    }
    let need = requiredLevel(name);
    if (need > 0 && getRoleLevel(id) < need) {
        msg(id, "❌ No permission. Requires: " + levelLabel(need) + " or higher.", "#FF0000");
        return true;
    }
    if (!hasLoaded && !LOAD_SAFE[name]) {
        msg(id, "⏳ World data is still loading, try again in a few seconds.", "#FFAA00");
        return true;
    }
    if (need > 0) api.log("[COMMAND] " + api.getEntityName(id) + " used: " + text);

    try {
        handler({
            id: id,
            name: api.getEntityName(id),
            dbId: api.getPlayerDbId(id),
            args: args,
            raw: text
        });
    } catch (e) {
        api.log("Command error (" + name + "): " + e);
        msg(id, "❌ Command error, try again.", "#FF5555");
    }
    return true;
}


/* ---------------- HELP ---------------- */

function cmdLine(k) {
    let al = (ALIAS_LIST[k] || []).map(a => "!" + a).join(" ");
    return "!" + k + (USAGE[k] ? " " + USAGE[k] : "") + (al ? "  (" + al + ")" : "");
}

function listCommands(minLv, maxLv) {
    return Object.keys(COMMANDS)
        .filter(k => { let l = LEVELS[k] || 0; return l >= minLv && l <= maxLv; })
        .sort((a, b) => (LEVELS[a] || 0) - (LEVELS[b] || 0))
        .map(cmdLine);
}

def(["help", "trogiup", "cmds", "commands"], 0, "", c => {
    msg(c.id, "📖 PLAYER COMMANDS\n" + listCommands(0, 0).join("\n"), "#00FFFF");
});

def(["adhelp", "adtrogiup"], LV.MOD, "", c => {
    let top = Math.min(getRoleLevel(c.id), LV.OWNER - 1);
    let lines = listCommands(1, top);
    msg(c.id, "🛡️ STAFF COMMANDS (" + getTopRole(c.id) + ")\n" +
        (lines.length ? lines.join("\n") : "No staff commands for your rank.") +
        "\n(Player commands: !help)", "#00FFFF");
});

def(["ownerhelp", "ownertrogiup"], LV.OWNER, "", c => {
    let t = "👑 ALL COMMANDS\n";
    t += "--- Player ---\n" + listCommands(0, 0).join("\n") + "\n";
    t += "--- Staff ---\n" + listCommands(1, LV.OWNER - 1).join("\n") + "\n";
    t += "--- Owner ---\n" + listCommands(LV.OWNER, 99).join("\n");
    msg(c.id, t, "#FFD700");
});


/* ---------------- INFO ---------------- */

def(["bal", "balance", "money"], 0, "", c => {
    msg(c.id, "💰 Your balance: $" + fmt(getPlayerStats(c.id).money), "#00FF00");
});

def(["rank"], 0, "[player]", c => {
    let tid = c.args[0] ? findPlayer(c.args[0]) : c.id;
    if (!tid) return msg(c.id, "❌ Player not found!", "#FF5555");
    msg(c.id, "⚔️ " + api.getEntityName(tid) + " - PvP Rank: " + pvpRankProgress(getPlayerStats(tid).kills), "#FFD700");
});

def(["trans", "lang", "language"], 0, "<Eng/Vie>", c => {
    let a = String(c.args[0] || "").toLowerCase();
    let lang = null;
    if (["eng", "en", "english"].includes(a)) lang = "en";
    else if (["vie", "vi", "vn", "viet", "vietnamese", "tiengviet"].includes(a)) lang = "vi";

    if (!lang) return msg(c.id, tr(c.id, "langUsage"), "#FFFF00");

    langMap[c.dbId] = lang;
    persist();                                   /* luu ngay: vao lai van giu ngon ngu */
    initLeaderboard(c.id);                       /* doi tieu de cot bang xep hang */
    updateSidebar(c.id);                         /* doi sidebar ngay lap tuc */
    msg(c.id, tr(c.id, "langSet"), "#00FF00");
});

def(["role", "roles"], 0, "[player]", c => {
    let tid = c.args[0] ? findPlayer(c.args[0]) : c.id;
    if (!tid) return msg(c.id, "❌ Player not found!", "#FF5555");
    msg(c.id, "🎖️ " + api.getEntityName(tid) + " - Role: " + displayRoles(tid).map(roleLabel).join(", "), ROLES[displayTopRole(tid)].color);
});

def(["topkills", "leaderboard", "top"], 0, "", c => {
    let rows = api.getPlayerIds().filter(id => api.playerIsInGame(id)).map(id => {
        return { name: api.getEntityName(id), st: getPlayerStats(id), role: displayTopRole(id) };
    });
    rows.sort((a, b) => b.st.kills - a.st.kills);
    rows = rows.slice(0, 10);
    if (!rows.length) return msg(c.id, "No players found.", "gray");

    let t = "🏆 Top 10 Players (online) by Kills:\n";
    rows.forEach((r, i) => {
        t += " " + (i + 1) + ". " + r.name + " [" + roleLabel(r.role) + "] " + pvpRankName(r.st.kills) + " - ⚔️ " + r.st.kills + ", 💀 " + r.st.deaths +
            ", ⏱️ " + formatPlaytime(r.st.playtime) + ", 💰 $" + fmt(r.st.money) + "\n";
    });
    msg(c.id, t, "#FFD700");
});

/* ---------------- RTP ---------------- */

def(["rtp"], 0, "", c => {
    if (isJailed(c.dbId)) return msg(c.id, "❌ You are in jail!", "#FF5555");
    let randomX = getRandomInt(CONFIG.RTP_MIN, CONFIG.RTP_MAX);
    let randomZ = getRandomInt(CONFIG.RTP_MIN, CONFIG.RTP_MAX);
    A("setPosition", c.id, randomX, CONFIG.RTP_Y, randomZ);
    msg(c.id, "✅ You have been randomly teleported ", "lime");
});


/* ---------------- HOMES (luu ngay vao block data) ---------------- */

function getHomes(dbId) {
    if (!homes[dbId]) homes[dbId] = {};
    return homes[dbId];
}

def(["sethome"], 0, "[name]", c => {
    let name = (c.args[0] || "home").toLowerCase();
    if (!/^[a-z0-9_]{1,16}$/.test(name)) {
        return msg(c.id, "❌ Home name: 1-16 chars (a-z, 0-9, _).", "#FF5555");
    }
    let h = getHomes(c.dbId);
    if (!h[name] && Object.keys(h).length >= CONFIG.MAX_HOMES) {
        return msg(c.id, "❌ You can only have " + CONFIG.MAX_HOMES + " homes. Use !delhome <name>.", "#FF5555");
    }
    let p = A("getPosition", c.id);
    if (!p) return msg(c.id, "❌ Could not get your position.", "#FF5555");
    h[name] = [p[0], p[1], p[2]];
    persist();
    msg(c.id, "🏡 Home '" + name + "' saved!", "#00FF00");
});

def(["home"], 0, "[name]", c => {
    if (isJailed(c.dbId)) return msg(c.id, "❌ You are in jail!", "#FF5555");
    let name = (c.args[0] || "home").toLowerCase();
    let pos = getHomes(c.dbId)[name];
    if (!pos) return msg(c.id, "❌ Home '" + name + "' not found. Use !homelist", "#FF5555");
    A("setPosition", c.id, pos[0], pos[1], pos[2]);
    msg(c.id, "🏡 Teleported to home '" + name + "'.", "#00FF00");
});

def(["delhome"], 0, "<name>", c => {
    let name = (c.args[0] || "").toLowerCase();
    let h = getHomes(c.dbId);
    if (!name || !h[name]) return msg(c.id, "Use: !delhome <name>", "#FFFF00");
    delete h[name];
    persist();
    msg(c.id, "🗑️ Home '" + name + "' deleted.", "#FFAA00");
});

def(["homelist", "homes"], 0, "", c => {
    let names = Object.keys(getHomes(c.dbId));
    msg(c.id, names.length
        ? "🏡 Your homes (" + names.length + "/" + CONFIG.MAX_HOMES + "): " + names.join(", ")
        : "🏡 You have no homes. Use !sethome", "#00FFFF");
});


/* ---------------- DAILY KIT / DAILY REWARD (luu NGAY, khong dupe) ---------------- */

const ALL_TIERS = ["Wood", "Stone", "Iron", "Gold", "Diamond"];
const KIT_TYPES = {
    "Pickaxe": ALL_TIERS,
    "Axe": ALL_TIERS,
    "Sword": ALL_TIERS,
    "Spade": ALL_TIERS,
    "Hoe": ALL_TIERS,
    "Boomerang": ALL_TIERS,
    "Whip": ALL_TIERS,
    "Dagger": ["Wood", "Stone", "Iron", "Diamond"],
    "Hang Glider": ["Iron", "Gold", "Diamond"]
};

function randomKitItem() {
    let type = pickRandom(Object.keys(KIT_TYPES));
    return pickRandom(KIT_TYPES[type]) + " " + type;
}

def(["dailykit", "kit"], 0, "", c => {
    let now = Date.now();
    let last = kitClaims[c.dbId];
    if (last && now - last < CONFIG.KIT_COOLDOWN) {
        return msg(c.id, "🎁 Daily kit available again in " + formatDuration(CONFIG.KIT_COOLDOWN - (now - last)) + ".", "#FFFF00");
    }
    let got = [];
    let tries = 0;
    while (got.length < CONFIG.KIT_ITEM_COUNT && tries < 20) {
        tries++;
        let r = giveItemSafe(c.id, randomKitItem(), 1);
        if (r.ok) got.push(r.name);
    }
    if (!got.length) return msg(c.id, "❌ Could not give kit (inventory full?).", "#FF5555");
    kitClaims[c.dbId] = now;
    persistClaims(c.id);
    msg(c.id, "🎁 Daily kit claimed!\n" + got.join("\n"), "#00FF00");
});

def(["dailyreward", "daily"], 0, "", c => {
    let now = Date.now();
    if (dailyClaims[c.dbId] && now - dailyClaims[c.dbId] < CONFIG.DAILY_COOLDOWN) {
        let remaining = CONFIG.DAILY_COOLDOWN - (now - dailyClaims[c.dbId]);
        return msg(c.id, "🎁 You already claimed your daily reward!\nTry again in " + formatDuration(remaining) + ".", "#FFFF00");
    }
    let s = getPlayerStats(c.id);
    s.money += CONFIG.DAILY_REWARD;
    dailyClaims[c.dbId] = now;
    setPlayerStats(c.id, s);
    persistClaims(c.id);
    msg(c.id, "💸 Mẹ bạn đã cho bạn tiền tiêu vặt (+$" + fmt(CONFIG.DAILY_REWARD) + ")", "#00FF00");
});


/* ---------------- GAMBLING ---------------- */

def(["lottery"], 0, "<amount>", c => {
    let amount = parseAmount(c.args[0]);
    if (isNaN(amount) || amount <= 0) return msg(c.id, "Use: !lottery <amount>");
    if (amount > CONFIG.LOTTERY_MAX_BET) return msg(c.id, "❌ Max bet: $" + fmt(CONFIG.LOTTERY_MAX_BET));
    let s = getPlayerStats(c.id);
    if (s.money < amount) return msg(c.id, "❌ Not enough money!");

    s.money -= amount;
    if (Math.random() < CONFIG.LOTTERY_WIN_CHANCE) {
        let win = amount * CONFIG.LOTTERY_MULTIPLIER;
        s.money += win;
        api.broadcastMessage("🎰 " + c.name + " won $" + fmt(win) + " from the lottery!");
    } else {
        msg(c.id, "🎰 You lost $" + fmt(amount));
    }
    setPlayerStats(c.id, s);
});

def(["coinflip"], 0, "<amount>", c => {
    let amount = parseAmount(c.args[0]);
    if (isNaN(amount) || amount <= 0) return msg(c.id, "Use: !coinflip <amount>", "#FFFF00");
    if (amount > CONFIG.COINFLIP_MAX_BET) return msg(c.id, "❌ Max bet: $" + fmt(CONFIG.COINFLIP_MAX_BET), "#FF5555");
    let s = getPlayerStats(c.id);
    if (s.money < amount) return msg(c.id, "❌ Not enough money!", "#FF5555");

    s.money -= amount;
    if (Math.random() < CONFIG.COINFLIP_WIN_CHANCE) {
        s.money += amount * 2;
        msg(c.id, "🪙 Heads! You won $" + fmt(amount) + "!", "#00FF00");
        if (amount >= 100000) api.broadcastMessage("🪙 " + c.name + " won $" + fmt(amount) + " in a coinflip!");
    } else {
        msg(c.id, "🪙 Tails! You lost $" + fmt(amount) + ".", "#FF5555");
    }
    setPlayerStats(c.id, s);
});


/* ---------------- SHOP DATA ----------------
   Gia: tool/axe/sword lay tu Nothing SMP V6; cac mon moi (Spear, Mace, Dagger, Whip,
   Boomerang, Armor, Sand, Red Sand, Magma, Ice) la gia DE XUAT - sua so ben duoi.
   Gia ban = 50% gia mua. null = khong ho tro chieu do. */

const SHOP = {};          /* "wood pickaxe" -> { name, cat, buy, sell } */
const SHOP_CATS = [
    { key: "tools",   title: "⛏️ Tools" },
    { key: "weapons", title: "⚔️ Weapons" },
    { key: "armor",   title: "🛡️ Armor" },
    { key: "ores",    title: "💎 Ores & Bars" },
    { key: "logs",    title: "🪵 Logs" },
    { key: "blocks",  title: "🧱 Blocks" }
];
const SHOP_GROUPS = [];   /* thu tu hien thi: { cat, label, names: [...] } */
const SHOP_TIERS = ["Wood", "Stone", "Iron", "Gold", "Diamond"];

function addShop(cat, name, buy, sell) {
    SHOP[name.toLowerCase()] = { name: name, cat: cat, buy: buy, sell: sell };
    return name;
}
function addSingle(cat, name, buy, sell) {
    addShop(cat, name, buy, sell);
    SHOP_GROUPS.push({ cat: cat, label: name, names: [name] });
}
/* prices = gia mua theo thu tu Wood, Stone, Iron, Gold, Diamond */
function addTiered(cat, type, prices) {
    let names = SHOP_TIERS.map((t, i) => addShop(cat, t + " " + type, prices[i], Math.floor(prices[i] / 2)));
    SHOP_GROUPS.push({ cat: cat, label: type, names: names });
}

/* ---- Tools ---- */
addTiered("tools", "Pickaxe",    [50, 250, 1250, 2500, 7500]);
addTiered("tools", "Axe",        [2, 5, 25, 50, 150]);
addTiered("tools", "Spade",      [50, 250, 1250, 2500, 7500]);
addTiered("tools", "Hoe",        [50, 250, 1250, 2500, 7500]);

/* ---- Weapons ---- */
addTiered("weapons", "Sword",     [100, 374, 1750, 3000, 10000]);
addTiered("weapons", "Spear",     [80, 300, 1500, 2600, 9000]);
addTiered("weapons", "Mace",      [150, 500, 2500, 4500, 15000]);
addTiered("weapons", "Dagger",    [60, 200, 1000, 2000, 6000]);
addTiered("weapons", "Whip",      [80, 300, 1500, 2600, 8000]);
addTiered("weapons", "Boomerang", [60, 250, 1200, 2400, 7000]);

/* ---- Armor ---- */
addTiered("armor", "Helmet",     [80, 300, 1500, 3000, 9000]);
addTiered("armor", "Chestplate", [150, 550, 2800, 5500, 16000]);
addTiered("armor", "Gauntlets",  [60, 220, 1100, 2200, 6500]);
addTiered("armor", "Leggings",   [120, 450, 2300, 4600, 13000]);
addTiered("armor", "Boots",      [70, 250, 1300, 2600, 7500]);

/* ---- Ores & Bars ---- */
addSingle("ores", "Coal", 50, 25);
addSingle("ores", "Iron Bar", 250, 125);
addSingle("ores", "Gold Bar", 1000, 500);
addSingle("ores", "Diamond", 5000, 2500);
addSingle("ores", "Moonstone", 25000, 12500);

/* ---- Logs ---- */
addSingle("logs", "Pine Log", 10, 5);
addSingle("logs", "Plum Log", 25, 12);
addSingle("logs", "Palm Log", 40, 20);
addSingle("logs", "Pear Log", 60, 30);
addSingle("logs", "Maple Log", 80, 40);
addSingle("logs", "Cedar Log", 120, 60);
addSingle("logs", "Aspen Log", 180, 90);
addSingle("logs", "Mango Log", 250, 125);
addSingle("logs", "Jungle Log", 400, 200);
addSingle("logs", "Cherry Log", 750, 375);
addSingle("logs", "Spectral Log", 2500, 1250);

/* ---- Blocks ---- */
addSingle("blocks", "Stone", 124, 62);
addSingle("blocks", "Messy Stone", 50, 25);
addSingle("blocks", "Sand", 20, 10);
addSingle("blocks", "Red Sand", 30, 15);
addSingle("blocks", "Magma", 150, 75);
addSingle("blocks", "Ice", 100, 50);

function findShopItem(raw) {
    if (!raw) return null;
    return SHOP[String(raw).replace(/_/g, " ").trim().toLowerCase()] || null;
}

function priceTxt(v) {
    return v === null ? "—" : "$" + fmt(v);
}

/* "!buy Diamond Pickaxe 5"  hoac  "!buy 5 Diamond Pickaxe"  (khong ghi so = 1) */
function parseQtyItem(args) {
    let a = args.slice();
    let qty = 1;
    if (a.length > 1 && /^\d+$/.test(a[a.length - 1])) qty = parseInt(a.pop(), 10);
    else if (a.length > 1 && /^\d+$/.test(a[0])) qty = parseInt(a.shift(), 10);
    return { item: a.join(" "), qty: qty };
}

function stripS(x) {
    return String(x).toLowerCase().replace(/s$/, "");
}

function findShopCat(q) {
    return SHOP_CATS.find(k => k.key === q || stripS(k.key) === stripS(q)) || null;
}

/* nhom nhieu bac (Pickaxe, Sword, Boots...) khop theo ten loai: "pickaxe", "pickaxes"... */
function findShopGroup(q) {
    return SHOP_GROUPS.find(g => g.names.length > 1 && stripS(g.label) === stripS(q)) || null;
}

/* ten ITEM va ten LOAI (Pickaxe, Boots...) giu nguyen tieng Anh de lenh luon dung dung; chi dich phan giao dien */
function groupLine(id, g) {
    let L = tr(id, "buyWord"), S = tr(id, "sellWord");
    if (g.names.length === 1) {
        let i = SHOP[g.names[0].toLowerCase()];
        return "• " + i.name + "  -  " + L + " " + priceTxt(i.buy) + " | " + S + " " + priceTxt(i.sell);
    }
    return "• " + g.label + "  -  " + g.names.map(n => {
        let i = SHOP[n.toLowerCase()];
        return n.split(" ")[0] + " " + priceTxt(i.buy) + "/" + priceTxt(i.sell);
    }).join(" | ");
}

function catTitle(id, cat) {
    return tr(id, "cat_" + cat.key);
}


/* ---------------- SHOP COMMANDS ---------------- */

def(["shop"], 0, "[category | type | item]", c => {
    let q = c.args.join(" ").trim().toLowerCase().replace(/_/g, " ");
    let L = tr(c.id, "buyWord"), S = tr(c.id, "sellWord");

    /* !shop  -> danh sach danh muc */
    if (!q) {
        let items = Object.keys(SHOP).map(k => SHOP[k]);
        let t = trf(c.id, "shopTitle", { server: CONFIG.SERVER_NAME }) + "\n";
        SHOP_CATS.forEach(k => {
            t += catTitle(c.id, k) + "  -  !shop " + k.key + "  (" + trf(c.id, "shopItems", { n: items.filter(i => i.cat === k.key).length }) + ")\n";
        });
        t += "\n" + trf(c.id, "shopHelp", { money: fmt(getPlayerStats(c.id).money) });
        return msg(c.id, t, "#0ADD08");
    }

    /* !shop <category> */
    let cat = findShopCat(q);
    if (cat) {
        let t = catTitle(c.id, cat) + "\n";
        SHOP_GROUPS.filter(g => g.cat === cat.key).forEach(g => { t += groupLine(c.id, g) + "\n"; });
        t += "\n" + tr(c.id, "shopTierNote");
        return msg(c.id, t, "#0ADD08");
    }

    /* !shop <type>: pickaxe, sword, boots... */
    let grp = findShopGroup(q);
    if (grp) {
        let t = "🛒 " + grp.label + "\n";
        grp.names.forEach(n => {
            let i = SHOP[n.toLowerCase()];
            t += "• " + i.name + "  -  " + L + " " + priceTxt(i.buy) + " | " + S + " " + priceTxt(i.sell) + "\n";
        });
        return msg(c.id, t, "#0ADD08");
    }

    /* !shop <item> */
    let it = findShopItem(q);
    if (it) {
        return msg(c.id, "🛒 " + it.name + "\n" + L + ": " + priceTxt(it.buy) + "\n" + S + ": " + priceTxt(it.sell), "#0ADD08");
    }
    msg(c.id, trf(c.id, "shopNone", { q: q }), "#FF5555");
});

def(["buy"], 0, "<item> <amount>", c => {
    let q = parseQtyItem(c.args);
    if (!q.item) return msg(c.id, tr(c.id, "buyUsage"), "#FFFF00");
    if (q.qty <= 0 || q.qty > CONFIG.MAX_ITEM_AMOUNT) {
        return msg(c.id, trf(c.id, "amountRange", { max: CONFIG.MAX_ITEM_AMOUNT }), "#FF5555");
    }
    let it = findShopItem(q.item);
    if (!it) return msg(c.id, trf(c.id, "notInShop", { q: q.item }), "#FF5555");
    if (it.buy === null) return msg(c.id, trf(c.id, "cantBuy", { item: it.name }), "#FF5555");

    let s = getPlayerStats(c.id);
    let cost = it.buy * q.qty;
    if (s.money < cost) {
        return msg(c.id, trf(c.id, "needMoney", { need: fmt(cost), have: fmt(s.money) }), "#FF5555");
    }
    let r = giveItemSafe(c.id, it.name, q.qty);
    if (!r.ok) return msg(c.id, tr(c.id, "giveFail"), "#FF5555");

    let paid = it.buy * r.given;      /* chi tinh tien dung so item thuc su nhan duoc */
    s.money -= paid;
    setPlayerStats(c.id, s);
    msg(c.id, trf(c.id, "bought", { n: r.given, item: it.name, price: fmt(paid) }), "#00FF00");
});

def(["sell"], 0, "<item> <amount>", c => {
    let q = parseQtyItem(c.args);
    if (!q.item) return msg(c.id, tr(c.id, "sellUsage"), "#FFFF00");
    if (q.qty <= 0 || q.qty > CONFIG.MAX_ITEM_AMOUNT) {
        return msg(c.id, trf(c.id, "amountRange", { max: CONFIG.MAX_ITEM_AMOUNT }), "#FF5555");
    }
    let it = findShopItem(q.item);
    if (!it) return msg(c.id, trf(c.id, "notInShop", { q: q.item }), "#FF5555");
    if (it.sell === null) return msg(c.id, trf(c.id, "cantSell", { item: it.name }), "#FF5555");

    let owned = A("getInventoryItemAmount", c.id, it.name);
    if (typeof owned !== "number") return msg(c.id, tr(c.id, "invRead"), "#FF5555");
    if (owned < q.qty) return msg(c.id, trf(c.id, "onlyHave", { n: owned, item: it.name }), "#FF5555");

    A("removeItemName", c.id, it.name, q.qty);
    let after = A("getInventoryItemAmount", c.id, it.name);
    let removed = typeof after === "number" ? owned - after : 0;   /* chi tra tien cho so item that su bi lay di */
    if (removed <= 0) return msg(c.id, tr(c.id, "takeFail"), "#FF5555");

    let value = it.sell * removed;
    let s = getPlayerStats(c.id);
    s.money += value;
    setPlayerStats(c.id, s);
    msg(c.id, trf(c.id, "sold", { n: removed, item: it.name, price: fmt(value) }), "#00FF00");
});


/* ---------------- PAY ---------------- */

def(["pay"], 0, "<player> <amount>", c => {
    let tid = findPlayer(c.args[0]);
    let amount = parseAmount(c.args[1]);
    if (!tid || tid === c.id || isNaN(amount) || amount <= 0) {
        return msg(c.id, "Use: !pay <player> <amount>   (online player, not yourself)", "#FFFF00");
    }
    let s = getPlayerStats(c.id);
    if (s.money < amount) return msg(c.id, "❌ Not enough money. You have $" + fmt(s.money) + ".", "#FF5555");
    let r = getPlayerStats(tid);
    s.money -= amount;
    r.money += amount;
    setPlayerStats(c.id, s);
    setPlayerStats(tid, r);
    msg(c.id, "💸 Paid $" + fmt(amount) + " to " + api.getEntityName(tid), "#00FF00");
    msg(tid, "💰 Received $" + fmt(amount) + " from " + c.name, "#00FFAA");
});


/* ---------------- TRADE ----------------
   !trade <player> <item> [amount] [price]   gui loi moi (het han sau 60s)
   !trade accept | deny | cancel
   Item chi chuyen khi nguoi nhan accept; neu that bai thi tra lai nguoi gui. */

function resolveOwnedItem(id, raw) {
    let base = String(raw).trim();
    let spaced = base.replace(/_/g, " ");
    let shopIt = findShopItem(base);
    let list = [];
    if (shopIt) list.push(shopIt.name);
    [base, titleCase(base), spaced, titleCase(spaced)].forEach(n => { if (n && !list.includes(n)) list.push(n); });
    for (let i = 0; i < list.length; i++) {
        let a = A("getInventoryItemAmount", id, list[i]);
        if (typeof a === "number" && a > 0) return { name: list[i], amount: a };
    }
    return null;
}

function finishTrade(receiverId, p) {
    let sender = p.from;
    let sName = api.getEntityName(sender);
    let rName = api.getEntityName(receiverId);

    let have = A("getInventoryItemAmount", sender, p.item);
    if (typeof have !== "number" || have < p.qty) {
        delete pendingTrades[receiverId];
        msg(receiverId, "❌ Trade cancelled: " + sName + " no longer has the items.", "#FF5555");
        msg(sender, "❌ Trade cancelled: you no longer have " + p.qty + "x " + p.item + ".", "#FF5555");
        return;
    }
    let rs = getPlayerStats(receiverId);
    if (rs.money < p.price) {
        return msg(receiverId, "❌ Not enough money. This trade costs $" + fmt(p.price) + ".", "#FF5555");
    }

    A("removeItemName", sender, p.item, p.qty);
    let have2 = A("getInventoryItemAmount", sender, p.item);
    let removed = typeof have2 === "number" ? have - have2 : 0;
    if (removed < p.qty) {
        if (removed > 0) giveItemSafe(sender, p.item, removed);
        delete pendingTrades[receiverId];
        msg(receiverId, "❌ Trade failed. Nothing was exchanged.", "#FF5555");
        msg(sender, "❌ Trade failed. Nothing was exchanged.", "#FF5555");
        return;
    }

    let g = giveItemSafe(receiverId, p.item, p.qty);
    if (!g.ok || g.given < p.qty) {
        if (g.ok && g.given > 0) A("removeItemName", receiverId, g.name, g.given);
        giveItemSafe(sender, p.item, p.qty);
        delete pendingTrades[receiverId];
        msg(receiverId, "❌ Trade failed (inventory full?). Items were returned to " + sName + ".", "#FF5555");
        msg(sender, "❌ Trade failed (" + rName + "'s inventory full?). Your items were returned.", "#FF5555");
        return;
    }

    if (p.price > 0) {
        rs.money -= p.price;
        let ss = getPlayerStats(sender);
        ss.money += p.price;
        setPlayerStats(receiverId, rs);
        setPlayerStats(sender, ss);
    }
    delete pendingTrades[receiverId];
    let priceInfo = p.price > 0 ? " for $" + fmt(p.price) : " (free)";
    msg(receiverId, "🤝 You received " + p.qty + "x " + p.item + " from " + sName + priceInfo + ".", "#00FF00");
    msg(sender, "🤝 " + rName + " accepted. You traded " + p.qty + "x " + p.item + priceInfo + ".", "#00FF00");
}

function answerTrade(c, sub) {
    if (sub === "cancel") {
        let found = false;
        for (let k in pendingTrades) {
            if (pendingTrades[k].from === c.id) {
                msg(k, "🤝 " + c.name + " cancelled the trade request.", "#FFAA00");
                delete pendingTrades[k];
                found = true;
            }
        }
        return msg(c.id, found ? "🤝 Trade request cancelled." : "You have no pending trade request.", "#FFAA00");
    }

    let p = pendingTrades[c.id];
    if (!p) return msg(c.id, "You have no pending trade request.", "#FFAA00");
    if (Date.now() > p.expires) {
        delete pendingTrades[c.id];
        return msg(c.id, "⌛ That trade request has expired.", "#FFAA00");
    }
    if (!api.playerIsInGame(p.from)) {
        delete pendingTrades[c.id];
        return msg(c.id, "❌ The other player is no longer online.", "#FF5555");
    }
    if (sub === "deny") {
        delete pendingTrades[c.id];
        msg(p.from, "🤝 " + c.name + " declined your trade.", "#FFAA00");
        return msg(c.id, "🤝 Trade declined.", "#FFAA00");
    }
    finishTrade(c.id, p);
}

def(["trade"], 0, "<player> <item> [amount] [price]  |  accept / deny / cancel", c => {
    let sub = String(c.args[0] || "").toLowerCase();
    if (c.args.length === 1 && (sub === "accept" || sub === "deny" || sub === "cancel")) {
        return answerTrade(c, sub);
    }
    if (c.args.length < 2) {
        return msg(c.id, "Use: !trade <player> <item> [amount] [price]\nThen the other player types !trade accept", "#FFFF00");
    }
    let tid = findPlayer(c.args[0]);
    if (!tid || tid === c.id) return msg(c.id, "❌ Player not found (must be online, not yourself).", "#FF5555");

    let rest = c.args.slice(1);
    let nums = [];
    while (rest.length > 1 && nums.length < 2 && /^\d+$/.test(rest[rest.length - 1])) {
        nums.unshift(parseInt(rest.pop(), 10));
    }
    let qty = nums.length ? nums[0] : 1;
    let price = nums.length > 1 ? nums[1] : 0;
    let itemRaw = rest.join(" ");

    if (!itemRaw) return msg(c.id, "Use: !trade <player> <item> [amount] [price]", "#FFFF00");
    if (qty <= 0 || qty > CONFIG.MAX_ITEM_AMOUNT) {
        return msg(c.id, "❌ Amount must be 1 - " + CONFIG.MAX_ITEM_AMOUNT + ".", "#FF5555");
    }
    if (price > 1e12) return msg(c.id, "❌ Price too high.", "#FF5555");

    let owned = resolveOwnedItem(c.id, itemRaw);
    if (!owned) return msg(c.id, '❌ You don\'t have "' + itemRaw + '".', "#FF5555");
    if (owned.amount < qty) return msg(c.id, "❌ You only have " + owned.amount + "x " + owned.name + ".", "#FF5555");

    let existing = pendingTrades[tid];
    if (existing && existing.from !== c.id && Date.now() < existing.expires) {
        return msg(c.id, "❌ " + api.getEntityName(tid) + " already has a pending trade request. Try again later.", "#FF5555");
    }

    pendingTrades[tid] = { from: c.id, item: owned.name, qty: qty, price: price, expires: Date.now() + CONFIG.TRADE_EXPIRE_MS };
    let priceInfo = price > 0 ? "for $" + fmt(price) : "for FREE";
    let secs = Math.round(CONFIG.TRADE_EXPIRE_MS / 1000);
    msg(c.id, "🤝 Trade request sent to " + api.getEntityName(tid) + ": " + qty + "x " + owned.name + " " + priceInfo + " (" + secs + "s).", "#00FFFF");
    msg(tid, "🤝 " + c.name + " wants to trade you " + qty + "x " + owned.name + " " + priceInfo + ".\nType !trade accept or !trade deny (" + secs + "s).", "#00FFFF");
});


/* ---------------- STAFF: JAIL (Moderator+) ---------------- */

def(["jail"], LV.MOD, "<player> [time]", c => {
    let tid = findPlayer(c.args[0]);
    if (!tid) return msg(c.id, "Use: !jail <player> [time]   (e.g. !jail Steve 30m)", "#FFFF00");
    let tn = api.getEntityName(tid);
    if (!canTarget(c.id, tid)) return msg(c.id, "❌ You cannot jail someone with an equal or higher role.", "#FF0000");
    let dur = isTimeToken(c.args[1]) ? parseTime(c.args[1]) : null;
    if (!dur || dur <= 0) dur = CONFIG.DEFAULT_JAIL_MS;
    jailPlayer(tid, dur);
    persist();                                           /* luu ngay: thoat game / dong lobby van con bi jail */
    msg(tid, "🔒 You were jailed by " + c.name + " for " + formatDuration(dur) + ". You cannot use commands or leave.", "#FF5555");
    api.broadcastMessage("🔒 " + tn + " was jailed by " + c.name + " for " + formatDuration(dur) + ".");
});

def(["unjail"], LV.MOD, "<player>", c => {
    let tid = findPlayer(c.args[0]);
    if (!tid) return msg(c.id, "Use: !unjail <player>", "#FFFF00");
    if (!isJailed(api.getPlayerDbId(tid))) return msg(c.id, "❌ " + api.getEntityName(tid) + " is not in jail.", "#FF5555");
    unjailPlayer(tid);
    persist();
    api.broadcastMessage("🔓 " + api.getEntityName(tid) + " was released by " + c.name + "!");
});


/* ---------------- STAFF: GM / KILL (Admin+) ---------------- */

def(["gm", "gamemode"], LV.ADMIN, "<player> <Creative/Peaceful/Survival>", c => {
    if (!c.args.length) {
        return msg(c.id, "Use: !gm <player> <Creative/Peaceful/Survival>", "#FFFF00");
    }
    let mode = parseMode(c.args[0]);
    let targetArg = c.args[1];
    if (!mode && c.args[1]) {            /* cho phep ca 2 kieu: !gm <mode> <player> va !gm <player> <mode> */
        mode = parseMode(c.args[1]);
        targetArg = c.args[0];
    }
    if (!mode) return msg(c.id, "❌ Invalid mode. Use: Creative, Survival or Peaceful", "#FF5555");

    let tid = targetArg ? findPlayer(targetArg) : c.id;
    if (!tid) return msg(c.id, "❌ Player not found!", "#FF5555");

    setGameMode(tid, mode);
    let tn = api.getEntityName(tid);
    msg(c.id, "🎮 " + tn + " is now in " + mode + " mode.", "#00FF00");
    if (tid !== c.id) msg(tid, "🎮 Your game mode was set to " + mode + " by " + c.name + ".", "#00FFAA");
});

def(["kill"], LV.ADMIN, "<player | all | others>", c => {
    if (!c.args.length) return msg(c.id, "Use: !kill <player | all | others>", "#FFFF00");
    let r = resolveTargets(c, c.args.join(" "), true, true);
    if (!r) return;

    r.ids.forEach(id => {
        A("killLifeform", id);
        if (id !== c.id) {
            msg(id, "You got killed by " + c.name + ".", "#FF5555");
            msg(c.id, "You killed: " + api.getEntityName(id) + ".", "#00FF00");
        }
    });
    if (r.group) msg(c.id, "💀 Killed " + r.ids.length + " player(s)." + skippedNote(r), "#00FF00");
});


/* ---------------- OWNER / CO-OWNER ---------------- */

def(["invincible", "invicible"], LV.OWNER, "", c => {
    const armor = [
        "Diamond Helmet",
        "Diamond Chestplate",
        "Diamond Gauntlets",
        "Diamond Leggings",
        "Diamond Boots"
    ];
    for (const item of armor) {
        A("giveItem", c.id, item, 1, {
            customDisplayName: "Invincible " + item,
            customDescription: "The Opest Armor!",
            customAttributes: {
                enchantments: {
                    "Health": 100,
                    "Health Regen": 100,
                    "Protection": 100,
                    "Knockback Resist": 100,
                    "Stomp Damage": 100
                },
                enchantmentTier: "Tier 5"
            }
        });
    }
    msg(c.id, "🛡️ You received the Invincible Armor!", "#FFD700");
});

def(["invisible"], LV.OWNER, "<seconds | null | off>", c => {
    let a = String(c.args[0] || "").toLowerCase();
    if (!a) return msg(c.id, "Use: !invisible <seconds | null | off>   (null = no time limit)", "#FFFF00");

    if (a === "off") {
        A("removeEffect", c.id, "Invisible");
        return msg(c.id, "👁️ Invisible OFF", "#FFAA00");
    }
    if (a === "null") {
        A("applyEffect", c.id, "Invisible", null, {});
        return msg(c.id, "👻 Invisible ON (no time limit). Use !invisible off to turn off.", "#00FF00");
    }
    let sec = parseAmount(a);
    if (isNaN(sec) || sec <= 0 || sec > 86400) return msg(c.id, "❌ Seconds must be 1 - 86400, or use null / off.", "#FF5555");
    A("applyEffect", c.id, "Invisible", sec * 1000, {});
    msg(c.id, "👻 Invisible ON for " + sec + "s", "#00FF00");
});

def(["moneygive", "givemoney"], LV.OWNER, "<player> <amount>", c => {
    let tid = findPlayer(c.args[0]);
    let amount = parseAmount(c.args[1]);
    if (!tid || isNaN(amount) || amount <= 0) return msg(c.id, "Use: !moneygive <player> <amount>", "#FFFF00");
    let s = getPlayerStats(tid);
    s.money += amount;
    setPlayerStats(tid, s);
    api.log("[MONEYGIVE] " + c.name + " gave $" + amount + " to " + api.getEntityName(tid));
    msg(c.id, "💰 Gave $" + fmt(amount) + " to " + api.getEntityName(tid) + ".", "#00FF00");
    if (tid !== c.id) msg(tid, "💰 You received $" + fmt(amount) + " from the server.", "#00FFAA");
});

def(["dbtest"], LV.OWNER, "", c => {
    let t = "💾 SAVE SYSTEM CHECK\n";
    t += "setPlayerDbValue: " + (typeof api.setPlayerDbValue === "function" ? "OK" : "MISSING") + " | ";
    t += "getPlayerDbValue: " + (typeof api.getPlayerDbValue === "function" ? "OK" : "MISSING") + "\n";
    t += "setLobbyDbValue: " + (typeof api.setLobbyDbValue === "function" ? "OK" : "MISSING") + " | ";
    t += "getLobbyDbValue: " + (typeof api.getLobbyDbValue === "function" ? "OK" : "MISSING") + "\n";
    try {
        let stamp = String(Date.now());
        api.setPlayerDbValue(c.id, "fs_test", stamp);
        t += "Player DB write+read: " + (api.getPlayerDbValue(c.id, "fs_test") === stamp ? "OK" : "FAILED") + "\n";
        api.setLobbyDbValue("fs_test", stamp);
        t += "Lobby DB write+read: " + (api.getLobbyDbValue("fs_test") === stamp ? "OK" : "FAILED") + "\n";
    } catch (e) {
        t += "ERROR: " + e + "\n";
    }
    let raw = null;
    try { raw = api.getPlayerDbValue(c.id, "fs"); } catch (e) {}
    t += "Your saved data: " + (typeof raw === "string" ? raw.length + " chars" : "none yet") + "\n";
    t += "Event: " + (christmasOn ? "ON" : "OFF") + " | homes: " + Object.keys(homes[c.dbId] || {}).length;
    msg(c.id, t, "#00FFFF");
});

def(["pos", "coords"], LV.OWNER, "", c => {
    let p = A("getPosition", c.id);
    if (!p) return msg(c.id, "❌ Could not get your position.", "#FF5555");
    msg(c.id, "📍 Your position: " + Math.floor(p[0]) + ", " + Math.floor(p[1]) + ", " + Math.floor(p[2]) +
        "\nData loaded: " + (hasLoaded ? "YES" : "NO"), "#00FFFF");
});

def(["frostweapon", "frostgive"], LV.OWNER, "<sword|mace|spear|axe|all>", c => {
    let want = String(c.args[0] || "").toLowerCase();
    let names = Object.keys(FROST_WEAPONS).filter(n => want === "all" || n.toLowerCase() === "frost " + want);
    if (!names.length) return msg(c.id, "Use: !frostweapon <sword|mace|spear|axe|all>", "#FFFF00");
    names.forEach(n => {
        A("giveItem", c.id, FROST_WEAPONS[n].id, 1, {
            customDisplayName: n,
            customDescription: FROST_WEAPONS[n].desc,
            customAttributes: {
                enchantments: Object.assign({}, FROST_ENCHANTS, FROST_WEAPONS[n].extra || {}),
                enchantmentTier: FROST_TIER
            }
        });
    });
    msg(c.id, "❄️ Received: " + names.join(", "), "#7FDBFF");
});

function findRoleName(raw) {
    let want = String(raw || "").trim().toLowerCase();
    return ROLE_ORDER.find(r => r.toLowerCase() === want) || null;
}

/* Owner khong gan duoc bang lenh (chi trong ROLE_NAMES). Chi Owner moi dung duoc lenh voi Co-Owner. */
function roleChangeAllowed(c, tid, role) {
    let senderIsOwner = getRoles(c.id).includes("Owner");
    let tRoles = getRoles(tid);
    if (role === "Owner") return false;
    if (!senderIsOwner && role === "Co-Owner") return false;
    if (!senderIsOwner && (tRoles.includes("Owner") || tRoles.includes("Co-Owner"))) return false;
    return true;
}

def(["addrole"], LV.OWNER, "<player> <role>", c => {
    let tid = findPlayer(c.args[0]);
    let role = findRoleName(c.args.slice(1).join(" "));
    if (!tid || !role) {
        return msg(c.id, "Use: !addrole <player> <role>\nRoles: " + ROLE_ORDER.join(", "), "#FFFF00");
    }
    if (!roleChangeAllowed(c, tid, role)) return msg(c.id, "❌ You cannot do that.", "#FF0000");
    if (getRoles(tid).includes(role)) return msg(c.id, "❌ " + api.getEntityName(tid) + " already has the role " + role + ".", "#FF5555");

    let tDb = api.getPlayerDbId(tid);
    let list = storedRoles(tDb);
    list.push(role);
    roleMap[tDb] = list;
    persist();
    updateNametag(tid);
    updateLeaderboard(tid);
    msg(c.id, "✅ " + api.getEntityName(tid) + " now has: " + getRoles(tid).join(", ") + ".", "#00FF00");
    if (tid !== c.id) msg(tid, "🎖️ You received the role " + role + " from " + c.name + ".", ROLES[role].color);
});

def(["delrole", "removerole"], LV.OWNER, "<player> <role>", c => {
    let tid = findPlayer(c.args[0]);
    let role = findRoleName(c.args.slice(1).join(" "));
    if (!tid || !role) {
        return msg(c.id, "Use: !delrole <player> <role>\nRoles: " + ROLE_ORDER.join(", "), "#FFFF00");
    }
    if (!roleChangeAllowed(c, tid, role)) return msg(c.id, "❌ You cannot do that.", "#FF0000");
    if (hardcodedRoles(api.getEntityName(tid)).includes(role)) {
        return msg(c.id, "❌ The role " + role + " of this player is fixed in ROLE_NAMES in the code.", "#FF5555");
    }
    let tDb = api.getPlayerDbId(tid);
    let list = storedRoles(tDb);
    if (!list.includes(role)) return msg(c.id, "❌ " + api.getEntityName(tid) + " does not have the role " + role + ".", "#FF5555");

    list = list.filter(r => r !== role);
    if (list.length) roleMap[tDb] = list; else delete roleMap[tDb];
    persist();
    updateNametag(tid);
    updateLeaderboard(tid);
    msg(c.id, "✅ Removed " + role + " from " + api.getEntityName(tid) + ".", "#00FF00");
    if (tid !== c.id) msg(tid, "🎖️ You lost the role " + role + ".", "#FFAA00");
});


/* ============================================================
   FROST WEAPONS
   Dieu kien de duoc tinh la Frost weapon (CA BA deu phai dung):
     1) Id cua item dang cam = id trong bang duoi (Diamond Sword, Moonstone Mace,
        Moonstone Spear, Moonstone Axe)
     2) customDisplayName = ten Frost tuong ung (Frost Sword/Mace/Spear/Axe)
     3) customDescription = desc rieng cua tung vu khi (nguoi choi KHONG the tu
        dat desc khi craft + doi ten, nen khong the lam gia vu khi Frost)
   ============================================================ */

const FROST_WEAPONS = {
    "Frost Sword": { id: "Diamond Sword", desc: "A mysterious sword with Blizzard power, you are the CHOSEN ONE!" },
    "Frost Mace":  { id: "Moonstone Mace",  desc: "A crushing mace forged in eternal winter, every blow freezes the soul!" },
    "Frost Spear": { id: "Moonstone Spear", desc: "A spear of living ice that never misses its prey, hunt through the Blizzard!",
                     extra: { "Quick Charge": 100 } },
    "Frost Axe":   { id: "Moonstone Axe",  desc: "An axe carved from the heart of a glacier, it splits armor and freezes the bold!",
                     extra: { "Momentum": 50, "Break Speed": 50, "Lumber Aura": 50 } }
};

/* enchantment chung cho ca 4 vu khi (sua o day). Rieng tung vu khi co the them `extra` (xem Frost Axe) */
const FROST_ENCHANTS = {
    "Damage": 50,
    "Critical Damage": 90,
    "Attack Speed": 60,
    "Horizontal Knockback": 70,
    "Vertical Knockback": 80
};
const FROST_TIER = "Tier 5";

function getFrostWeapon(attackerId) {
    let it = A("getHeldItem", attackerId);
    if (!it || !it.name || !it.attributes) return null;
    let n = it.attributes.customDisplayName;
    let d = it.attributes.customDescription;
    if (!n || !d) return null;
    let itemId = String(it.name).trim().toLowerCase();
    let nameClean = String(n).trim().toLowerCase();
    let descClean = String(d).trim();
    for (let k in FROST_WEAPONS) {
        let w = FROST_WEAPONS[k];
        if (k.toLowerCase() === nameClean && w.id.toLowerCase() === itemId && w.desc === descClean) return k;
    }
    return null;
}

function applyFrostHit(attackerId, victimId) {
    if (!attackerId || !victimId || attackerId === victimId) return;
    let weapon = getFrostWeapon(attackerId);
    if (!weapon) return;

    let now = Date.now();
    if (CONFIG.FROST_COOLDOWN_MS > 0 && frostCooldown[victimId] && now < frostCooldown[victimId]) return;
    frostCooldown[victimId] = now + CONFIG.FROST_COOLDOWN_MS;

    A("applyEffect", victimId, "Frozen", CONFIG.FROST_FROZEN_MS, { icon: "Frozen" });
    A("applyEffect", victimId, "Slowness", CONFIG.FROST_SLOW_MS, {
        icon: "Slowness",
        inbuiltLevel: CONFIG.FROST_SLOW_LEVEL
    });

    msg(victimId, "🥶 You were frozen by " + api.getEntityName(attackerId) + "'s " + weapon + "!", "#7FDBFF");
    msg(attackerId, "❄️ " + weapon + ": " + api.getEntityName(victimId) + " frozen!", "#7FDBFF");
}


/* ============================================================
   MOONSTONE SPEAR (lung + sat thuong theo van toc)  &  FROST MACE SLAM
   Chi con Moonstone Spear (da bo Wood/Stone/Iron/Gold/Diamond Spear).
   ============================================================ */

const SPEAR_ITEM = "Moonstone Spear";
const SPEAR_RANGE = 4;
const SPEAR_LUNGE_DISTANCE = 12;
const SPEAR_WALK_DAMAGE = 12;
const SPEAR_SPRINT_DAMAGE = 18;
const SPEAR_WALK_BPS = 5;
const SPEAR_SPRINT_BPS = 8;
const SPEAR_LUNGE_MS = 220;
const SPEAR_AIM_DOT_MIN = 0.92;
const SPEAR_VERTICAL_EXTRA = 1.8;
const SPEAR_HORIZONTAL_RADIUS = 0.9;
const SPEAR_PLANK_ITEM = "Maple Wood Planks";
const SPEAR_PLANKS_NEEDED = 3;
const SPEAR_MOONSTONE_NEEDED = 4;

const MACE_SLAM_DAMAGE = 20;       /* sat thuong them khi danh luc dang o tren khong */
const MACE_BOUNCE_VELOCITY = 20;

let spInside = {};                 /* "attacker_target" -> dang trong tam */
let spLunges = {};                 /* playerId -> { dir, speed, remainingMs } */
let spMotion = {};                 /* entityId -> { pos, timeMs, vel } */

function spDistSq(a, b) {
    let dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
    return dx * dx + dy * dy + dz * dz;
}
function spLen(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
}
function spNormalize(v) {
    let l = spLen(v);
    if (l < 0.00001) return [0, 0, 1];
    return [v[0] / l, v[1] / l, v[2] / l];
}
function spDot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function spUpdateMotion(id, nowMs) {
    let pos = A("getPosition", id);
    if (!pos) return;
    let prev = spMotion[id];
    if (!prev) {
        spMotion[id] = { pos: pos, timeMs: nowMs, vel: [0, 0, 0] };
        return;
    }
    let dtMs = nowMs - prev.timeMs;
    if (dtMs <= 0) {
        spMotion[id] = { pos: pos, timeMs: nowMs, vel: prev.vel };
        return;
    }
    let dt = dtMs / 1000;
    spMotion[id] = {
        pos: pos,
        timeMs: nowMs,
        vel: [(pos[0] - prev.pos[0]) / dt, (pos[1] - prev.pos[1]) / dt, (pos[2] - prev.pos[2]) / dt]
    };
}

function spVelocity(id) {
    return spMotion[id] ? spMotion[id].vel : [0, 0, 0];
}

function spScaledDamage(relSpeed) {
    let slope = (SPEAR_SPRINT_DAMAGE - SPEAR_WALK_DAMAGE) / (SPEAR_SPRINT_BPS - SPEAR_WALK_BPS);
    let raw = SPEAR_WALK_DAMAGE + (relSpeed - SPEAR_WALK_BPS) * slope;
    return Math.max(0, Math.ceil(raw * 1.5));
}

function spDamageTarget(attackerId, targetId, attackDir) {
    if (attackerId === targetId) return;
    let targetIsPlayer = api.getPlayerIds().includes(targetId);

    /* cung luat voi dame thuong: nguoi Creative/Peaceful khong bi danh, Peaceful khong duoc danh */
    if (targetIsPlayer && (isInvulnerable(targetId) || getMode(attackerId) === "Peaceful")) return;

    let va = spVelocity(attackerId), vt = spVelocity(targetId);
    let rel = spLen([va[0] - vt[0], va[1] - vt[1], va[2] - vt[2]]);

    A("attemptApplyDamage", {
        eId: attackerId,
        hitEId: targetId,
        attemptedDmgAmt: spScaledDamage(rel),
        withItem: SPEAR_ITEM,
        attackDir: attackDir,
        broadcastEntityHurt: true
    });

    /* Frost Spear: dong bang nan nhan (applyFrostHit tu kiem tra dung vu khi Frost) */
    if (targetIsPlayer) applyFrostHit(attackerId, targetId);
}

function spPointingAt(attackerId, attackerPos, targetId, range) {
    let facing = A("getPlayerFacingInfo", attackerId);
    if (!facing || !facing.dir) return { ok: false, attackDir: [0, 0, 1] };
    let forward = spNormalize(facing.dir);
    let t = A("getPosition", targetId);
    if (!t) return { ok: false, attackDir: forward };

    let samples = [
        [t[0], t[1] + 0.9, t[2]],
        [t[0], t[1] + 1.4, t[2]],
        [t[0], t[1] + 0.9 + SPEAR_VERTICAL_EXTRA * 0.25, t[2]],
        [t[0], t[1] + 0.9 - SPEAR_VERTICAL_EXTRA * 0.25, t[2]],
        [t[0] + SPEAR_HORIZONTAL_RADIUS * 0.5, t[1] + 0.9, t[2]],
        [t[0] - SPEAR_HORIZONTAL_RADIUS * 0.5, t[1] + 0.9, t[2]],
        [t[0], t[1] + 0.9, t[2] + SPEAR_HORIZONTAL_RADIUS * 0.5],
        [t[0], t[1] + 0.9, t[2] - SPEAR_HORIZONTAL_RADIUS * 0.5]
    ];
    for (let i = 0; i < samples.length; i++) {
        let p = samples[i];
        let to = [p[0] - attackerPos[0], p[1] - attackerPos[1], p[2] - attackerPos[2]];
        let d = spLen(to);
        if (d < 0.00001 || d > range) continue;
        if (spDot(forward, [to[0] / d, to[1] / d, to[2] / d]) >= SPEAR_AIM_DOT_MIN) {
            return { ok: true, attackDir: forward };
        }
    }
    return { ok: false, attackDir: forward };
}

function spProximityHit(attackerId, targetId, attackerPos) {
    let targetPos = A("getPosition", targetId);
    if (!targetPos) return;
    let key = attackerId + "_" + targetId;

    if (spDistSq(attackerPos, targetPos) > SPEAR_RANGE * SPEAR_RANGE) {
        spInside[key] = false;
        return;
    }
    let aim = spPointingAt(attackerId, attackerPos, targetId, SPEAR_RANGE);
    if (!aim.ok) return;
    if (!spInside[key]) {
        spInside[key] = true;
        spDamageTarget(attackerId, targetId, aim.attackDir);
    }
}

function spStartLunge(playerId) {
    let facing = A("getPlayerFacingInfo", playerId);
    if (!facing || !facing.dir) return;
    let f = spNormalize(facing.dir);
    let dir = spNormalize([f[0], 0, f[2]]);
    spLunges[playerId] = {
        dir: dir,
        speed: SPEAR_LUNGE_DISTANCE / (SPEAR_LUNGE_MS / 1000),
        remainingMs: SPEAR_LUNGE_MS
    };
}

function spUpdateLunges(dt) {
    for (let id in spLunges) {
        let lunge = spLunges[id];
        let pos = A("getPosition", id);
        if (!pos) { delete spLunges[id]; continue; }
        let step = lunge.speed * (dt / 1000);
        A("setPosition", id, pos[0] + lunge.dir[0] * step, pos[1], pos[2] + lunge.dir[2] * step);
        lunge.remainingMs -= dt;
        if (lunge.remainingMs <= 0) delete spLunges[id];
    }
}

function heldSpear(playerId) {
    let held = A("getHeldItem", playerId);
    return held && held.name === SPEAR_ITEM;
}

/* goi moi tick tu tick() */
function spearTick(dt, nowMs, playerIds) {
    try {
        playerIds.forEach(id => spUpdateMotion(id, nowMs));

        playerIds.forEach(attackerId => {
            if (!heldSpear(attackerId)) return;
            if (isJailed(api.getPlayerDbId(attackerId))) return;

            let pos = A("getPosition", attackerId);
            if (!pos) return;
            let near = A("getEntitiesInRect",
                [pos[0] - SPEAR_RANGE, pos[1] - SPEAR_RANGE, pos[2] - SPEAR_RANGE],
                [pos[0] + SPEAR_RANGE, pos[1] + SPEAR_RANGE, pos[2] + SPEAR_RANGE]) || [];
            let seen = {};

            near.forEach(targetId => {
                if (targetId === attackerId) return;
                spUpdateMotion(targetId, nowMs);
                seen[attackerId + "_" + targetId] = true;
                spProximityHit(attackerId, targetId, pos);
            });

            for (let key in spInside) {
                if (key.startsWith(attackerId + "_") && !seen[key]) spInside[key] = false;
            }
        });

        spUpdateLunges(dt);
    } catch (e) {
        api.log("spearTick error: " + e);
    }
}

onPlayerClick = (playerId, wasAltClick) => {
    if (wasAltClick) return;
    if (!heldSpear(playerId)) return;
    if (isJailed(api.getPlayerDbId(playerId))) return;

    spStartLunge(playerId);

    let pos = A("getPosition", playerId);
    if (!pos) return;
    let near = A("getEntitiesInRect",
        [pos[0] - SPEAR_RANGE, pos[1] - SPEAR_RANGE, pos[2] - SPEAR_RANGE],
        [pos[0] + SPEAR_RANGE, pos[1] + SPEAR_RANGE, pos[2] + SPEAR_RANGE]) || [];

    near.forEach(targetId => {
        if (targetId === playerId) return;
        let tp = A("getPosition", targetId);
        if (!tp || spDistSq(pos, tp) > SPEAR_RANGE * SPEAR_RANGE) return;
        let aim = spPointingAt(playerId, pos, targetId, SPEAR_RANGE);
        if (aim.ok) spDamageTarget(playerId, targetId, aim.attackDir);
    });
};

/* ---------- Craft Moonstone Spear ---------- */

function spearInfo(id) {
    msg(id, "Moonstone Spear:\n!craftspear  (or /craftspear)\nRecipe = " + SPEAR_PLANKS_NEEDED + " " + SPEAR_PLANK_ITEM +
        " + " + SPEAR_MOONSTONE_NEEDED + " Moonstone", "orange");
}

function spearCraft(id) {
    let planks = A("getInventoryItemAmount", id, SPEAR_PLANK_ITEM) || 0;
    let moon = A("getInventoryItemAmount", id, "Moonstone") || 0;
    if (planks < SPEAR_PLANKS_NEEDED || moon < SPEAR_MOONSTONE_NEEDED) {
        msg(id, "You need " + SPEAR_PLANKS_NEEDED + " " + SPEAR_PLANK_ITEM + " and " + SPEAR_MOONSTONE_NEEDED +
            " Moonstone to craft a Moonstone Spear.", "red");
        return;
    }
    let r = giveItemSafe(id, SPEAR_ITEM, 1);           /* nhan truoc: tui day thi khong mat nguyen lieu */
    if (!r.ok) return msg(id, "❌ Could not give the spear (inventory full?). Nothing was used.", "red");
    A("removeItemName", id, SPEAR_PLANK_ITEM, SPEAR_PLANKS_NEEDED);
    A("removeItemName", id, "Moonstone", SPEAR_MOONSTONE_NEEDED);
    msg(id, "Moonstone spear equipped!", "green");
}

def(["spear"], 0, "", c => spearInfo(c.id));
def(["craftspear"], 0, "", c => spearCraft(c.id));

/* lenh dang /spear va /craftspear (giu nhu script spear cu) */
playerCommand = (playerId, command) => {
    ensurePlayerLoaded(playerId);
    if (isJailed(api.getPlayerDbId(playerId))) {       /* bi jail: chan ca lenh dang / */
        msg(playerId, "🔒 You are in jail and cannot use commands.", "#FF5555");
        return true;
    }
    let raw = String(command).trim().toLowerCase();
    let cmd = (raw.startsWith("/") ? raw.slice(1) : raw).split(/\s+/)[0];
    if (cmd === "spear") { spearInfo(playerId); return true; }
    if (cmd === "craftspear") { spearCraft(playerId); return true; }
    return false;
};

/* ---------- Frost Mace slam ----------
   Danh bang Frost Mace luc dang o tren khong: -20 mau, Slowness II 5s, nhay vot len,
   hieu ung hat. Tra ve true neu da slam (khi do don danh thuong bi huy). */

function maceSlam(attackerId, victimId) {
    if (getFrostWeapon(attackerId) !== "Frost Mace") return false;

    let pos = A("getPosition", attackerId);
    if (!pos || pos[1] - Math.floor(pos[1]) <= 0.1) return false;      /* dang dung tren mat dat */

    A("applyHealthChange", victimId, -MACE_SLAM_DAMAGE, attackerId);
    A("applyEffect", victimId, "Slowness", 5000, { displayName: "Slammed", inbuiltLevel: 2 });
    A("setVelocity", attackerId, 0, MACE_BOUNCE_VELOCITY, 0);

    let v = A("getPosition", victimId);
    if (v) {
        A("playParticleEffect", {
            dir1: [-1, -1, -1],
            dir2: [1, 1, 1],
            pos1: [v[0] - 1, v[1], v[2] - 1],
            pos2: [v[0] + 1, v[1] + 1, v[2] + 1],
            texture: "glint",
            minLifeTime: 0.2,
            maxLifeTime: 0.6,
            minEmitPower: 4,
            maxEmitPower: 7,
            minSize: 0.2,
            maxSize: 0.5,
            manualEmitCount: 60,
            gravity: [0, -8, 0],
            colorGradients: [{ timeFraction: 0, minColor: [255, 255, 255, 1], maxColor: [200, 200, 200, 0.8] }],
            velocityGradients: [{ timeFraction: 1, factor: 0.5, factor2: 0.5 }],
            blendMode: 1
        });
    }
    return true;
}


/* ============================================================
   SHIELD  /  MAGIC PICKAXE  /  GOLDEN APPLES
   Moi item dac biet nhan dien bang: id item + customDisplayName + customDescription
   (khong the lam gia bang cach doi ten item thuong).
   ============================================================ */

/* ---------- SHIELD (Pine Door) ---------- */

const SHIELD_ID = "Pine Door";
const SHIELD_NAME = "Shield";
const SHIELD_DESC = "A sturdy wooden shield. Hold it and crouch to block attacks from the front!";
const ANY_PLANKS = ["Maple Wood Planks", "Pine Wood Planks", "Aspen Wood Planks", "Jungle Wood Planks", "Plum Wood Planks",
    "Cedar Wood Planks", "Pear Wood Planks", "Cherry Wood Planks", "Mango Wood Planks", "Spectral Wood Planks", "Palm Wood Planks"];
const SHIELD_RECIPE = [{
    requires: [
        { items: ANY_PLANKS, amt: 6 },
        { items: ["Iron Bar"], amt: 1 }
    ],
    produces: 1,
    station: "Workbench"
}];

let shieldHeld = {};       /* playerId -> dang cam khien */
let heldSnap = {};         /* playerId -> item dang cam o lan kiem tra gan nhat (dung cho an tao) */

function isShieldItem(it) {
    return !!(it && it.name === SHIELD_ID && it.attributes &&
        it.attributes.customDisplayName === SHIELD_NAME &&
        it.attributes.customDescription === SHIELD_DESC);
}

function giveShield(id) {
    A("giveItem", id, SHIELD_ID, 1, { customDisplayName: SHIELD_NAME, customDescription: SHIELD_DESC });
}

/* tan cong tu phia truoc? (dot product huong nhin voi vector toi ke dich) */
function isFrontalAttack(defenderId, enemyPos) {
    let facing = A("getPlayerFacingInfo", defenderId);
    let me = A("getPosition", defenderId);
    if (!facing || !facing.dir || !me) return false;
    let dx = enemyPos[0] - me[0];
    let dz = enemyPos[2] - me[2];
    return (dx * facing.dir[0] + dz * facing.dir[2]) > 0;
}

/* true neu khien do duoc don (cam khien + ngoi xuong + don tu phia truoc) */
function shieldBlocks(defenderId, attackerPos) {
    if (!attackerPos) return false;
    if (!isShieldItem(A("getHeldItem", defenderId))) return false;
    if (!A("isPlayerCrouching", defenderId)) return false;
    if (!isFrontalAttack(defenderId, attackerPos)) return false;
    A("playSound", defenderId, "wood", 1, 1.5, { playerIdOrPos: A("getPosition", defenderId) });
    A("sendFlyingMiddleMessage", defenderId, ["🛡️ BLOCKED!"], 10);
    return true;
}

/* khi cam khien: khong dat block duoc + hien khien o tay phai. Chi doi canChange luc doi trang thai
   de khong ghi de len jail / game mode. */
function shieldTick(id) {
    let holds = isShieldItem(A("getHeldItem", id));
    let was = !!shieldHeld[id];
    if (holds && !was) {
        shieldHeld[id] = true;
        A("setClientOption", id, "canChange", false);
        A("updateEntityNodeMeshAttachment", id, "ArmRightMesh", "BloxdBlock", { blockName: SHIELD_ID, size: 0.6 }, [0, -0.4, 0.3], [0, 0, 0]);
    } else if (!holds && was) {
        shieldHeld[id] = false;
        A("setClientOption", id, "canChange", !isJailed(api.getPlayerDbId(id)));
        A("updateEntityNodeMeshAttachment", id, "ArmRightMesh", null);
    }
}

/* craft Pine Door o Workbench -> doi thanh Shield (bo 1 Pine Door thuong, dua Shield that vao tui) */
onPlayerCraft = (playerId, itemName, craftingIdx) => {
    if (itemName !== SHIELD_ID) return;
    if ((A("getInventoryItemAmount", playerId, SHIELD_ID) || 0) > 0) A("removeItemName", playerId, SHIELD_ID, 1);
    giveShield(playerId);
};

def(["shield"], LV.OWNER, "", c => {
    giveShield(c.id);
    msg(c.id, "🛡️ You received a Shield.", "#FFFF00");
});

/* ---------- MAGIC PICKAXE (dao 3x3x3) ---------- */

const MAGIC_PICK_ID = "Moonstone Pickaxe";
const MAGIC_PICK_NAME = "Magic Pickaxe";
const MAGIC_PICK_DESC = "A pickaxe infused with arcane magic, it shatters everything around the block you mine!";
const MAGIC_PICK_SKIP = ["Air", "Bedrock", "Invisible Solid", "Water", "Lava"];

function isMagicPickaxe(it) {
    return !!(it && it.name === MAGIC_PICK_ID && it.attributes &&
        it.attributes.customDisplayName === MAGIC_PICK_NAME &&
        it.attributes.customDescription === MAGIC_PICK_DESC);
}

onPlayerChangeBlock = (playerId, x, y, z, fromBlock, toBlock) => {
    if (toBlock !== "Air") return;
    if (!isMagicPickaxe(A("getHeldItem", playerId))) return;

    for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
            for (let dz = -1; dz <= 1; dz++) {
                let tx = x + dx, ty = y + dy, tz = z + dz;
                let b = A("getBlock", tx, ty, tz);
                if (!b || MAGIC_PICK_SKIP.includes(b) || String(b).indexOf("Chest") !== -1) continue;

                A("setBlock", tx, ty, tz, "Air");
                A("createItemDrop", tx + 0.5, ty + 0.5, tz + 0.5, b, 1, false, {});
                A("playParticleEffect", {
                    texture: "square_particle",
                    pos1: [tx, ty, tz],
                    pos2: [tx + 1, ty + 1, tz + 1],
                    dir1: [-1, -1, -1],
                    dir2: [1, 1, 1],
                    minEmitPower: 1,
                    maxEmitPower: 2,
                    minLifeTime: 0.4,
                    maxLifeTime: 0.8,
                    minSize: 0.1,
                    maxSize: 0.3,
                    manualEmitCount: 8,
                    gravity: [0, -4, 0],
                    blendMode: 1,
                    hideDist: 40,
                    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                    colorGradients: [{ timeFraction: 0, minColor: [180, 0, 255, 0.1], maxColor: [220, 50, 255, 0.9] }]
                });
            }
        }
    }
};

def(["magicpickaxe"], LV.OWNER, "", c => {
    A("giveItem", c.id, MAGIC_PICK_ID, 1, { customDisplayName: MAGIC_PICK_NAME, customDescription: MAGIC_PICK_DESC });
    msg(c.id, "⛏️ You received a Magic Pickaxe.", "#CC66FF");
});

/* ---------- GOLDEN APPLES (an xong -> hieu ung) ----------
   Ca hai dung item goc "Apple"; chi Apple CO dung ten + desc moi co tac dung
   (Apple thuong an khong co gi). effects = [ten, thoi gian ms, cap]. */

const APPLES = {
    "Enchanted Golden Apple": {
        id: "Apple",
        desc: "A golden apple infused with ancient magic. Grants regeneration, protection, heat resistance and a shield.",
        effects: [["Health Regen", 20000, 2], ["Damage Reduction", 60000, 1], ["Heat Resistance", 60000, 1]],
        shield: 40
    },
    "Golden Apple": {
        id: "Apple",
        desc: "A shiny golden apple. Grants a little regeneration and protection.",
        effects: [["Health Regen", 10000, 1], ["Damage Reduction", 20000, 1]],
        shield: 0
    }
};

function appleKind(it) {
    if (!it || !it.name || !it.attributes) return null;
    for (let k in APPLES) {
        if (it.name === APPLES[k].id && it.attributes.customDisplayName === k &&
            it.attributes.customDescription === APPLES[k].desc) return k;
    }
    return null;
}

onPlayerFinishChargingItem = (id) => {
    /* an xong co the lam mat item vua cam -> neu getHeldItem rong thi dung lan cam gan nhat */
    let item = A("getHeldItem", id);
    if (!item || !item.name || item.name === "Air") item = heldSnap[id];
    let kind = appleKind(item);
    if (!kind) return;

    let a = APPLES[kind];
    a.effects.forEach(e => A("applyEffect", id, e[0], e[1], { inbuiltLevel: e[2] }));
    if (a.shield > 0) A("setShieldAmount", id, a.shield);
    msg(id, "🍎 You ate the " + kind + "!", "#FFD700");
};

def(["gapple", "goldenapple"], LV.OWNER, "[enchanted] [amount]", c => {
    let enchanted = String(c.args[0] || "").toLowerCase() === "enchanted";
    let amtArg = enchanted ? c.args[1] : c.args[0];
    let n = parseAmount(amtArg);
    if (isNaN(n) || n < 1) n = 1;
    if (n > 64) n = 64;
    let kind = enchanted ? "Enchanted Golden Apple" : "Golden Apple";
    A("giveItem", c.id, APPLES[kind].id, n, { customDisplayName: kind, customDescription: APPLES[kind].desc });
    msg(c.id, "🍎 You received " + n + "x " + kind + ".", "#FFD700");
});


/* ============================================================
   CHRISTMAS EVENT
   !christmas on|off  (Owner/Co-Owner)  bat / tat su kien (duoc luu, restart van giu)
   !gift                                 moi nguoi nhan 1 qua ngau nhien / ngay khi su kien dang bat
   ============================================================ */

/* weight = ti le tuong doi. give(id) tra ve mo ta qua, hoac null neu khong give duoc (vd tui day) */
const XMAS_GIFTS = [
    { weight: 30, give: id => giftMoney(id, getRandomInt(250, 750)) },
    { weight: 22, give: id => giftItem(id, "Golden Apple x2", () => giveGoldenApple(id, "Golden Apple", 2)) },
    { weight: 12, give: id => giftItem(id, "Iron Bar x8", () => giveItemSafe(id, "Iron Bar", 8).ok) },
    { weight: 10, give: id => giftItem(id, "Gold Bar x6", () => giveItemSafe(id, "Gold Bar", 6).ok) },
    { weight: 8,  give: id => giftItem(id, "Diamond x2", () => giveItemSafe(id, "Diamond", 2).ok) },
    { weight: 8,  give: id => giftItem(id, "a Shield", () => { giveShield(id); return true; }) },
    { weight: 5,  give: id => giftItem(id, "an Enchanted Golden Apple", () => giveGoldenApple(id, "Enchanted Golden Apple", 1)) },
    { weight: 5,  give: id => giftMoney(id, 10000, true) }
];

function giftMoney(id, n, jackpot) {
    let s = getPlayerStats(id);
    s.money += n;
    setPlayerStats(id, s);
    return (jackpot ? "🎰 JACKPOT! " : "") + "$" + fmt(n);
}

function giftItem(id, label, fn) {
    return fn() ? label : null;
}

function giveGoldenApple(id, kind, n) {
    let before = A("getInventoryItemAmount", id, APPLES[kind].id);
    A("giveItem", id, APPLES[kind].id, n, { customDisplayName: kind, customDescription: APPLES[kind].desc });
    let after = A("getInventoryItemAmount", id, APPLES[kind].id);
    return typeof before === "number" && typeof after === "number" ? after > before : true;
}

function rollXmasGift() {
    let total = XMAS_GIFTS.reduce((a, g) => a + g.weight, 0);
    let r = Math.random() * total;
    for (let i = 0; i < XMAS_GIFTS.length; i++) {
        r -= XMAS_GIFTS[i].weight;
        if (r < 0) return XMAS_GIFTS[i];
    }
    return XMAS_GIFTS[0];
}

def(["christmas", "xmas"], LV.OWNER, "<on | off>", c => {
    let a = String(c.args[0] || "").toLowerCase();
    if (a !== "on" && a !== "off") {
        return msg(c.id, "🎄 Christmas event is " + (christmasOn ? "ON" : "OFF") + ".  Use: !christmas on | off", "#55FF55");
    }
    let want = a === "on";
    if (want === christmasOn) return msg(c.id, "🎄 Christmas event is already " + (want ? "ON" : "OFF") + ".", "#FFAA00");

    christmasOn = want;
    persist();
    if (want) {
        api.broadcastMessage("🎄🎅 CHRISTMAS EVENT IS ON! Type !gift every day, and claim your 3 gift packs with !noelgift 1, 2 and 3! 🎁", { color: "#55FF55" });
        api.getPlayerIds().forEach(id => {
            if (!api.playerIsInGame(id)) return;
            A("setClientOption", id, "middleTextUpper", "🎄 Merry Christmas! Type !gift 🎁");
            middleTextExpires[id] = Date.now() + 6000;
        });
    } else {
        api.broadcastMessage("🎄 The Christmas event has ended. See you next year!", { color: "#FFAA00" });
    }
    refreshAllNametags();
});

def(["gift", "christmasgift"], 0, "", c => {
    if (!christmasOn) return msg(c.id, "🎄 The Christmas event is not active right now.", "#FFAA00");

    let now = Date.now();
    let last = xmasClaims[c.dbId];
    if (last && now - last < CONFIG.XMAS_COOLDOWN) {
        return msg(c.id, "🎁 You already opened your gift! Next one in " + formatDuration(CONFIG.XMAS_COOLDOWN - (now - last)) + ".", "#FFFF00");
    }

    let text = null;
    for (let tries = 0; tries < 5 && !text; tries++) text = rollXmasGift().give(c.id);
    if (!text) return msg(c.id, "❌ Your inventory is full! Make some room and try again.", "#FF5555");

    xmasClaims[c.dbId] = now;
    persistClaims(c.id);                                            /* luu ngay, khong the nhan lai khi vao lai */
    msg(c.id, "🎁 Merry Christmas! You opened your gift and got: " + text, "#55FF55");
    if (text.indexOf("JACKPOT") !== -1 || text.indexOf("Enchanted") !== -1) {
        api.broadcastMessage("🎄 " + c.name + " got " + text + " from the Christmas gift!", { color: "#FFD700" });
    }
});


/* ---------- !noelgift <1-3>: 3 goi qua Noel (moi nguoi nhan moi goi 1 LAN) ----------
   items = [ten item, so luong]. Neu tui day: phan chua nhan duoc duoc ghi nho va nhan not
   khi go lai !noelgift <so> (khong the nhan trung). */

const NOEL_PACKS = {
    "1": { items: [["Moonstone Axe", 1], ["Moonstone Pickaxe", 1], ["Knight Sword", 1], ["Ice", 64], ["Ice Bricks", 64], ["Cornbread", 16]] },
    "2": { items: [["Moonstone Dagger", 1], ["Moonstone Whip", 1], ["Moonstone Boomerang", 1]] },
    "3": { items: [["Spirit Saddle", 1], ["Frag Grenade", 5], ["Smoke Grenade", 5], ["Mine Grenade", 5],
        ["Moonstone Spear", 1], ["Moonstone Club", 1], ["Moonstone Mace", 1],
        ["Block of Diamond", 1], ["Block of Gold", 1], ["Block of Iron", 1], ["Block of Coal", 1], ["Block of Moonstone", 1]] }
};

def(["noelgift"], 0, "<1-3>", c => {
    if (!christmasOn) return msg(c.id, "🎄 The Christmas event is not active right now.", "#FFAA00");

    let n = String(c.args[0] || "");
    let pack = NOEL_PACKS[n];
    let mine = noelClaims[c.dbId] || {};

    /* khong ghi so / ghi sai: hien danh sach 3 goi + trang thai */
    if (!pack) {
        let t = "🎁 NOEL GIFT PACKS  (!noelgift <1-3>, each pack can be claimed once)\n";
        Object.keys(NOEL_PACKS).forEach(k => {
            let st = mine[k] === undefined ? "🎁 available" : (mine[k].length ? "⚠️ missing items" : "✅ claimed");
            t += "Pack " + k + " [" + st + "]: " + NOEL_PACKS[k].items.map(i => (i[1] > 1 ? i[1] + "x " : "") + i[0]).join(", ") + "\n";
        });
        return msg(c.id, t, "#55FF55");
    }

    let missing = mine[n];
    if (missing !== undefined && missing.length === 0) {
        return msg(c.id, "🎁 You already claimed Noel Pack " + n + ".", "#FFFF00");
    }

    /* lan dau: danh dau da nhan + luu ngay, roi moi phat do */
    if (missing === undefined) {
        missing = pack.items.map(i => [i[0], i[1]]);
        mine[n] = missing;
        noelClaims[c.dbId] = mine;
        persistClaims(c.id);
    }

    let received = [], left = [];
    missing.forEach(it => {
        let r = giveItemSafe(c.id, it[0], it[1]);
        let given = r.ok ? Math.min(r.given, it[1]) : 0;
        if (given > 0) received.push(given + "x " + it[0]);
        if (given < it[1]) left.push([it[0], it[1] - given]);
    });
    mine[n] = left;
    persistClaims(c.id);

    if (received.length) msg(c.id, "🎁 Noel Pack " + n + ": you received " + received.join(", ") + ".", "#55FF55");
    if (left.length) {
        msg(c.id, "⚠️ Could not give: " + left.map(i => i[1] + "x " + i[0]).join(", ") +
            " (inventory full?). Make space and type !noelgift " + n + " again.", "#FFAA00");
    } else {
        msg(c.id, "🎄 Noel Pack " + n + " complete! Merry Christmas!", "#55FF55");
    }
});


/* ============================================================
   !merrychristmas  &  !code <ten code>
   Moi phan thuong chi dung 1 LAN cho MOI nguoi choi (luu ngay, khong nhan lai khi vao lai).
   reward: money = tien, items = [[ten, so luong]]. Tui day: phan chua nhan duoc nho lai,
   go lai lenh de nhan not (tien khong bi cong lai).
   ============================================================ */

const CODE_COOLDOWN_MS = 3000;     /* chong do ma: toi thieu 3 giay giua 2 lan go !code */

const MERRY_REWARD = { money: 1000 };

/* Moi code: money = tien, items = [[ten, so luong, thuoc tinh (khong bat buoc)]], msg = loi nhan rieng {en, vi}.
   Ma phan biet HOA THUONG (phai go chu HOA). */
const CODES = {
    "FREEWAYTOLIVE": {
        money: 150,
        msg: { en: "💸 FREEWAYTOLIVE: Free way to live?! Here's $150, now go touch some grass 🌱",
               vi: "💸 FREEWAYTOLIVE: Free way to live thì phải có tiền chứ! 150$ nè, đi sờ cỏ đi 🌱" }
    },
    "FUNNYGUY": {
        items: [["Splash Knockback Potion II", 5]],
        msg: { en: "🧪 FUNNYGUY: Certified funny guy detected. Throw it at your friend, then say \"it's just a prank bro\" 🤡",
               vi: "🧪 FUNNYGUY: Phát hiện thánh hài! Ném bình vào bạn xong nhớ nói \"đùa thôi bro\" 🤡" }
    },
    "FAIRPLAY?": {
        items: [["Stone Sword", 1, { customAttributes: { enchantments: { "Damage": 3, "Attack Speed": 2 }, enchantmentTier: "Tier 5" } }]],
        msg: { en: "⚔️ FAIRPLAY?: Fair play? Never heard of her 💅 Enjoy your enchanted rock",
               vi: "⚔️ FAIRPLAY?: Fair play là gì? Ăn được không? 💅 Cầm cục đá có enchant này mà quẩy" }
    },
    "KAITOUISONLINE": {
        items: [["Iron Bow", 1], ["Arrow", 100]],
        msg: { en: "🛏️ No one want to get Banned?Ok, just play normal, don't use cheat or i'll kidnap you from under-bed:)) 👀",
               vi: "🛏️ Ko ai muốn ăn Ban à?Ok, chs bình thường thôi, hoặc tôi sẽ tròi lên từ dưới gầm giường nhà bạn:) 👀" }
    },
    "LUCKYBLOCK1": {
        items: [["Lucky Block", 5]],
        msg: { en: "🍀 LUCKYBLOCK1: Five lucky blocks. 50% jackpot, 50% you blow yourself up. Skill issue either way 💥",
               vi: "🍀 LUCKYBLOCK1: 5 Lucky Block. 50% trúng số, 50% tự nổ banh xác. Kiểu gì cũng là skill issue 💥" }
    },
    "LUCKYBLOCK2": {
        items: [["Rare Lucky Block", 1]],
        msg: { en: "✨ LUCKYBLOCK2: RARE Lucky Block! Chat, are we about to get rich or get deleted? 😳",
               vi: "✨ LUCKYBLOCK2: Lucky Block HIẾM! Anh em ơi, sắp giàu hay sắp bay màu đây? 😳" }
    },
    "NAH": {
        money: 1,
        items: [["Dirt", 1]],
        msg: { en: "🟫 NAH: Nah, I'd give you a dirt. And $1. Do NOT spend it all in one place 😭",
               vi: "🟫 NAH: Nah, tặng cục đất thôi. Thêm 1$ nữa. Đừng tiêu hết một chỗ nha 😭" }
    },
    "MYMOMISHOMELESS": {
        money: 200,
        msg: { en: "🏚️ MYMOMISHOMELESS: IShowSpeed knew your homeless mother 😭 Here's $200 for the house fund!",
               vi: "🏚️ MYMOMISHOMELESS: IShowSpeed biết mẹ bạn vô gia cư đấy 😭 200$ vào quỹ mua nhà nè!" }
    }
};

/* key = ten luu trong codeClaims. Moi nguoi chi nhan 1 lan; tui day -> phan item chua nhan duoc nho lai */
function redeemReward(c, key, reward, label) {
    let mine = codeClaims[c.dbId] = codeClaims[c.dbId] || {};
    let missing = mine[key];

    if (missing !== undefined && missing.length === 0) {
        msg(c.id, "🎁 You already used " + label + ".", "#FFFF00");
        return;
    }

    /* lan dau: danh dau + cong tien + luu NGAY, roi moi phat item */
    let first = false;
    if (missing === undefined) {
        first = true;
        missing = (reward.items || []).map(i => [i[0], i[1]]);
        mine[key] = missing;
        if (reward.money) {
            let st = getPlayerStats(c.id);
            st.money += reward.money;
            setPlayerStats(c.id, st);
        }
        persistClaims(c.id);
    }

    let received = [], left = [];
    missing.forEach(it => {
        let def = (reward.items || []).find(x => x[0] === it[0]);
        let r = giveItemSafe(c.id, it[0], it[1], null, def && def[2]);
        let given = r.ok ? Math.min(r.given, it[1]) : 0;
        if (given > 0) received.push(given + "x " + it[0]);
        if (given < it[1]) left.push([it[0], it[1] - given]);
    });
    mine[key] = left;
    persistClaims(c.id);

    /* loi nhan rieng cua code (theo ngon ngu !trans), chi hien lan nhan dau */
    if (first && reward.msg) {
        let m = typeof reward.msg === "string" ? reward.msg : (reward.msg[langOf(c.id)] || reward.msg.en);
        msg(c.id, m, "#FFD700");
    }
    if (first && reward.money) msg(c.id, "💰 +$" + fmt(reward.money), "#00FF00");
    if (received.length) msg(c.id, "🎁 " + label + ": you received " + received.join(", ") + ".", "#55FF55");
    if (left.length) {
        msg(c.id, "⚠️ Could not give: " + left.map(i => i[1] + "x " + i[0]).join(", ") +
            " (inventory full?). Make space and type the command again.", "#FFAA00");
    } else if (!received.length && !reward.money) {
        msg(c.id, "🎁 " + label + " done.", "#55FF55");
    }
}

def(["merrychristmas"], 0, "", c => {
    if (!christmasOn) return msg(c.id, "🎄 The Christmas event is not active right now.", "#FFAA00");
    redeemReward(c, "MERRYCHRISTMAS", MERRY_REWARD, "Merry Christmas");
});

def(["code", "redeem"], 0, "<code>", c => {
    let input = String(c.args[0] || "").trim();      /* phan biet hoa thuong: phai go DUNG chu HOA */
    if (!input) return msg(c.id, "Use: !code <code>", "#FFFF00");

    let now = Date.now();
    if (codeLastTry[c.id] && now - codeLastTry[c.id] < CODE_COOLDOWN_MS) {
        return msg(c.id, "⏳ Slow down, try again in a few seconds.", "#FFAA00");
    }
    codeLastTry[c.id] = now;

    if (!Object.prototype.hasOwnProperty.call(CODES, input)) {
        return msg(c.id, "❌ Invalid code. (Codes are case-sensitive: type them in CAPITAL letters.)", "#FF5555");
    }
    redeemReward(c, input, CODES[input], "Code " + input);
});


/* ============================================================
   CALLBACKS
   ============================================================ */

onPlayerJoin = (pId) => {
    let n = api.getEntityName(pId);

    if (!hasLoaded) loadRanks();
    ensurePlayerLoaded(pId);

    /* ---------- BAN CHECK ---------- */
    if (hasLoaded && n) {
        let key = n.toLowerCase();
        let expiry = bannedPlayers[key];
        if (expiry !== undefined) {
            if (expiry === -1) {
                api.kickPlayer(pId, "🚫 Banned from this world.\nDuration: Permanent");
                return;
            }
            if (Date.now() < expiry) {
                api.kickPlayer(pId, "🚫 Banned from this world.\nTime left: " + formatDuration(expiry - Date.now()));
                return;
            }
            delete bannedPlayers[key];
            persist();
        }
    }

    pendingInit[pId] = true;     /* xu ly khi player da vao game (xem tick) */
};

onPlayerLeave = (pId) => {
    /* luu not phan playtime con lai */
    let tracker = playerPlaytimeUpdateTracker[pId];
    if (tracker && statsCache[pId]) {
        statsCache[pId].playtime += Date.now() - tracker;
        setPlayerStats(pId, statsCache[pId]);
    }

    delete statsCache[pId];
    delete pendingInit[pId];
    delete playerPlaytimeUpdateTracker[pId];
    delete middleTextExpires[pId];
    delete gameModes[pId];
    delete lastChatTime[pId];
    delete frostCooldown[pId];
    delete deadMark[pId];
    delete codeLastTry[pId];
    delete shieldHeld[pId];
    delete heldSnap[pId];
    delete spLunges[pId];
    delete spMotion[pId];
    for (let k in spInside) {
        if (k.startsWith(pId + "_") || k.endsWith("_" + pId)) delete spInside[k];
    }
    delete pendingTrades[pId];
    for (let k in pendingTrades) {
        if (pendingTrades[k].from === pId) delete pendingTrades[k];
    }

    /* luu ngay (du lieu cua nguoi nay + du lieu chung) roi moi bo khoi bo nho */
    savePlayerData(pId);
    if (hasLoaded) saveRanks();
    delete loadedPlayers[pId];
    delete dbReadFailed[pId];
};

/* luu du phong khi lobby dong / luu dinh ky cua engine */
doPeriodicSave = () => {
    if (hasLoaded) saveRanks();
};

onClose = () => {
    if (hasLoaded) saveRanks();
};

onPlayerChat = (pId, text) => {
    ensurePlayerLoaded(pId);

    /* ---------- COMMANDS ---------- */
    if (processPlayerChatCommand(pId, text)) return false;

    let n = api.getEntityName(pId);
    let dbId = api.getPlayerDbId(pId);
    let level = getRoleLevel(pId);

    /* ---------- ANTI SPAM (staff khong bi gioi han) ---------- */
    let nowChat = Date.now();
    if (level < LV.MOD && lastChatTime[pId] && nowChat - lastChatTime[pId] < CONFIG.CHAT_COOLDOWN_MS) {
        api.sendMessage(pId, "⏳ Slow down!", { color: "#FFAA00" });
        return false;
    }
    lastChatTime[pId] = nowChat;

    /* ---------- PLAYER MUTE ---------- */
    if (isMuted(dbId)) {
        api.sendMessage(pId, "🔇 You are muted.", { color: "red" });
        return false;
    }

    /* ---------- OWNER RAINBOW ---------- */
    if (getRoles(pId).includes("Owner") && !isJailed(dbId)) {
        api.broadcastMessage(createRainbowMessage(n, text, getTitleParts(pId)));
        return false;
    }

    /* ---------- NORMAL CHAT ---------- */
    let out = getTitleParts(pId);
    out.push({ str: n + ": ", style: { color: ROLES[displayTopRole(pId)].color, fontWeight: "bold" } });
    out.push({ str: text, style: { color: "white" } });
    api.broadcastMessage(out);

    return false;
};

/* ---------- KILLS / DEATHS ---------- */

onPlayerKilledOtherPlayer = (attackerId, killedId) => {
    markDeath(killedId);
    if (!attackerId || attackerId === killedId) return;

    let ks = getPlayerStats(attackerId);
    let rankBefore = pvpRankIndex(ks.kills);
    ks.kills += 1;
    ks.money += CONFIG.KILL_REWARD;
    setPlayerStats(attackerId, ks);

    let rankAfter = pvpRankIndex(ks.kills);
    if (rankAfter > rankBefore) {
        msg(attackerId, "⬆️ RANK UP! You are now " + PVP_RANKS[rankAfter][0] + "!", "#FFD700");
        if (rankAfter >= PVP_RANK_BROADCAST_FROM) {
            api.broadcastMessage("🏆 " + api.getEntityName(attackerId) + " reached the PvP rank " + PVP_RANKS[rankAfter][0] + "!", { color: "#FFD700" });
        }
    }

    if (ks.kills <= 100) {
        let emoji = "💥";
        if (ks.kills >= 10) emoji = "🔥";
        if (ks.kills >= 50) emoji = "⚔️";
        if (ks.kills >= 100) emoji = "🏆";
        msg(attackerId, emoji + " You now have " + ks.kills + " kills!  (+$" + fmt(CONFIG.KILL_REWARD) + ")", "#FFD700");
    } else {
        msg(attackerId, "⚔️ Kill reward: +$" + fmt(CONFIG.KILL_REWARD), "#00FF00");
    }
};

onMobKilledPlayer = (mobId, playerId) => {
    markDeath(playerId);
};

/* nguoi choi bam respawn: neu chua tinh death thi tinh ngay, roi mo khoa cho lan chet sau */
onRespawnRequest = (playerId) => {
    markDeath(playerId);
    delete deadMark[playerId];
};

/* ---------- PORTALS ----------
   pos : teleport toi toa do co dinh
   rtp : teleport ngau nhien (dung CONFIG.PORTAL_RTP_RANGE / PORTAL_RTP_Y) */

const PORTALS = {
    "Light Blue Portal": { pos: [10000.52, 10000, 1000.49] },
    "Cyan Portal":       { rtp: true },
    "White Portal":      { pos: CONFIG.SPAWN_POS },     /* ve spawn (theo CONFIG.SPAWN_POS) */
    "Light Gray Portal": { pos: [10045.51, 1031, 46.45] }
};

onBlockStand = (id, x, y, z, block) => {
    if (!Object.prototype.hasOwnProperty.call(PORTALS, block)) return;
    if (isJailed(api.getPlayerDbId(id))) return;      /* nguoi dang bi jail khong duoc di portal */

    let p = PORTALS[block];
    if (p.rtp) {
        let R = CONFIG.PORTAL_RTP_RANGE;
        let rx = 2 * R * Math.random() - R;
        let rz = 2 * R * Math.random() - R;
        A("setPosition", id, rx, CONFIG.PORTAL_RTP_Y, rz);
        msg(id, "✅ You have been randomly teleported ", "lime");
    } else {
        A("setPosition", id, p.pos[0], p.pos[1], p.pos[2]);
    }
};

/* ---------- INVULNERABILITY (Creative / Peaceful) ---------- */

onPlayerDamagingOtherPlayer = (attackerId, victimId) => {
    if (isInvulnerable(victimId)) return "preventDamage";
    if (getMode(attackerId) === "Peaceful") return "preventDamage";

    /* khien do don -> khong dong bang, khong slam */
    if (shieldBlocks(victimId, A("getPosition", attackerId))) {
        A("sendFlyingMiddleMessage", attackerId, ["🛡️ BLOCKED!"], 10);
        return "preventDamage";
    }

    /* Frost Mace slam: thay don danh thuong bang -20 mau */
    let slammed = maceSlam(attackerId, victimId);
    applyFrostHit(attackerId, victimId);
    if (slammed) return "preventDamage";
};

onMobDamagingPlayer = (mobId, playerId) => {
    if (isInvulnerable(playerId)) return "preventDamage";
    if (shieldBlocks(playerId, A("getPosition", mobId))) return "preventDamage";
};

onAttemptKillPlayer = (playerId) => {
    if (isInvulnerable(playerId)) return "preventDeath";
    markDeath(playerId);
};


/* ============================================================
   PLAYER INIT (chay khi player da that su vao game)
   ============================================================ */

function initPlayer(id) {
    delete pendingInit[id];

    initializePlayerStats(id);
    updateNametag(id);
    initLeaderboard(id);
    if (christmasOn) msg(id, tr(id, "xmasOn"), "#55FF55");
    A("editItemCraftingRecipes", id, SHIELD_ID, SHIELD_RECIPE);
    msg(id, trf(id, "version", { version: CONFIG.GAME_VERSION }), "aqua");
    for (let pName in PORTALS) A("setWalkThroughType", id, pName);

    api.setClientOption(id, "middleTextUpper", tr(id, "welcomeTitle").replace("{server}", CONFIG.SERVER_NAME).replace("{name}", api.getEntityName(id)));
    middleTextExpires[id] = Date.now() + 6000;
    msg(id, tr(id, "welcomeMsg"), "#00FFFF");
    msg(id, tr(id, "langHint"), "#AAAAAA");

    let dbId = api.getPlayerDbId(id);

    /* dang bi jail (vao lai server van phai ngoi tu) */
    if (isJailed(dbId)) {
        if (jailExpiries[dbId] && Date.now() < jailExpiries[dbId]) {
            let left = jailExpiries[dbId] - Date.now();
            A("applyEffect", id, "Slowness", left, {});
            A("setClientOption", id, "canChange", false);
            A("setPosition", id, CONFIG.JAIL_POS[0], CONFIG.JAIL_POS[1], CONFIG.JAIL_POS[2]);
            msg(id, "🔒 You are still in jail (" + formatDuration(left) + " left).", "#FF5555");
        } else {
            unjailPlayer(id);
            persist();
        }
    }

    refreshAllNametags();
}


/* ============================================================
   SIDEBAR
   ============================================================ */

function sb(str, color, size, bold) {
    let style = { color: color };
    if (size) style.fontSize = size + "px";
    if (bold) style.fontWeight = "bold";
    return { str: str, style: style };
}

function updateSidebar(id) {
    let s = getPlayerStats(id);
    let seconds = Math.floor(s.playtime / 1000);
    let hours = Math.floor(seconds / 3600);
    let minutes = Math.floor((seconds % 3600) / 60);
    let mode = getMode(id);
    let topRole = displayTopRole(id);

    let side = [
        sb("❄️  " + CONFIG.SERVER_NAME + "  ❄️\n", "#00E5FF", 26, true),
        sb("━━━━━━━━━━━━━━\n", "#444444"),
        sb("🎖️ " + tr(id, "sRole") + ": " + displayRoles(id).map(roleLabel).join(", ") + "\n", ROLES[topRole].color, 14, true),
        sb("⚔️ " + tr(id, "sRank") + ": " + pvpRankName(s.kills) + "\n", "#FFD54F", 14, true),
        sb("💰 " + tr(id, "sBalance") + "\n", "#FFD700", 16, true),
        sb("   $" + fmt(s.money) + "\n", "#FFFF99", 20),
        sb("⚔️ " + tr(id, "sCombat") + "\n", "#FF6666", 16, true),
        sb("   🗡️ " + tr(id, "kills") + ": " + s.kills + "\n", "#FF9999", 14),
        sb("   ☠️ " + tr(id, "deaths") + ": " + s.deaths + "\n", "#FFCCCC", 14),
        sb("   📊 " + tr(id, "kdr") + ": " + kdrOf(s) + "\n", "#FFAAFF", 14),
        sb("⏱️ " + tr(id, "sPlaytime") + "\n", "#55AAFF", 16, true),
        sb("   " + hours + tr(id, "hour") + " " + minutes + tr(id, "minute") + "\n", "#AADDFF", 14)
    ];

    if (mode !== "Survival") {
        side.push(sb("🎮 " + tr(id, "sMode") + ": " + (I18N[langOf(id)].modes[mode] || mode) + "\n", "#99FF99", 14, true));
    }

    if (christmasOn) {
        side.push(sb("🎄 " + tr(id, "sChristmas") + ": !gift | !noelgift 1-3\n", "#55FF55", 14, true));
    }

    side.push(sb("━━━━━━━━━━━━━━\n", "#444444"));
    side.push(sb("💡 " + tr(id, "hint"), "#AAAAAA", 12));

    api.setClientOption(id, "RightInfoText", side);
}


/* ============================================================
   TICK
   ============================================================ */

tick = (dt) => {
    currentTick++;
    let now = Date.now();

    /* ---------- LOAD ---------- */
    if (!hasLoaded && currentTick % 40 === 0) loadRanks();

    let doSlow = currentTick % 10 === 0;     /* moi 0.5 giay */
    let ids = api.getPlayerIds();

    spearTick(dt || 50, now, ids);

    for (let i = 0; i < ids.length; i++) {
        let id = ids[i];
        if (!api.playerIsInGame(id)) continue;

        ensurePlayerLoaded(id);
        if (pendingInit[id]) initPlayer(id);

        shieldTick(id);

        let dbId = api.getPlayerDbId(id);

        /* ---------- MIDDLE TEXT EXPIRY ---------- */
        if (middleTextExpires[id] && now > middleTextExpires[id]) {
            api.setClientOption(id, "middleTextUpper", "");
            delete middleTextExpires[id];
        }

        /* ---------- JAIL EXPIRY + KHONG DUOC RA KHOI NHA GIAM ---------- */
        if (isJailed(dbId) && jailExpiries[dbId] && now > jailExpiries[dbId]) {
            unjailPlayer(id);
            persist();
        } else if (doSlow && isJailed(dbId)) {
            enforceJail(id);
        }

        /* ---------- PLAYTIME (cong moi phut) ---------- */
        if (!playerPlaytimeUpdateTracker[id]) {
            playerPlaytimeUpdateTracker[id] = now;
        } else if (now - playerPlaytimeUpdateTracker[id] >= 60000) {
            let s = getPlayerStats(id);
            s.playtime += now - playerPlaytimeUpdateTracker[id];
            setPlayerStats(id, s);
            playerPlaytimeUpdateTracker[id] = now;
        }

        if (deadMark[id] && now - deadMark[id] > 1500 && A("isAlive", id)) delete deadMark[id];

        if (doSlow) {
            heldSnap[id] = A("getHeldItem", id);
            /* giu day mau khi Creative / Peaceful */
            if (isInvulnerable(id)) {
                let h = A("getHealth", id);
                let mh = maxHealthOf(id);
                if (typeof h === "number" && h < mh) A("setHealth", id, mh);
            }
            updateSidebar(id);
        }
    }

    /* ---------- REFRESH NAMETAG (30s) ---------- */
    if (currentTick % 600 === 0) {
        refreshAllNametags();
        for (let k in spMotion) {                       /* don dep du lieu van toc cua entity da bien mat */
            if (now - spMotion[k].timeMs > 10000) delete spMotion[k];
        }
    }

    /* ---------- LUU LAI NEU CON DIRTY (vd chunk chua load luc persist) ---------- */
    if (currentTick % 200 === 0 && hasLoaded && dirty) saveRanks();

    /* ---------- CLEAN EXPIRED BANS / MUTES ---------- */
    if (currentTick % 400 === 0) {
        let changed = false;

        for (let name in bannedPlayers) {
            let e = bannedPlayers[name];
            if (e !== -1 && now >= e) { delete bannedPlayers[name]; changed = true; }
        }
        for (let db in mutedPlayers) {
            let m = mutedPlayers[db];
            if (m !== true && now >= m) { delete mutedPlayers[db]; changed = true; }
        }
        if (changed) persist();
    }
};


/* nap du lieu chung ngay khi code chay (neu chua doc duoc thi tick / onPlayerJoin se thu lai) */
loadRanks();
