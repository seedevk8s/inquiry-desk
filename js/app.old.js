const SEED = [
  { id: 1, title: '결제가 두 번 됐어요', type: '결제', status: '완료', createdAt: '2026-03-03' },
  { id: 2, title: '배송지를 바꾸고 싶어요', type: '배송', status: '처리중', createdAt: '2026-03-03' },
  { id: 3, title: '비밀번호를 잊었어요', type: '계정', status: '접수', createdAt: '2026-03-04' },
  { id: 4, title: '결제 화면에서 오류가 나요', type: '오류', status: '접수', createdAt: '2026-03-05' },
  { id: 5, title: '쿠폰이 적용되지 않았어요', type: '결제', status: '처리중', createdAt: '2026-03-05' },
  { id: 6, title: '회원 탈퇴는 어디서 하나요', type: '계정', status: '완료', createdAt: '2026-03-06' },
  { id: 7, title: '주문 내역이 보이지 않아요', type: '오류', status: '접수', createdAt: '2026-03-09' },
  { id: 8, title: '환불은 언제 되나요', type: '결제', status: '접수', createdAt: '2026-03-10' },
];

const TODAY = '2026-03-10';
const LIMIT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
const STATUSES = ['접수', '처리중', '완료'];
const TYPES = ['결제', '배송', '계정', '오류', '기타'];
const KEY = 'inquiry-desk.inquiries';

function daysSince(dateText, today) {
  return (new Date(today) - new Date(dateText)) / DAY_MS;
}

function isOpen(q) {
  return q.status !== '완료';
}

function isOverdue(q, { today = TODAY, limit = LIMIT_DAYS } = {}) {
  if (!isOpen(q)) {
    return false;
  }
  return daysSince(q.createdAt, today) > limit;
}

function filterByStatus(list, status) {
  if (status === '전체') {
    return list;
  }
  return list.filter((q) => q.status === status);
}

function sortByDate(list, order = 'newest') {
  if (order === 'oldest') {
    return list.toSorted((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id);
  }
  return list.toSorted((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);
}

function countWhere(list, test) {
  return list.filter((q) => test(q)).length;
}

function averageDays(list, today = TODAY) {
  if (list.length === 0) {
    return 0;
  }
  const total = list.reduce((sum, q) => sum + daysSince(q.createdAt, today), 0);
  return total / list.length;
}

function summaryText(list) {
  return `전체 ${list.length}건 · 미처리 ${countWhere(list, isOpen)}건 · 기한 초과 ${countWhere(list, isOverdue)}건`;
}

function nextId(list) {
  return list.reduce((max, q) => Math.max(max, q.id), 0) + 1;
}

function countBy(list, key) {
  const counts = {};
  for (const q of list) {
    counts[q[key]] = (counts[q[key]] ?? 0) + 1;
  }
  return counts;
}

function countText(label, counts, keys = Object.keys(counts)) {
  return `${label} ${keys.map((k) => `${k} ${counts[k] ?? 0}`).join(' · ')}`;
}

function load() {
  const text = localStorage.getItem(KEY);
  if (text === null) {
    return SEED;
  }
  try {
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : SEED;
  } catch {
    return SEED;
  }
}

function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

let inquiries = load();

const form = document.querySelector('#form');
const list = document.querySelector('#list');
const errorBox = document.querySelector('#error');
const summary = document.querySelector('#summary');
const stats = document.querySelector('#stats');
const resetButton = document.querySelector('#reset');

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

function render() {
  list.replaceChildren();
  if (inquiries.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = '표시할 문의가 없습니다.';
    list.append(li);
  }
  for (const q of sortByDate(inquiries, 'newest')) {
    list.append(createItem(q));
  }
  summary.textContent = summaryText(inquiries);
  stats.replaceChildren();
  const lines = [
    countText('상태별', countBy(inquiries, 'status'), STATUSES),
    countText('유형별', countBy(inquiries, 'type'), TYPES),
  ];
  for (const text of lines) {
    const li = document.createElement('li');
    li.textContent = text;
    stats.append(li);
  }
}

list.addEventListener('click', (e) => {
  if (!e.target.matches('.del')) {
    return;
  }
  const id = Number(e.target.closest('.item').dataset.id);
  inquiries = inquiries.filter((q) => q.id !== id);
  save(inquiries);
  render();
});

list.addEventListener('change', (e) => {
  if (!e.target.matches('.status')) {
    return;
  }
  const id = Number(e.target.closest('.item').dataset.id);
  inquiries = inquiries.map((q) => (q.id === id ? { ...q, status: e.target.value } : q));
  save(inquiries);
  render();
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
  const added = { id: nextId(inquiries), title, type, body, status: '접수', createdAt: TODAY };
  inquiries = [...inquiries, added];
  save(inquiries);
  form.reset();
  render();
});

resetButton.addEventListener('click', () => {
  localStorage.removeItem(KEY);
  inquiries = load();
  render();
});

render();
