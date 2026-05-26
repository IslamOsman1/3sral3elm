const API_BASE = import.meta.env.VITE_API_URL || ''

async function request(endpoint, options = {}) {
  try {
    const headers = {
      ...(options.headers || {}),
    }

    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json'
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers,
      ...options,
    })

    let data = null

    if (res.status !== 204) {
      const contentType = res.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        data = await res.json()
      } else {
        const text = await res.text()
        data = text ? { message: text } : null
      }
    }

    if (!res.ok) {
      throw new Error(data?.message || 'Request failed')
    }

    if (res.status === 204) {
      return null
    }

    return data
  } catch (error) {
    console.error(error)
    if (error instanceof TypeError) {
      throw new Error('تعذر الاتصال بالخادم. تأكد من تشغيل السيرفر وقاعدة MongoDB.')
    }

    throw error
  }
}

export async function getData(endpoint, { fallback = [], suppressError = true } = {}) {
  try {
    return await request(endpoint)
  } catch (error) {
    if (suppressError) {
      return fallback
    }

    throw error
  }
}

export function postData(endpoint, payload) {
  return request(endpoint, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function putData(endpoint, payload) {
  return request(endpoint, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteData(endpoint) {
  return request(endpoint, {
    method: 'DELETE',
  })
}
