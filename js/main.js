/*
 * main.js — 파일을 연결하고 이벤트를 처리한다.
 *
 *   main.js ─┬─ data.js     문의 데이터와 함수(DOM 없음)
 *            ├─ storage.js  저장 · 읽기
 *            └─ render.js   배열 → 화면
  *           └─ api.js      네트워크 요청(처음 데이터 · 내 서버)* 
 */
import { load, save, clear } from './storage.js';
import { render } from './render.js';
import { loadSeed, askAssist } from './api.js';
import { addInquiry, removeInquiry, updateStatus } from './data.js';

let inquiries = [];
let assist = {};

const form = document.querySelector('#form');
const list = document.querySelector('#list');
const errorBox = document.querySelector('#error');
const resetButton = document.querySelector('#reset');
const stateBox = document.querySelector('#state');

function setItems(items) {
  inquiries = items;
  save(items);
  render(items, assist);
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
  render(inquiries);
});

async function start() {
  const saved = load();
  if (saved !== null) {
    inquiries = saved;
    render(inquiries, assist);
    return;
  }
  stateBox.textContent = '처음 데이터를 받는 중…';
  stateBox.classList.remove('fail');
  try {
    inquiries = await loadSeed();
    stateBox.textContent = '';
  } catch (err) {
    stateBox.textContent = `처음 데이터를 받지 못했습니다 — ${err.message}`;
    stateBox.classList.add('fail');
  }
  render(inquiries, assist);
}

list.addEventListener('click', async (e) => {
  if (!e.target.matches('.ai')) {
    return;
  }
  const id = Number(e.target.closest('.item').dataset.id);
  const q = inquiries.find((x) => x.id === id);
  try {
    const answer = await askAssist(q);
    assist = { ...assist, [id]: answer };
  } catch (err) {
    assist = { ...assist, [id]: { error: `요청하지 못했습니다 — ${err.message}` } };
  }
  render(inquiries, assist);
});

resetButton.addEventListener('click', () => {
  assist = {};
  clear();
  start();
});

start();