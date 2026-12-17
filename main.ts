import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR: string = '/output';
const OUTPUT_FILE: string = join(OUTPUT_DIR, 'entry.txt');
const FILE_MODE: number = 0o644;
const MIN_CHARS: number = 1;
const MAX_CHARS: number = 200;
const MAX_WORDS: number = 25;

const ENTRY_LINE: string =
  "I'm a cloud engineer, Grandma — I keep other people's computers in a building nobody can point to, and fix them by typing.";

function validateEntry(text: string): Uint8Array {
  if (/[\r\n\u2028\u2029]/.test(text)) {
    throw new Error('Entry must be a single line with no line breaks.');
  }
  if (/[\u0000-\u001F\u007F]/.test(text)) {
    throw new Error('Entry must not contain control characters.');
  }
  if (text.trim().length === 0) {
    throw new Error('Entry must not be empty or whitespace only.');
  }
  if (text !== text.trim()) {
    throw new Error('Entry must not have leading or trailing whitespace.');
  }
  const codePointCount: number = Array.from(text).length;
  if (
    codePointCount < MIN_CHARS ||
    codePointCount > MAX_CHARS ||
    text.length < MIN_CHARS ||
    text.length > MAX_CHARS
  ) {
    throw new Error(
      `Entry length (${codePointCount} chars) must be between ${MIN_CHARS} and ${MAX_CHARS} characters.`,
    );
  }
  const words: string[] = text
    .split(/\s+/)
    .filter((token: string): boolean => /[A-Za-z0-9]/.test(token));
  if (words.length === 0 || words.length > MAX_WORDS) {
    throw new Error(
      `Entry word count (${words.length}) must be between 1 and ${MAX_WORDS} words.`,
    );
  }
  const encoded: Uint8Array = new TextEncoder().encode(text);
  const decoded: string = new TextDecoder('utf-8', { fatal: true }).decode(encoded);
  if (decoded !== text) {
    throw new Error('Entry failed strict UTF-8 round-trip validation.');
  }
  return encoded;
}

function main(): void {
  const payload: Uint8Array = validateEntry(ENTRY_LINE);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_FILE, payload, { mode: FILE_MODE });
  chmodSync(OUTPUT_FILE, FILE_MODE);
}

main();
