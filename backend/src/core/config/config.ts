import dotenv from 'dotenv';
dotenv.config();

const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'STRIPE_SECRET_KEY'];

const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  throw new Error(`CRITICAL CONFIG ERROR: Missing environment variables: ${missingVars.join(', ')}`);
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  mongo: {
    uri: process.env.MONGO_URI as string
  },
  jwt: {
    secret: process.env.JWT_SECRET as string,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY as string
  },
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
};

export default config;
