const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const envPath = path.resolve(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const keyMatch = envContent.match(/VITE_GEMINI_API_KEY=(.*)/);

if (!keyMatch || !keyMatch[1]) {
  console.log('API key not found in .env');
  process.exit(1);
}

let key = keyMatch[1].trim();
if (key.startsWith('"') && key.endsWith('"')) {
  key = key.substring(1, key.length - 1);
} else if (key.startsWith("'") && key.endsWith("'")) {
  key = key.substring(1, key.length - 1);
}

async function run() {
  // We can just fetch the REST API directly since ListModels is easier with REST
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.models) {
      console.log('AVAILABLE MODELS:');
      data.models.forEach(m => console.log(m.name, '-', m.supportedGenerationMethods.join(', ')));
    } else {
      console.log('Response:', data);
    }
  } catch(e) {
    console.error(e);
  }
}
run();
