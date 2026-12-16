// storage.js — 저장 방식(localStorage · JSON)을 이 파일에만 작성한다. 저장 방식이 바뀌면 이 파일만 수정한다.
const KEY = 'inquiry-desk.inquiries';

export function load() {
  const text = localStorage.getItem(KEY);
  if (text === null) {
    return null;
  }
  try {
    const data = JSON.parse(text);
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function clear() {
    localStorage.removeItem(KEY);
}