// api.js — 네트워크 요청만 작성한다. 화면 코드는 주소와 응답 형식을 몰라도 된다.
const SERVER = 'http://localhost:3000';
export async function loadSeed() {
  const response = await fetch('data/seed.json');
  if (!response.ok) {
    throw new Error(`응답 ${response.status} — ${response.url}`);
  }
  return response.json();
}


export async function askAssist({ title, body }) {
  const response = await fetch(`${SERVER}/api/assist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? `서버 오류 (${response.status})`);
  }
  return data;
}