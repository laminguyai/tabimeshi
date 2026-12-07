import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const STARTER_FILES = [
  'src/App.css',
  'src/assets/hero.png',
  'src/assets/react.svg',
  'src/assets/vite.svg',
  'public/icons.svg',
];

test('the stylesheet is the Tailwind entry, not the Vite starter sheet', () => {
  const css = readFileSync('src/index.css', 'utf8');
  assert.equal(
    css,
    '@import "tailwindcss";\n',
    'src/index.css must contain one Tailwind import and none of the Vite starter rules (duplicate import, #root { width: 1126px; text-align: center })'
  );
});

test('Vite starter files that this app does not use stay deleted', () => {
  const present = STARTER_FILES.filter((file) => existsSync(file));
  assert.deepEqual(
    present,
    [],
    `Delete leftover create-vite files: ${present.join(', ') || '(none)'}`
  );
});

test('index.html is the Cantonese app, not the Vite starter document', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /lang="zh-Hant"/);
  assert.doesNotMatch(html, /lang="en"/);
  assert.match(html, /旅食アニ日語/);
});

test('README does not tell agents this repo is the create-vite template', () => {
  const readme = readFileSync('README.md', 'utf8');
  assert.match(readme, /TabiMeshi/);
  assert.doesNotMatch(readme, /This template provides a minimal setup/);
  assert.doesNotMatch(readme, /React Compiler is not enabled/);
});

test('vite.config.js does not keep the starter config comment', () => {
  const config = readFileSync('vite.config.js', 'utf8');
  assert.doesNotMatch(config, /https:\/\/vite\.dev\/config/);
});
