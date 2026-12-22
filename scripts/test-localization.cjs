const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith('.')) {
    const base = path.resolve(path.dirname(parent.filename), request);
    for (const candidate of [`${base}.ts`, path.join(base, 'index.ts')]) {
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return originalResolve.call(this, request, parent, ...rest);
};
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(compiled.outputText, filename);
};

const { translationCatalog: catalog } = require('../src/lib/i18nCatalog.ts');
const { phrases, polished, kazakh, dutch } = catalog;
const required = ['Home', 'My Path', 'Practice', 'Settings', 'AI Tutor', 'Materials', 'Notes', 'Voice Practice'];
const failures = [];
for (const [key, entry] of Object.entries(polished)) {
  if (!Array.isArray(entry) || entry.length !== 4) failures.push(`Malformed four-language entry: ${key}`);
  for (const [index, language] of ['en', 'de', 'ru', 'kk'].entries()) {
    if (!entry[index]?.trim()) failures.push(`${language}: empty catalog entry: ${key}`);
  }
  if (/[А-Яа-яӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(entry[0] || '')) failures.push(`English contains Cyrillic: ${key}`);
  if (/[А-Яа-яӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(entry[1] || '')) failures.push(`German contains Cyrillic: ${key}`);
  if (/[ӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(entry[2] || '')) failures.push(`Russian contains Kazakh characters: ${key}`);
}
for (const [key, entry] of Object.entries(phrases)) {
  if (!Array.isArray(entry) || entry.length !== 2) failures.push(`Malformed German/Russian entry: ${key}`);
  if (/[А-Яа-яӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(entry[0] || '')) failures.push(`German contains Cyrillic: ${key}`);
  if (/[ӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(entry[1] || '')) failures.push(`Russian contains Kazakh characters: ${key}`);
}
for (const key of required) {
  if (!dutch[key.toLowerCase()]?.trim()) failures.push(`nl: missing ${key}`);
  const entry = polished[key.toLowerCase()] || phrases[key.toLowerCase()];
  if (!entry) failures.push(`Missing required interface key: ${key}`);
  for (const language of ['de', 'ru', 'kk']) {
    const index = { de: 1, ru: 2, kk: 3 }[language];
    const text = polished[key.toLowerCase()] ? entry?.[index] : language === 'kk' ? kazakh[key.toLowerCase()] : entry?.[index - 1];
    if (!text?.trim()) failures.push(`${language}: missing ${key}`);
    else if (language === 'de' && /[А-Яа-яӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(text)) failures.push(`German contains Cyrillic: ${key}`);
    else if (language === 'ru' && /[ӘәҚқҒғҢңӨөҮүҰұІіҺһ]/u.test(text)) failures.push(`Russian contains Kazakh characters: ${key}`);
  }
}
const expected = {
  'Your learning, your choice.': ['Your learning, your choice.', 'Dein Lernen, deine Entscheidung.', 'Твоя учёба — твой выбор.', 'Оқуың — өз таңдауың.'],
  Materials: ['Materials', 'Materialien', 'Материалы', 'Материалдар'],
  Notes: ['Notes', 'Notizen', 'Заметки', 'Жазбалар'],
  'Voice Practice': ['Voice Practice', 'Sprechübung', 'Разговорная практика', 'Сөйлеу жаттығуы'],
};
for (const [key, translations] of Object.entries(expected)) {
  assert.deepEqual(polished[key.toLowerCase()], translations, `${key} resolved to the wrong language`);
}
assert.deepEqual(failures, [], failures.join('\n'));
const { loadTranslations, translate } = require('../src/lib/i18n.ts');
loadTranslations().then(() => {
  for (const [key, translations] of Object.entries(expected)) {
    for (const [index, language] of ['en', 'de', 'ru', 'kk'].entries()) {
      assert.equal(translate(language, key), translations[index], `${language} resolved ${key} incorrectly`);
    }
  }
  assert.equal(translate('nl', 'Home'), 'Startpagina');
  assert.equal(translate('nl', 'My Path'), 'Mijn leerpad');
  assert.equal(translate('nl', 'Deliberately absent test key'), '⟦Vertaling ontbreekt⟧');
  assert.equal(translate('ru', 'Deliberately absent test key'), '⟦Нет перевода⟧');
  console.log(`Checked ${required.length} displayed interface labels and resolver output across English, Dutch, German, Russian, and Kazakh.`);
}).catch((error) => { console.error(error); process.exitCode = 1; });
