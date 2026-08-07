function extractOutputText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const parts = [];

  for (const item of data?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === "output_text" && content?.text) {
        parts.push(content.text);
      }
    }
  }

  return parts.join("\n").trim();
}

export function cleanJson(text) {
  return String(text || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export async function callOpenAI(
  input,
  instructions,
  maxOutputTokens = 1200
) {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  const OPENAI_MODEL =
    process.env.OPENAI_MODEL || "gpt-4.1-mini";

  if (!OPENAI_API_KEY) {
    const error = new Error("OPENAI_API_KEY is missing.");
    error.status = 503;
    throw error;
  }

  const response = await fetch(
    "https://api.openai.com/v1/responses",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        instructions,
        input,
        max_output_tokens: maxOutputTokens,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data?.error?.message || "OpenAI request failed."
    );

    error.status = response.status;
    throw error;
  }

  const outputText = extractOutputText(data);

  if (!outputText) {
    const error = new Error(
      "OpenAI returned an empty response."
    );

    error.status = 502;
    throw error;
  }

  return outputText;
}
