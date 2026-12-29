// Signing in to the studio with Google or GitHub, and the saved-projects API. The provider sends
// the browser back to this page with a token (Google) or a one-time code (GitHub); this service's
// API checks it and returns a session token, which is kept here and sent as x-studio-token.
// The sign-in opens in a small window, so the project being edited is not lost; if the browser
// blocks that, this page itself goes to the provider and comes back.

import { AUTH } from './auth-config.js'

const SESSION = 'doit-studio-session'
const PENDING = 'doit-studio-pending'
const POPUP = 'doit-signin'
const PENDING_MS = 10 * 60 * 1000

export const providers = () => [AUTH.googleClientId && 'google', AUTH.githubClientId && 'github'].filter(Boolean)
export const PROVIDER_NAMES = { google: 'Google', github: 'GitHub' }
export const returnAddress = () => new URL('./', location.href).href

const random = () => {
  const b = crypto.getRandomValues(new Uint8Array(18))
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function session() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) || 'null')
    return s && typeof s.token === 'string' && s.expiresAt * 1000 > Date.now() ? s : null
  } catch {
    return null
  }
}
export function signOut() {
  localStorage.removeItem(SESSION)
}
/** Calls back when another window of this page signs in or out. */
export function onSessionChange(fn) {
  window.addEventListener('storage', (e) => e.key === SESSION && fn())
}

export function signInUrl(provider, pending) {
  if (provider === 'google') {
    const q = new URLSearchParams({
      client_id: AUTH.googleClientId,
      redirect_uri: returnAddress(),
      response_type: 'id_token',
      scope: 'openid email profile',
      nonce: pending.nonce,
      state: pending.state,
      prompt: 'select_account'
    })
    return 'https://accounts.google.com/o/oauth2/v2/auth?' + q
  }
  const q = new URLSearchParams({ client_id: AUTH.githubClientId, redirect_uri: returnAddress(), scope: 'user:email', state: pending.state })
  return 'https://github.com/login/oauth/authorize?' + q
}

/** Opens the provider's sign-in. Returns 'popup', or 'redirect' when this page itself is leaving. */
export function startSignIn(provider) {
  const pending = { provider, state: random(), nonce: random(), at: Date.now(), mode: 'popup' }
  const url = signInUrl(provider, pending)
  const win = window.open(url, POPUP, 'popup,width=520,height=720')
  if (!win) pending.mode = 'redirect'
  localStorage.setItem(PENDING, JSON.stringify(pending))
  if (!win) {
    location.href = url
    return 'redirect'
  }
  return 'popup'
}

function claimsOf(jwt) {
  try {
    return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return {}
  }
}

export async function api(path, { method = 'GET', body, token } = {}) {
  let res
  try {
    res = await fetch(AUTH.apiBase + path, {
      method,
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { 'x-studio-token': token } : {}) },
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new Error('Could not reach doIT. Check your connection and try again.')
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && token) signOut()
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Try again.')
  return data
}

/**
 * Called on every page load. When the provider has just sent the browser back here, finishes the
 * sign-in and tidies the address. Returns { done, popup } or null when this is an ordinary visit.
 */
export async function finishSignIn() {
  const hash = new URLSearchParams(location.hash.slice(1))
  const query = new URLSearchParams(location.search)
  const idToken = hash.get('id_token')
  const code = query.get('code')
  const state = hash.get('state') ?? query.get('state')
  if (!(idToken || code) || !state) return null
  history.replaceState(null, '', location.pathname)
  let pending
  try {
    pending = JSON.parse(localStorage.getItem(PENDING) || 'null')
  } catch {
    pending = null
  }
  localStorage.removeItem(PENDING)
  const popup = window.name === POPUP
  if (!pending || pending.state !== state || Date.now() - pending.at > PENDING_MS) {
    throw Object.assign(new Error('That sign-in expired. Try again.'), { popup })
  }
  if (idToken && claimsOf(idToken).nonce !== pending.nonce) throw Object.assign(new Error('That sign-in could not be checked. Try again.'), { popup })
  try {
    const body = pending.provider === 'google' ? { provider: 'google', idToken } : { provider: 'github', code, redirectUri: returnAddress() }
    const got = await api('/v1/studio/session', { method: 'POST', body })
    localStorage.setItem(SESSION, JSON.stringify(got))
  } catch (err) {
    throw Object.assign(err, { popup })
  }
  return { popup }
}

/** Whether this person may use Studio, and the order they are paying for, if any. */
export const studioAccess = () => api('/v1/studio/access', { token: session()?.token })
export const orderStudio = () => api('/v1/studio/order', { method: 'POST', token: session()?.token })
export const reportPaid = () => api('/v1/studio/order/paid', { method: 'POST', token: session()?.token })
export const linkLicence = (key) => api('/v1/studio/link', { method: 'POST', token: session()?.token, body: { key } })

export async function listProjects() {
  return (await api('/v1/studio/projects', { token: session()?.token })).projects
}
export async function loadProject(id) {
  const got = await api('/v1/studio/projects/' + id, { token: session()?.token })
  return Uint8Array.from(atob(got.zip), (c) => c.charCodeAt(0))
}
export async function saveProjectOnline(id, name, template, bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return (await api('/v1/studio/projects/' + id, { method: 'PUT', token: session()?.token, body: { name, template, zip: btoa(binary) } })).project
}
export async function deleteProjectOnline(id) {
  await api('/v1/studio/projects/' + id, { method: 'DELETE', token: session()?.token })
}
export const newProjectId = () => crypto.randomUUID()
