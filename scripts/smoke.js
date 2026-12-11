// Проверка целостности собранного index.html: ключевые блоки и скрипты на месте.
'use strict';
const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf-8');

function fail(msg) { console.error('SMOKE FAIL: ' + msg); process.exit(1); }

if (!html.includes('<!DOCTYPE html>')) fail('нет DOCTYPE');
if (!html.includes('</html>')) fail('нет закрывающего </html>');
for (const id of ['fretboard', 'padGrid', 'seqGrid', 'recBtn', 'masterVol', 'tabs',
                  'seqPlay', 'bpmIn', 'pianoKeys', 'pianoPanel', 'patternRow',
                  'hitBtn', 'loopBtn', 'distBtn', 'viz']) {
  if (!html.includes('id="' + id + '"')) fail('нет элемента #' + id);
}
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (scripts.length !== 2) fail('ожидалось 2 обычных script-блока, найдено ' + scripts.length);
if ((scripts[1].match(/const App/g) || []).length) fail('ui.js объявляет const App — конфликт с app.js');
if (!scripts[1].includes("querySelectorAll('#tabs button')")) fail('ui.js не привязывает клики по вкладкам');
for (const mark of ['renderKS', 'Карплуса', 'playDrum', 'playPiano', 'pianoUp',
                    'patternPlay', 'encodeWAV', 'seqStart', 'buildFretboard',
                    'buildPiano', 'createConvolver', 'createAnalyser']) {
  if (!html.includes(mark)) fail('нет маркера ' + mark);
}
// гитарный строй, басовый и барабанные голоса
for (const s of ['329.63', '82.41', '41.2']) if (!html.includes(s)) fail('нет частоты струны ' + s);
for (const d of ['kick', 'snare', 'clap', 'hhc', 'hho', 'tolo', 'tohi', 'crash']) {
  if (!html.includes("'" + d + "'")) fail('нет голоса барабанов ' + d);
}
// бои и пресеты
for (const p of ['Восьмёрка', 'Шестёрка', 'Рок', 'Баллада']) {
  if (!html.includes(p)) fail('нет боя «' + p + '»');
}
// аккордов должно быть 12
const chordCount = (html.match(/frets: \[/g) || []).length;
if (chordCount !== 12) fail('аккордов: ' + chordCount + ', ожидалось 12');
// вкладок инструментов — 5
const tabs = (html.match(/data-instr=/g) || []).length;
if (tabs !== 5) fail('вкладок: ' + tabs + ', ожидалось 5');

console.log('smoke: аккордов ' + chordCount + ', голосов 8, боёв 4, вкладок ' + tabs);
console.log('SMOKE OK');
