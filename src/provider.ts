type Provider = "gemini" | "groq";

type HelloOutput = {
    ok: true;
    provider: Provider;
    model: string;
    message: string
}

type GeminiGenerateContent = {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

async function helloGemini(): Promise<HelloOutput> {
    const api_key = process.env.GOOGLE_API_KEY;
    if (!api_key) throw new Error("google api key is not present")
    const model = 'gemini-2.0-flash-lite';
    const URL = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${api_key}`
    const response = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [{
                        text: "say a short hello"
                    }]
                }
            ]
        })
    });

    if (!response.ok) throw new Error(`Gemini ${response.status}: ${await response.text()}`);

    const json = await response.json() as GeminiGenerateContent
    const text = json.candidates?.[0].content?.parts?.[0].text ?? "hello as default"

    return {
        ok: true,
        provider: "gemini",
        model: model,
        message: text
    }
}

type GroqGenerateContent = {
    choices?: Array<{ message?: { content?: string } }>
}

async function helloGroq(): Promise<HelloOutput> {
    const api_key = process.env.GROQ_API_KEY;
    if (!api_key) throw new Error("grouq api key is not present")
    const model = "llama-3.1-8b-instant"
    const URL = "https://api.groq.com/openai/v1/chat/completions"

    const response = await fetch(URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${api_key}`
        },
        body: JSON.stringify({
            model,
            messages: [
                {
                    "role": "user",
                    "content": "say a short hello"
                },
            ],
            temperature: 0
        })
    });

    if (!response.ok) throw new Error(`Groq ${response.status}: ${await response.text()}`);

    const json = await response.json() as GroqGenerateContent
    const content = json?.choices?.[0].message?.content ?? "hello as default"

    return {
        ok: true,
        provider: "groq",
        model: model,
        message: content
    }
}

export async function selectModel(): Promise<HelloOutput> {
    const model = (process.env.PROVIDER || "").toLocaleLowerCase()

    if (model == "gemini") return helloGemini()
    if (model == "groq") return helloGroq()

    if (process.env.GOOGLE_API_KEY) {
        try {
            return await helloGemini()
        } catch (err) {
            console.log(err);
        }
    }
    if (process.env.GROQ_API_KEY) {
        try {
            return await helloGroq()
        } catch (err) {
            console.log(err);
        }
    }

    throw new Error("No AI provider available")
}