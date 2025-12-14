import Cookies from 'js-cookie';

interface TokenResponse {
  authToken: string | null;
  region: string;
  error?: any;
}

interface TokenFetcher {
  getAzureToken: () => Promise<{ token: string; region: string } | null>;
}

export async function getAzureSpeechToken(tokenFetcher: TokenFetcher): Promise<TokenResponse> {
  const speechToken = Cookies.get('speech-token');

  if (!speechToken) {
    try {
      const data = await tokenFetcher.getAzureToken();
      
      if (!data || !data.token || !data.region) {
        throw new Error('Failed to fetch Azure Speech token');
      }

      const token = data.token;
      const region = data.region;

      // Store token in cookie for 9 minutes (540 seconds)
      Cookies.set('speech-token', `${region}:${token}`, {
        expires: 540 / 86400, // Convert seconds to days
        path: '/',
      });

      console.log('Azure Speech token fetched from backend');
      return { authToken: token, region: region };
    } catch (err) {
      console.error('Error fetching Azure Speech token:', err);
      return {
        authToken: null,
        region: '',
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  } else {
    console.log('Azure Speech token fetched from cookie');
    const idx = speechToken.indexOf(':');
    return {
      authToken: speechToken.slice(idx + 1),
      region: speechToken.slice(0, idx),
    };
  }
}
