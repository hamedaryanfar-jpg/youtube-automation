/**
 * Storage Utility
 * 
 * کارهایی که با Cloudflare KV انجام میشه
 */

/**
 * ذخیره داده در KV
 */
export async function saveToKV(env, key, value, ttl = null) {
    const options = ttl ? { expirationTtl: ttl } : {};

    await env.STORAGE.put(
        key,
        typeof value === 'string' ? value : JSON.stringify(value),
        options
    );
}

/**
 * دریافت داده از KV
 */
export async function getFromKV(env, key, parseJSON = true) {
    const value = await env.STORAGE.get(key);

    if (!value) {
        return null;
    }

    return parseJSON ? JSON.parse(value) : value;
}

/**
 * حذف از KV
 */
export async function deleteFromKV(env, key) {
    await env.STORAGE.delete(key);
}

/**
 * لیست کردن کلیدها
 */
export async function listKVKeys(env, prefix = '', limit = 100) {
    const list = await env.STORAGE.list({ prefix, limit });
    return list.keys;
}

/**
 * ذخیره OAuth Token
 */
export async function saveOAuthToken(env, token) {
    await saveToKV(env, 'oauth:youtube:refresh_token', token);
}

/**
 * دریافت OAuth Token
 */
export async function getOAuthToken(env) {
    return await getFromKV(env, 'oauth:youtube:refresh_token', false);
}

/**
 * ذخیره آمار
 */
export async function saveStats(env, stats) {
    const key = `stats:${new Date().toISOString().split('T')[0]}`;
    await saveToKV(env, key, stats, 90 * 24 * 60 * 60); // 90 روز
}

/**
 * دریافت آمار
 */
export async function getStats(env, date = null) {
    const dateStr = date || new Date().toISOString().split('T')[0];
    const key = `stats:${dateStr}`;
    return await getFromKV(env, key);
}

/**
 * پاکسازی داده‌های قدیمی
 */
export async function cleanupOldData(env, daysToKeep = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const allKeys = await listKVKeys(env, 'history:');
    let deletedCount = 0;

    for (const key of allKeys) {
        const value = await getFromKV(env, key.name);
        if (value && value.timestamp) {
            const entryDate = new Date(value.timestamp);
            if (entryDate < cutoffDate) {
                await deleteFromKV(env, key.name);
                deletedCount++;
            }
        }
    }

    console.log(`🧹 Cleaned up ${deletedCount} old entries`);
    return deletedCount;
}
