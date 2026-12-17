// The hero and footer headlines lift one span per letter under the
// cursor. Arabic letters join their neighbours and come apart when each
// sits in its own span, so Arabic lines split into words instead, with
// each space a span of its own as before. A line without Arabic letters
// splits exactly as it always has.
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

export function splitHeadline(line: string): string[] {
  return ARABIC.test(line) ? line.split(/( )/).filter(Boolean) : line.split('');
}
