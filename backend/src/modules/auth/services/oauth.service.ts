import { OAuth2Client } from 'google-auth-library';
import logger from '../../../core/logger/logger';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const client = new OAuth2Client(GOOGLE_CLIENT_ID);

export interface GoogleUserPayload {
  email: string;
  name: string;
  avatar?: string;
  googleId: string;
}

export async function verifyGoogleToken(token: string): Promise<GoogleUserPayload> {
  if (!GOOGLE_CLIENT_ID) {
    logger.warn('GOOGLE_CLIENT_ID environment variable is missing. Running mock verification for testing.');
    // Simple mock payload decoded from JWT payload for developers testing without client IDs
    try {
      // Decode JWT signature payload locally if token looks like standard JWT
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf-8'));
        if (payload.email && payload.sub) {
          return {
            email: payload.email,
            name: payload.name || payload.given_name || 'Google User',
            avatar: payload.picture,
            googleId: payload.sub
          };
        }
      }
    } catch (e) {
      logger.error('Failed to parse mock Google token. Returning default mock user.');
    }
    return {
      email: 'mock-google-user@basecamp.gear',
      name: 'Trail Explorer',
      googleId: 'mock-google-sub-id-12345'
    };
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.sub) {
      throw new Error('Invalid Google token payload');
    }

    return {
      email: payload.email,
      name: payload.name || 'Google User',
      avatar: payload.picture,
      googleId: payload.sub
    };
  } catch (err: any) {
    logger.error(`Google Token Verification failed: ${err.message}`);
    throw new Error('Google OAuth token verification failed.');
  }
}
