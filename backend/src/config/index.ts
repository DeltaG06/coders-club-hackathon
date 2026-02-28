import * as dotenv from 'dotenv';
dotenv.config();

const config = {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    port: parseInt(process.env.PORT || '5009', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
};

if (!config.geminiApiKey || config.geminiApiKey === 'your_gemini_api_key_here') {
    console.warn('⚠️  GEMINI_API_KEY is not set — AI features will not work.');
}

export default config;
