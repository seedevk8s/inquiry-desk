// data.js — 문의 데이터와 그 데이터를 다루는 함수만 작성한다. 화면(DOM)을 모른다 — 그래서 Console 에서 이 파일만 가져와 확인할 수 있다.
export const SEED = [
  { id: 1, title: '결제가 두 번 됐어요', type: '결제', status: '완료', createdAt: '2026-03-03' },
  { id: 2, title: '배송지를 바꾸고 싶어요', type: '배송', status: '처리중', createdAt: '2026-03-03' },
  { id: 3, title: '비밀번호를 잊었어요', type: '계정', status: '접수', createdAt: '2026-03-04' },
  { id: 4, title: '결제 화면에서 오류가 나요', type: '오류', status: '접수', createdAt: '2026-03-05' },
  { id: 5, title: '쿠폰이 적용되지 않았어요', type: '결제', status: '처리중', createdAt: '2026-03-05' },
  { id: 6, title: '회원 탈퇴는 어디서 하나요', type: '계정', status: '완료', createdAt: '2026-03-06' },
  { id: 7, title: '주문 내역이 보이지 않아요', type: '오류', status: '접수', createdAt: '2026-03-09' },
  { id: 8, title: '환불은 언제 되나요', type: '결제', status: '접수', createdAt: '2026-03-10' },
];

export const TODAY = '2026-03-10';
const LIMIT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
export const STATUSES = ['접수', '처리중', '완료'];
export const TYPES = ['결제', '배송', '계정', '오류', '기타'];

export function daysSince(dateText, today) {
  return (new Date(today) - new Date(dateText)) / DAY_MS;
}

export function isOpen(q) {
  return q.status !== '완료';
}

export function isOverdue(q, { today = TODAY, limit = LIMIT_DAYS } = {}) {
  if (!isOpen(q)) {
    return false;
  }
  return daysSince(q.createdAt, today) > limit;
}

export function filterByStatus(list, status) {
  if (status === '전체') {
    return list;
  }
  return list.filter((q) => q.status === status);
}

export function sortByDate(list, order = 'newest') {
  if (order === 'oldest') {
    return list.toSorted((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id);
  }
  return list.toSorted((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);
}

export function countWhere(list, test) {
  return list.filter((q) => test(q)).length;
}

export function averageDays(list, today = TODAY) {
  if (list.length === 0) {
    return 0;
  }
  const total = list.reduce((sum, q) => sum + daysSince(q.createdAt, today), 0);
  return total / list.length;
}

export function summaryText(list) {
  return `전체 ${list.length}건 · 미처리 ${countWhere(list, isOpen)}건 · 기한 초과 ${countWhere(list, isOverdue)}건`;
}

function nextId(list) {
  return list.reduce((max, q) => Math.max(max, q.id), 0) + 1;
}

export function countBy(list, key) {
  const counts = {};
  for (const q of list) {
    counts[q[key]] = (counts[q[key]] ?? 0) + 1;
  }
  return counts;
}

export function countText(label, counts, keys = Object.keys(counts)) {
  return `${label} ${keys.map((k) => `${k} ${counts[k] ?? 0}`).join(' · ')}`;
}

export function addInquiry(list, { title, type, body }) {
  const added = { id: nextId(list), title, type, body, status: '접수', createdAt: TODAY };
  return [...list, added];    
}

export function removeInquiry(list, id) {
    return list.filter((q) => q.id !== id);
}

export function updateStatus(list, id, status) {
    return list.map((q) => (q.id === id ? { ...q, status } : q));
}


















