
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

function loadEnv() {
    try {
        const envPath = path.resolve(process.cwd(), '.env.local');
        if (fs.existsSync(envPath)) {
            const envConfig = fs.readFileSync(envPath, 'utf8');
            envConfig.split('\n').forEach(line => {
                const [key, value] = line.split('=');
                if (key && value) {
                    process.env[key.trim()] = value.trim();
                }
            });
        }
    } catch (e) {
        console.error('Error loading .env.local', e);
    }
}

loadEnv();

async function listModels() {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) {
        console.error('GROK_API_KEY missing');
        return;
    }

    console.log("Fetching available models from Groq...");
    try {
        const response = await fetch('https://api.groq.com/openai/v1/models', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            console.error(`Failed to list models: ${response.status} ${await response.text()}`);
            return;
        }

        const data = await response.json();
        console.log("Available Models:");
        data.data.forEach(m => console.log(` - ${m.id}`));
    } catch (e) {
        console.error("Error fetching models:", e);
    }
}

listModels();
