// The login token is kept in a cookie for 8 hours, the same time the API accepts it.
// It is sent in the Authorization header, because the API is on another domain.
const secure = window.location.protocol === 'https:' ? '; Secure' : ''

export const getToken = () => document.cookie.match(/(?:^|; )token=([^;]+)/)?.[1] ?? ''

export function saveToken(token) {
  document.cookie = `token=${token}; path=/; max-age=28800; SameSite=Strict${secure}`
}

export function clearToken() {
  document.cookie = `token=; path=/; max-age=0; SameSite=Strict${secure}`
}
