/*
 * main.js — 파일을 연결하고 이벤트를 처리한다.
 *
 *   main.js ─┬─ data.js     문의 데이터와 함수(DOM 없음)
 *            ├─ storage.js  저장 · 읽기
 *            └─ render.js   배열 → 화면
 */
import { SEED, addInquiry, removeInquiry, updateStatus } from './data.js';
import { load, save, clear } from './storage.js';
import { render } from './render.js';

let inquiries = load() ?? SEED;

const form = document.querySelector('#form');
const list = document.querySelector('#list');
const errorBox = document.querySelector('#error');
const resetButton = document.querySelector('#reset');

function setItems(items) {
  inquiries = items;
  save(items);
  render(items);
}

list.addEventListener('click', (e) => {
  if (!e.target.matches('.del')) {
    return;
  }
  const id = Number(e.target.closest('.item').dataset.id);
    setItems(removeInquiry(inquiries, id));
});

list.addEventListener('change', (e) => {
  if (!e.target.matches('.status')) {
    return;
  }
  const id = Number(e.target.closest('.item').dataset.id);
    setItems(updateStatus(inquiries, id, e.target.value));
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = form.elements.title.value.trim();
  const type = form.elements.type.value;
  const body = form.elements.body.value.trim();
  if (title.length < 5 || type === '' || body === '') {
    errorBox.textContent = '제목(5자 이상) · 유형 · 내용을 모두 입력하세요.';
    return;
  }
  errorBox.textContent = '';
  form.reset();
  setItems(addInquiry(inquiries, { title, type, body }));
});

resetButton.addEventListener('click', () => {
  clear();
  inquiries = load() ?? SEED;
  render(inquiries);
});

render(inquiries);