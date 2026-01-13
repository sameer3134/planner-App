// Utility to test multiple Grok/Llama models
// Run with: `node -e "import('./src/app/actions/testModels.js').then(m=>m.runTests())"`

export async function testModel(model: string) {
    const apiKey = process.env.GROK_API_KEY;
    if (!apiKey) throw new Error('GROK_API_KEY missing');
    const prompt = `Say "ready".`;
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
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
        console.error(`Model ${model} error ${response.status}: ${err}`);
        return null;
    }
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    console.log(`Model ${model} response:`, text.trim());
    return text.trim();
}

export async function runTests() {
    const models = [
        'grok-2.5-flash',
        'grok-1.5-flash',
        'grok-2.0-flash',
        'grok-2.0-flash-exp',
        'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
    ];
    for (const m of models) {
        await testModel(m);
    }
}
