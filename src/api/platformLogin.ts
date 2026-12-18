import type { ClientCredentials, TokenResponse } from '../types'
import { ensureOk } from '../errors'

export const platformLogin = async (
  client: ClientCredentials,
): Promise<{
  token: string
  tokenExpiration: Date
}> => {
  const { clientId, clientSecret, baseUrl, onBehalfOf, debug } = client
  try {
    const response = await fetch(`${baseUrl}/connect/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(onBehalfOf ? { onbehalfof: onBehalfOf } : {}),
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'InvoicingAPI',
      }),
    })

    // If authentication fails, surface the error details immediately
    await ensureOk(response, 'log in')

    const tokenResponse: TokenResponse = await response.json()

    if (!tokenResponse.access_token) {
      throw new Error('Platform login response did not include an access_token')
    }

    return {
      token: tokenResponse.access_token,
      tokenExpiration: new Date(Date.now() + tokenResponse.expires_in * 1000),
    }
  } catch (error) {
    if (debug) console.error(error)
    throw error
  }
}
