export function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s*[.!?]+$/, '');
}

export function isAnswerCorrect(response: string, expected: string) {
  return normalizeAnswer(response) === normalizeAnswer(expected);
}
