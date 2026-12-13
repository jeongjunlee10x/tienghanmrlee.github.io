// Some legacy Vietnamese test names were saved after a Windows-1252 decode.
// Repair labels for display only. Never replace intact Unicode or update scores.
const special = '€\x81‚ƒ„…†‡ˆ‰Š‹Œ\x8dŽ\x8f\x90‘’“”•–—˜™š›œ\x9džŸ';
export function displayTitle(title) {
  if (typeof title !== 'string' || !/[ÃÄÆá][\x80-\xbf€-™]/u.test(title)) return title;
  // An intact level name can follow a broken test name. Split on ASCII
  // whitespace only (a nonbreaking space may represent a UTF-8 byte).
  return title.replace(/[^ \r\n\t]+/g, repairWord);
}
function repairWord(title) {
  const bytes = Array.from(title, c => {
    const n = c.codePointAt(0);
    if (n < 256) return n;
    const i = special.indexOf(c);
    return i < 0 ? -1 : 128 + i;
  });
  if (bytes.includes(-1)) return title;
  try {
    return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(bytes));
  } catch { return title; }
}
