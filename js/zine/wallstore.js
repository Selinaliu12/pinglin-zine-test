// 分享牆的資料（測試版）：只存在這支手機的瀏覽器裡，沒有上傳，別人看不到
export const shared = false;
let dbp;
const db = () => dbp ??= new Promise((ok, no) => { const r = indexedDB.open('pinglin-wall', 1); r.onupgradeneeded = () => r.result.createObjectStore('cards', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; });
const run = async (mode, f) => { const t = (await db()).transaction('cards', mode), r = f(t.objectStore('cards')); return new Promise((ok, no) => { t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
const urls = new Map();
export async function list(scope = 'wall') {
  const all = await run('readonly', s => s.getAll());
  return all.filter(c => scope === 'mine' || c.pub !== false).sort((a, b) => b.created - a.created).map(({ buf, ...c }) => { if (!urls.has(c.id)) urls.set(c.id, URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' }))); return { ...c, img: urls.get(c.id), mine: true }; });
}
// 存成 ArrayBuffer，不直接存 Blob：有些 iPhone 的瀏覽器存 Blob 會失敗
export async function add(blob, c) { const now = Date.now(), buf = await blob.arrayBuffer(); await run('readwrite', s => s.put({ ...c, buf, id: String(now), created: now })); return {}; }
export const share = async (id, pub) => { const c = await run('readonly', s => s.get(id)); if (c) await run('readwrite', s => s.put({ ...c, pub })); };
export const del = id => run('readwrite', s => s.delete(id));
export const report = null;
