// GET /?to=<guest name> for link-preview crawlers only (WhatsApp, Facebook, Telegram, ...; see vercel.json).
// Serves the normal invitation page, with the preview tags addressed to the guest: the description starts
// with "Kepada Yth. <name>" and og:image points to a cover carrying that name (api/sampul.js).
// Guests' own browsers never reach this function; they get the static index.html.
const fs = require('fs');
const path = require('path');
const { cleanGuest, escapeAttr } = require('./_lib/guest');

const ORIGIN = 'https://undangan-pernikahan-sable.vercel.app';
const SAMPUL_VERSION = '1';
let page;

const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`missing meta ${key}`);
  return html.replace(re, (_, a, b) => a + escapeAttr(value) + b);
};
const getMeta = (html, attr, key) => {
  const m = new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`).exec(html);
  return m ? m[1].replace(/&amp;/g, '&') : '';
};

module.exports = (req, res) => {
  page = page || fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const guest = cleanGuest(new URL(req.url, 'http://localhost').searchParams.get('to'));
  const q = encodeURIComponent(guest);
  let html = page;
  try {
    html = setMeta(html, 'property', 'og:description', `Kepada Yth. ${guest}. ${getMeta(page, 'property', 'og:description')}`);
    html = setMeta(html, 'name', 'description', `Kepada Yth. ${guest}. ${getMeta(page, 'name', 'description')}`);
    html = setMeta(html, 'property', 'og:url', `${ORIGIN}/?to=${q}`);
    html = setMeta(html, 'property', 'og:image', `${ORIGIN}/api/sampul?to=${q}&v=${SAMPUL_VERSION}`);
    html = setMeta(html, 'property', 'og:image:alt', `Sampul undangan Fakhriy dan Nisa untuk ${guest}`);
  } catch (err) {
    // If the page's tags ever change shape, fall back to the unpersonalised page rather than failing the preview.
    console.error('preview meta failed', err);
    html = page;
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(html);
};
