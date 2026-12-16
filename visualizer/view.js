// Схема прямого фасада. Источник: https://фабрикаблоков.рф/calculator/ · 2026-12-16
'use strict';
const form = document.querySelector('form');
const result = document.querySelector('#result');
function showFacade(side, openings, postWidth, height, length) {
  const slots = side.widths.map(width => ({width, door: false}));
  slots.splice(side.leftCount, 0, ...openings.map(width => ({width, door: true})));
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${length} ${height}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Схема фасада длиной ${length} м, ${side.posts} столбов, ${openings.length} проёмов`);
  let x = 0;
  function draw(width, h, color) {
    const r = document.createElementNS(ns, 'rect');
    for (const [k,v] of Object.entries({x,y:height-h,width,height:h,fill:color})) r.setAttribute(k,v);
    svg.append(r); x += width;
  }
  draw(postWidth,height,'#41494d');
  for (const slot of slots) {
    draw(slot.width,height * 0.8,slot.door ? '#b97932' : '#9eb6bd');
    draw(postWidth,height,'#41494d');
  }
  result.append(svg);
}
form.addEventListener('input', () => result.replaceChildren());
form.addEventListener('submit', event => {
  event.preventDefault();
  const input = new FormData(form);
  const number = name => Number(input.get(name));
  const openings = ['gate','wicket'].filter(name => input.get(name) !== '').map(number);
  const size = input.get('size');
  const m = estimate(number('length'),number('height'),size,number('span'),openings,number('rows'));
  result.replaceChildren();
  function paragraph(text) {const p = document.createElement('p'); p.textContent = text; result.append(p);}
  if (m.error) {paragraph(m.error); return;}
  paragraph(`Столбов: ${m.side.posts}. Просветы между столбами без ворот и калитки, м: ${m.side.widths.join(' · ') || 'нет'}.`);
  showFacade(m.side,openings,sizes[size].block_length,number('height'),number('length'));
  paragraph('Тёмный — столб, голубой — пролёт, охра — проём. Длина элементов дана в масштабе; заполнение условное.');
  ['Столбовые блоки','Крышки столбов','Стеновые блоки','Крышки пролётов'].forEach((label,i) => paragraph(`${label}: ${m.units[i]} шт. × ${m.rates[i]} ₽ = ${m.units[i]*m.rates[i]} ₽`));
  paragraph(`Итого за блоки и крышки: ${m.total.toLocaleString('ru-RU')} ₽.`);
  paragraph(`ЦПС для заполнения блоков: ориентировочно ${m.mixKg.toLocaleString('ru-RU',{maximumFractionDigits:1})} кг по количеству целых изделий, без запаса. Стоимость смеси не включена.`);
  const metres = value => value.toLocaleString('ru-RU', {maximumFractionDigits: 2});
  paragraph(`Арматура столбов Ø12 мм: ${m.postRods} шт. по ${metres(m.postRodMetres)} м = ${metres(m.postSteelMetres)} м.`);
  if (m.wallRods) paragraph(`Арматура кладки пролётов: ${m.wallRods} шт. по ${metres(m.wallRodMetres)} м = ${metres(m.wallSteelMetres)} м.`);
  paragraph(`Всего вертикальной арматуры с учётом заглубления: ${metres(m.postSteelMetres + m.wallSteelMetres)} м.`);
  paragraph(`Основание: ${input.get('foundation')}. Расход на фундамент в расчёт не входит.`);
});
// Полная версия и калькулятор: https://фабрикаблоков.рф/calculator/
