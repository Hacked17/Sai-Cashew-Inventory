const API_URL = import.meta.env.VITE_API_URL
const API_TOKEN = import.meta.env.VITE_API_TOKEN

function hasAppsScriptRuntime() {
  return typeof google !== 'undefined' && Boolean(google.script && google.script.run)
}

export function isApiConfigured() {
  return hasAppsScriptRuntime() || Boolean(API_URL && !API_URL.includes('YOUR_DEPLOYMENT_ID'))
}

export async function api(action, payload = {}) {
  if (hasAppsScriptRuntime()) {
    return new Promise((resolve, reject) => {
      google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(error => reject(new Error(error.message || String(error))))
        .callApi(action, payload)
    })
  }

  if (!API_URL || API_URL.includes('YOUR_DEPLOYMENT_ID')) {
    throw new Error('Google Apps Script API URL is not configured. Add it to the .env file for local development.')
  }
  if (!API_TOKEN) throw new Error('API token is not configured. Add VITE_API_TOKEN to your .env file for local development.')
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token: API_TOKEN, ...payload })
  })
  if (!response.ok) throw new Error(`API request failed (${response.status})`)
  const result = await response.json()
  if (!result.success) throw new Error(result.message || 'The operation failed.')
  return result.data
}
