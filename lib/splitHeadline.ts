// The hero and footer headlines lift one span per letter under the
// cursor. Arabic letters join their neighbours and come apart when each
// sits in its own span, so Arabic lines split into words instead, with
// each space a span of its own as before. A line without Arabic letters
// splits exactly as it always has.
const ARABIC =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function splitHeadline(line: string): string[] {
  return ARABIC.test(line) ? line.split(/( )/).filter(Boolean) : line.split('');
}
