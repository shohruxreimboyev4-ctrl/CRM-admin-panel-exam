export function setToken(token: string, days = 7) {
  const maxAge = 60 * 60 * 24 * days;
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=${maxAge}`;
}

export function getToken() {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export function clearToken() {
  document.cookie = "token=; path=/; max-age=0";
}
