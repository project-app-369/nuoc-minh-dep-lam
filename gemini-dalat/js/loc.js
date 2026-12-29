// Basic Vietnamese profanity filter for public chat and names.
// Masks offensive words with *** while keeping everyday Vietnamese words safe (e.g. đi, buổi, đeo, các, lớn, đủ).
const ACCENTED = ['địt', 'đụ', 'đéo', 'đĩ', 'cặc', 'lồn', 'buồi'];
const PHRASES_ACCENTED = ['vãi lồn', 'đĩ mẹ', 'con đĩ'];
const SAFE_FOLDED = [
  'dit me', 'vai lon', 'vcl', 'vkl', 'dcm', 'dkm', 'dm', 'clmm', 'dmm', 'vl', 'cc',
  'me may', 'me kiep', 'thang cho', 'do cho', 'suc vat', 'fuck', 'shit', 'bitch', 'asshole'
];
const fold = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const makePat = (phrase) => {
  const body = phrase.split(/\s+/).map(p => p.split('').map(escRe).join('[._\\-\\s]*')).join('[\\s._-]+');
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'giu');
};
const ACCENT_WORDS = new Set(ACCENTED.map(w => w.toLowerCase()));
const ACCENT_PATS = PHRASES_ACCENTED.map(w => new RegExp(`(?<![\\p{L}\\p{N}])${w.split(/\s+/).map(escRe).join('[\\s._-]+')}(?![\\p{L}\\p{N}])`, 'giu'));
const FOLDED_PATS = SAFE_FOLDED.map(makePat);
const FOLDED_SINGLE = new Set(SAFE_FOLDED.filter(w => !w.includes(' ')));

export function isBad(text) {
  const raw = String(text ?? '');
  if (!raw.trim()) return false;
  const low = raw.normalize('NFC').toLowerCase();
  if (ACCENT_PATS.some(re => { re.lastIndex = 0; return re.test(low); })) return true;
  for (const tok of low.split(/\s+/)) {
    const clean = tok.replace(/[^\p{L}\p{N}]/gu, '');
    if (ACCENT_WORDS.has(clean)) return true;
  }
  const f = fold(low);
  return FOLDED_PATS.some(re => { re.lastIndex = 0; return re.test(f); });
}

export function filterText(input) {
  const raw = String(input ?? '');
  if (!raw) return raw;
  let out = raw.normalize('NFC');
  for (const re of ACCENT_PATS) { re.lastIndex = 0; out = out.replace(re, '***'); }
  out = out.split(/(\s+)/).map(tok => {
    if (!tok.trim()) return tok;
    const clean = tok.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (ACCENT_WORDS.has(clean)) return '***';
    const fclean = fold(tok).replace(/[^a-z0-9]/g, '');
    if (FOLDED_SINGLE.has(fclean)) return '***';
    return tok;
  }).join('');
  // Catch obfuscated / spaced forms like d.m, v.c.l, dit me, me may
  for (const re of FOLDED_PATS) {
    re.lastIndex = 0;
    const f = fold(out);
    if (out.length === f.length) {
      let m, res = '', last = 0;
      while ((m = re.exec(f))) {
        res += out.slice(last, m.index) + '***';
        last = m.index + m[0].length;
      }
      if (last > 0) out = res + out.slice(last);
    }
  }
  return out;
}
