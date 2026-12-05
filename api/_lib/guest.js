// Guest name handling shared by the link-preview functions. Mirrors the page script:
// ?to= is collapsed to single spaces, trimmed and cut to 60 characters, and always treated as plain text.
const DEFAULT_GUEST = 'Bapak/Ibu/Saudara/i';

const cleanGuest = raw => {
  const guest = String(raw || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 60);
  return guest || DEFAULT_GUEST;
};

const escapeAttr = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = { DEFAULT_GUEST, cleanGuest, escapeAttr };
