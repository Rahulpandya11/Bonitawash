const crypto = require('crypto');

const MAX_BODY_BYTES = 16 * 1024;

const sendJson = (res, status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify(body));
};

const readRawBody = (req, limit = MAX_BODY_BYTES) => new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
        size += chunk.length;
        if (size <= limit) chunks.push(chunk);
    });
    req.on('end', () => {
        if (size > limit) {
            const err = new Error('Payload too large');
            err.status = 413;
            reject(err);
            return;
        }
        resolve(Buffer.concat(chunks));
    });
    req.on('error', reject);
});

const clientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    return req.headers['x-real-ip'] || (forwarded ? String(forwarded).split(',')[0].trim() : '') || req.socket?.remoteAddress || 'unknown';
};

// Best-effort per-instance limiter; serverless instances are short-lived, so this
// slows bursts from one IP rather than acting as a global quota.
const createRateLimiter = ({ limit, windowMs }) => {
    const hits = new Map();
    return (key) => {
        const now = Date.now();
        const entry = hits.get(key);
        if (!entry || entry.resetAt <= now) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            if (hits.size > 5000) {
                for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
            }
            return true;
        }
        entry.count += 1;
        return entry.count <= limit;
    };
};

const siteOrigin = (req) => {
    if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin;
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const proto = String(req.headers['x-forwarded-proto'] || (req.socket?.encrypted ? 'https' : 'http')).split(',')[0].trim();
    return `${proto}://${host}`;
};

const requestRef = (req) => String(req.headers['x-vercel-id'] || req.headers['x-request-id'] || crypto.randomUUID()).slice(0, 128);

module.exports = { requestRef, sendJson, readRawBody, clientIp, createRateLimiter, siteOrigin };
