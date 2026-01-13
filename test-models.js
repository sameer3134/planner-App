
// Utility to test multiple Grok/Llama models
// Run with: `node test-models.js`
import 'dotenv/config'; // Loads .env.local if available, or we might need to manually read it if dotenv is not set up for this standalone script.
// Since this is a standalone script, we might need to load env vars manually or assume the user has them in strict env. 
// Easier to just read .env.local manually if it exists.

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

async function testModel(model) {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) {
        console.error('GROK_API_KEY missing in .env.local');
        return;
    }
    const prompt = `Say "ready".`;
    console.log(`Testing ${model}...`);
    try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0,
            }),
        });

        if (!response.ok) {
            const err = await response.text();
            console.error(`❌ Model ${model} failed: ${response.status} - ${err}`);
            return null;
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content ?? '';
        console.log(`✅ Model ${model} SUCCESS:`, text.trim());
        return text.trim();
    } catch (error) {
        console.error(`❌ Model ${model} error:`, error.message);
        return null;
    }
}

async function runTests() {
    const models = [
        'grok-2.5-flash', // You mentioned this
        'grok-2-1212',
        'grok-beta',
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'mixtral-8x7b-32768'
    ];

    console.log("Starting model tests...");
    for (const m of models) {
        await testModel(m);
    }
}

runTests();
