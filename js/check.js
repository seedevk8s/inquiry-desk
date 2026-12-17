import {
  TYPES,
  isOpen,
  isOverdue,
  filterByStatus,
  sortByDate,
  countWhere,
  averageDays,
  countBy,
  countText,
} from './data.js';
import { loadSeed } from './api.js';

const SEED = await loadSeed();

const ids = (list) => list.map((q) => q.id).join(',');

console.assert(ids(filterByStatus(SEED, '접수')) === '3,4,7,8', '접수는 3 · 4 · 7 · 8번');
console.assert(filterByStatus(SEED, '전체').length === 8, '전체는 여덟 건');
console.assert(filterByStatus(SEED, '보류').length === 0, '없는 상태는 빈 배열');
console.assert(ids(sortByDate(SEED, 'newest')) === '8,7,6,5,4,3,2,1', '최신순 — 같은 날짜는 번호가 큰 것부터');
console.assert(ids(SEED) === '1,2,3,4,5,6,7,8', '정렬한 뒤에도 원본의 순서는 그대로');
console.assert(ids(sortByDate(SEED, 'oldest')) === '1,2,3,4,5,6,7,8', '오래된 순');
console.assert(countWhere(SEED, isOpen) === 6, '미처리 여섯 건');
console.assert(countWhere(SEED, isOverdue) === 4, '기한 초과 네 건');
console.assert(countWhere([], isOpen) === 0, '빈 배열은 0건');
console.assert(averageDays(filterByStatus(SEED, '접수')) === 3, '접수 넷의 평균 경과 일수');
console.assert(averageDays([]) === 0, '빈 배열의 평균은 0');
console.assert(countBy(SEED, 'status')['접수'] === 4, '상태별 — 접수 넷');
console.assert(
  countText('유형별', countBy(SEED, 'type'), TYPES) === '유형별 결제 3 · 배송 1 · 계정 2 · 오류 2 · 기타 0',
  '유형별 — 정한 순서 · 없는 유형은 0',
);
console.assert(JSON.stringify(JSON.parse(JSON.stringify(SEED))) === JSON.stringify(SEED), '저장했다가 읽어도 같은 글');

console.table(sortByDate(filterByStatus(SEED, '접수'), 'oldest'));
console.log('확인을 실행했다 — 위에 Assertion failed 가 없으면 모두 통과');
