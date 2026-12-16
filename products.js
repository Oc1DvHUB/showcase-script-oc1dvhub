const { redis, isDev, send, wrap, body } = require('./_lib');

module.exports = wrap(async (req, res) => {
  if (req.method === 'GET') {
    const list = JSON.parse((await redis(['GET', 'products'])) || '[]');
    // Link RAW produk PAID hanya terlihat oleh developer.
    const out = isDev(req) ? list : list.map((p) => ({ ...p, raw: p.lic === 'PAID' ? '' : p.raw }));
    return send(res, 200, { ok: true, products: out });
  }

  if (req.method === 'PUT') {
    if (!isDev(req)) return send(res, 401, { ok: false, error: 'Akses developer diperlukan.' });
    const list = body(req).products;
    if (!Array.isArray(list) || list.length > 500 || list.some((p) => !p || typeof p !== 'object' || !p.id || !p.name)) {
      return send(res, 400, { ok: false, error: 'Data produk tidak valid.' });
    }
    const json = JSON.stringify(list);
    if (json.length > 900000) return send(res, 413, { ok: false, error: 'Data produk terlalu besar. Pakai link gambar, jangan upload gambar langsung.' });
    await redis(['SET', 'products', json]);
    return send(res, 200, { ok: true, count: list.length });
  }

  send(res, 405, { ok: false, error: 'Method not allowed' });
});
