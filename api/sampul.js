// GET /api/sampul?to=<guest name>
// The link-preview cover with "Kepada Yth." and the guest's name, as a JPEG.
const fs = require('fs');
const path = require('path');
const { cleanGuest } = require('./_lib/guest');
const { renderSampul } = require('./_lib/sampul');

module.exports = async (req, res) => {
  const guest = cleanGuest(new URL(req.url, 'http://localhost').searchParams.get('to'));
  let body, cache;
  try {
    body = await renderSampul(guest);
    // Same name, same picture: let the CDN keep it. A design change bumps the v= parameter in the page meta instead.
    cache = 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400';
  } catch (err) {
    console.error('sampul render failed', err);
    body = fs.readFileSync(path.join(__dirname, '..', 'foto', 'sampul.jpg'));
    cache = 'public, max-age=300';
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Content-Length', body.length);
  res.setHeader('Cache-Control', cache);
  res.end(body);
};
