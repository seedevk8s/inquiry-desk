// render.js — 문의 배열을 받아 화면을 만든다. 배열을 바꾸지 않는다.
import { STATUSES, TYPES, isOverdue, sortByDate, summaryText, countBy, countText } from './data.js';

const list = document.querySelector('#list');
const summary = document.querySelector('#summary');
const stats = document.querySelector('#stats');

function createItem(q) {
  const { id, title, body, type, status, createdAt } = q;
  const li = document.createElement('li');
  li.className = 'item';
  li.dataset.id = id;
  li.classList.toggle('is-overdue', isOverdue(q));

  const h3 = document.createElement('h3');
  h3.textContent = title;
  li.append(h3);

  if (body) {
    const p = document.createElement('p');
    p.textContent = body;
    li.append(p);
  }

  const meta = document.createElement('div');
  meta.className = 'meta';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = type;
  const select = document.createElement('select');
  select.className = 'status';
  select.setAttribute('aria-label', `${title} 의 상태`);
  for (const s of STATUSES) {
    const option = document.createElement('option');
    option.textContent = s;
    option.selected = s === status;
    select.append(option);
  }
  const date = document.createElement('span');
  date.textContent = createdAt;
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'del';
  del.textContent = '삭제';
  meta.append(badge, select, date, del);
  li.append(meta);
  return li;
}

export function render(items) {
  list.replaceChildren();
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = '표시할 문의가 없습니다.';
    list.append(li);
  }
  for (const q of sortByDate(items, 'newest')) {
    list.append(createItem(q));
  }
  summary.textContent = summaryText(items);
  stats.replaceChildren();
  const lines = [
    countText('상태별', countBy(items, 'status'), STATUSES),
    countText('유형별', countBy(items, 'type'), TYPES),
  ];
  for (const text of lines) {
    const li = document.createElement('li');
    li.textContent = text;
    stats.append(li);
  }
}