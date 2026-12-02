function pad(value: number) {
  return String(value).padStart(2, "0");
}

// 2026-11-20 9:47
export function formatDateTime(value: string) {
  const date = new Date(value);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${date.getHours()}:${pad(date.getMinutes())}`;
}

// 26. 11. 19
export function formatShortDate(value: string) {
  const date = new Date(value);
  return `${String(date.getFullYear()).slice(2)}. ${pad(date.getMonth() + 1)}. ${pad(date.getDate())}`;
}

// 20:23
export function formatTime(value: string) {
  const date = new Date(value);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
