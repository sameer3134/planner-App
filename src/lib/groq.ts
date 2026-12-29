// Server-only helper for Groq chat completions that must return JSON.
export async function askGroqForJson(apiKey: string, prompt: string, responseFormat: object) {
    for (let attempt = 1; ; attempt++) {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'openai/gpt-oss-120b',
                reasoning_effort: 'low',
                temperature: 0.2,
                response_format: responseFormat,
                messages: [{ role: 'user', content: prompt }],
            }),
        });

        if (response.ok) {
            const data = await response.json();
            return JSON.parse(data.choices?.[0]?.message?.content ?? '');
        }

        const errText = await response.text();
        console.error(`Groq API error ${response.status}: ${errText}`);

        // The model occasionally writes malformed JSON; one more try usually fixes it.
        if (attempt === 1 && errText.includes('json_validate_failed')) continue;

        throw new Error(`The AI service returned an error (${response.status}). Please try again.`);
    }
}
