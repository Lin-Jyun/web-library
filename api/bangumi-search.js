// api/bangumi-search.js：Bangumi 作品搜尋（給 sync.js 的 GET /api/bangumi/search 用）。
// 為什麼要兩個端點：官方的兩支搜尋 API 都不穩，而且壞的時間不一樣——
//   2026-12-12 舊版 GET /search/subject/{q} 完全不回應、v0 正常；2026-12-23 換 v0 要等 4～25 秒以上、舊版 0.3 秒就回。
//   只靠其中一支，壞掉時每筆搜尋結果都要等 10 秒再回 500，還會佔滿瀏覽器同站的 6 條連線，連播放解析都排不到。
// 做法：先打舊版；1.5 秒還沒回、失敗或查無結果時再打 v0，誰先拿到結果就用誰。
const { safeFetchText } = require('./safe-fetch');

const HEADERS = {
    'User-Agent': 'WebLibrary-ACG-Client/2.0 (https://github.com/web-library)',
    'Accept': 'application/json',
    'Content-Type': 'application/json'
};
const TIMEOUT_MS = 10000;
const HEDGE_MS = 1500;       // 舊版這麼久沒回就同時打 v0
const EMPTY_WAIT_MS = 3000;  // 舊版說查無結果時，最多再等 v0 這麼久
const CACHE_TTL_MS = 30 * 60 * 1000;
const EMPTY_CACHE_TTL_MS = 5 * 60 * 1000; // 查無結果也記一下，不然同一個片名每次都要多等 v0 幾秒
const CACHE_MAX = 300;
const cache = new Map();     // `${type}|${關鍵字}` -> { list, expires }；帶 Token 的查詢不快取（結果可能因人而異）

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function headersWith(token) {
    return token ? { ...HEADERS, Authorization: `Bearer ${String(token).trim()}` } : HEADERS;
}

// 舊版 API 的圖片是 http://，在 https 的站上會變成混合內容
function httpsImages(item) {
    if (!item || !item.images) return item;
    const images = {};
    for (const [k, v] of Object.entries(item.images)) images[k] = typeof v === 'string' ? v.replace(/^http:/, 'https:') : v;
    return { ...item, images };
}

async function searchLegacy(q, type, token) {
    const res = await safeFetchText(
        // 關鍵字放在路徑裡，片名有斜線（Fate/stay night）會被當成路徑而回 404，換成空白
        `https://api.bgm.tv/search/subject/${encodeURIComponent(q.replace(/[\\/]+/g, ' '))}?responseGroup=small&max_results=10${type ? `&type=${type}` : ''}`,
        { method: 'GET', headers: headersWith(token), timeoutMs: TIMEOUT_MS }
    );
    if (res.status === 404) return []; // 舊版用 404 表示查無結果
    if (res.status < 200 || res.status >= 300) throw new Error(`Bangumi 回應 HTTP ${res.status}`);
    const list = JSON.parse(res.text).list;
    return Array.isArray(list) ? list.map(httpsImages) : [];
}

async function searchV0(q, type, token) {
    const res = await safeFetchText('https://api.bgm.tv/v0/search/subjects?limit=10', {
        method: 'POST',
        headers: headersWith(token),
        body: JSON.stringify({ keyword: q, filter: type ? { type: [type] } : {} }),
        timeoutMs: TIMEOUT_MS
    });
    if (res.status < 200 || res.status >= 300) throw new Error(`Bangumi 回應 HTTP ${res.status}`);
    const list = JSON.parse(res.text).data;
    return Array.isArray(list) ? list.map(httpsImages) : [];
}

const settle = (p) => p.then((list) => ({ list }), (err) => ({ err }));
const hasItems = (r) => !!(r && r.list && r.list.length);

async function searchBoth(q, type, token, { hedgeMs, emptyWaitMs }) {
    const legacy = settle(searchLegacy(q, type, token));
    const first = await Promise.race([legacy, sleep(hedgeMs)]);
    if (hasItems(first)) return first.list;

    const v0 = settle(searchV0(q, type, token));
    if (first && first.list) { // 舊版明確說沒有：給 v0 一點時間補救就好
        const r = await Promise.race([v0, sleep(emptyWaitMs)]);
        return hasItems(r) ? r.list : [];
    }
    const winner = await Promise.any([legacy, v0].map(async (p) => {
        const r = await p;
        if (!hasItems(r)) throw r.err || new Error('empty');
        return r.list;
    })).catch(() => null);
    if (winner) return winner;
    const [a, b] = await Promise.all([legacy, v0]);
    if (a.list || b.list) return [];
    throw a.err;
}

// searchSubjects(關鍵字, 類型, token)：回傳條目陣列（id／name／name_cn／type／images），查無結果回 []；兩個端點都失敗才丟錯。
async function searchSubjects(keyword, type, token, { hedgeMs = HEDGE_MS, emptyWaitMs = EMPTY_WAIT_MS } = {}) {
    const q = String(keyword || '').trim().slice(0, 200);
    const typeNum = Number.isInteger(Number(type)) && Number(type) > 0 ? Number(type) : 0;
    const key = `${typeNum}|${q}`;
    if (!token) {
        const hit = cache.get(key);
        if (hit && hit.expires > Date.now()) return hit.list;
    }
    const list = await searchBoth(q, typeNum, token, { hedgeMs, emptyWaitMs });
    if (!token) {
        if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
        cache.set(key, { list, expires: Date.now() + (list.length ? CACHE_TTL_MS : EMPTY_CACHE_TTL_MS) });
    }
    return list;
}

module.exports = { searchSubjects, clearCache: () => cache.clear() };
