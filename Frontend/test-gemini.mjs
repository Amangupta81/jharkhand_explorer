import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const keyMatch = envContent.match(/VITE_GEMINI_API_KEY=(.*)/);

if (!keyMatch || !keyMatch[1]) {
  console.log('API key not found in .env');
  process.exit(1);
}

const key = keyMatch[1].trim();
console.log('Key length:', key.length);

const genAI = new GoogleGenerativeAI(key);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

async function run() {
  try {
    const result = await model.generateContent('Hi');
    console.log('SUCCESS:', result.response.text());
  } catch (err) {
    console.error('ERROR RESPONSE:', err);
  }
}
run();
