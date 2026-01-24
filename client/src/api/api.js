import { getToken } from './auth'

const API_BASE = 'http://localhost:3001/api'

async function request(path, options = {}) {
  const token = getToken()

  const headers = options.headers ? { ...options.headers } : {}
  headers['Content-Type'] = 'application/json'

  if (token) {
    headers['Authorization'] = 'Bearer ' + token
  }

  const res = await fetch(API_BASE + path, { ...options, headers, cache: 'no-store' })

  let data = null
  try {
    data = await res.json()
  } catch (e) {
    data = null
  }

  if (!res.ok) {
    const msg = data && data.error ? data.error : 'Request failed'
    throw new Error(msg)
  }

  return data
}

export function apiGet(path) {
  return request(path, { method: 'GET' })
}

export function apiPost(path, body) {
  return request(path, { method: 'POST', body: JSON.stringify(body) })
}

export function apiPut(path, body) {
  return request(path, { method: 'PUT', body: JSON.stringify(body) })
}

export function apiDelete(path) {
  return request(path, { method: 'DELETE' })
}
