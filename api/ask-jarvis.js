export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { prompt } = req.body;

    try {
        // Wir nutzen ein frei zugängliches Open-Source-Modell über Hugging Face
        const response = await fetch("https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2", {
            headers: { 
                Authorization: `Bearer ${process.env.HF_API_KEY}`,
                "Content-Type": "application/json"
            },
            method: "POST",
            body: JSON.stringify({ 
                inputs: `Antworte kurz und prägnant als KI-Assistent Jarvis auf Deutsch: ${prompt}`,
                parameters: { max_new_tokens: 150 }
            }),
        });

        const result = await response.json();
        
        // Text extrahieren (Hugging Face gibt oft ein Array zurück)
        let aiAnswer = result[0]?.generated_text || "Ich konnte keine Antwort generieren.";
        
        // Den Prompt aus der Antwort herausschneiden, falls das Modell ihn wiederholt
        aiAnswer = aiAnswer.replace(`Antworte kurz und prägnant als KI-Assistent Jarvis auf Deutsch: ${prompt}`, "").trim();

        return res.status(200).json({ answer: aiAnswer });
    } catch (error) {
        return res.status(500).json({ error: "Fehler bei der KI-Verarbeitung" });
    }
}