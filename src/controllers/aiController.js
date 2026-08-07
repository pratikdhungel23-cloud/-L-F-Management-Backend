import {
  callOpenAI,
  cleanJson,
} from "../services/aiService.js";

const chatbotInstructions = `
You are the assistant for a university Lost & Found Management System.

Answer only questions about:
- reporting lost or found items
- searching
- AI matching
- claiming
- ownership verification
- privacy
- notifications
- using this application

Be concise and practical.

Never request passwords, banking information,
full identification numbers, authentication codes,
or biometric data.

Redirect unrelated questions to lost-and-found support.
`;

export async function chat(req, res) {
  try {
    const { message, history = [] } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({
        error: "Message is required.",
      });
    }

    const conversation = (
      Array.isArray(history) ? history.slice(-8) : []
    ).map((entry) => {
      const role =
        entry?.role === "assistant"
          ? "assistant"
          : "user";

      return {
        role,
        content: [
          {
            type:
              role === "assistant"
                ? "output_text"
                : "input_text",
            text: String(entry?.content || ""),
          },
        ],
      };
    });

    conversation.push({
      role: "user",
      content: [
        {
          type: "input_text",
          text: String(message).trim(),
        },
      ],
    });

    const reply = await callOpenAI(
      conversation,
      chatbotInstructions,
      700
    );

    return res.json({ reply });
  } catch (error) {
    console.error(error);

    return res
      .status(error.status || 500)
      .json({
        error:
          error.message ||
          "AI chatbot failed.",
      });
  }
}

export async function analyseItem(req, res) {
  try {
    const {
      imageDataUrl,
      item = {},
      reportType = "lost",
    } = req.body;

    if (!imageDataUrl?.startsWith("data:image/")) {
      return res.status(400).json({
        error: "A valid image is required.",
      });
    }

    const prompt = `
Analyse this ${reportType}-item photo
and the user's details.

Return ONLY valid JSON with exactly this shape:

{
  "category": "",
  "object": "",
  "primaryColour": "",
  "secondaryColours": [],
  "brand": "",
  "material": "",
  "visibleText": "",
  "distinctiveFeatures": [],
  "condition": "",
  "searchDescription": "",
  "suggestedTitle": "",
  "privateVerificationQuestions": []
}

Rules:

- Be conservative.
- Do not invent brands, text, damage or features.
- Use empty strings or arrays when uncertain.
- Produce a searchDescription suitable for database matching.
- Produce a concise suggestedTitle.
- For lost items create 3 to 5 private ownership questions.
- For found items return an empty privateVerificationQuestions array.
- Never request passwords, banking data, authentication codes,
  full ID numbers or biometric data.

User details:

${JSON.stringify(item)}
`;

    const text = await callOpenAI(
      [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: prompt,
            },
            {
              type: "input_image",
              image_url: imageDataUrl,
            },
          ],
        },
      ],
      "You analyse lost-property photographs accurately and conservatively. Return only valid JSON.",
      1200
    );

    let analysis;

    try {
      analysis = JSON.parse(cleanJson(text));
    } catch {
      analysis = {
        category: "",
        object: "",
        primaryColour: "",
        secondaryColours: [],
        brand: "",
        material: "",
        visibleText: "",
        distinctiveFeatures: [],
        condition: "",
        searchDescription: text,
        suggestedTitle: "",
        privateVerificationQuestions: [],
      };
    }

    return res.json({ analysis });
  } catch (error) {
    console.error(error);

    return res
      .status(error.status || 500)
      .json({
        error:
          error.message ||
          "Item analysis failed.",
      });
  }
}

export async function matchItems(req, res) {
  try {
    const {
      lostItem,
      foundItems = [],
    } = req.body;

    if (!lostItem || !Array.isArray(foundItems)) {
      return res.status(400).json({
        error:
          "lostItem and foundItems are required.",
      });
    }

    if (!foundItems.length) {
      return res.json({
        matches: [],
      });
    }

    const candidates = foundItems
      .slice(0, 50)
      .map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        location: item.location,
        dateFound: item.dateFound,
        aiAnalysis: item.aiAnalysis,
      }));

    const prompt = `
Compare one lost item against found-item candidates.

Consider:
- object type
- category
- colours
- brand
- material
- visible text
- distinctive marks
- condition
- location
- date proximity

Return ONLY valid JSON as an array sorted best-first:

[
  {
    "candidateId": "",
    "score": 0,
    "confidence": "low|medium|high",
    "matchingFeatures": [],
    "differences": [],
    "reason": ""
  }
]

Rules:

- Score must be between 0 and 100.
- Include candidates with score 20 or higher.
- High confidence requires several specific agreements.
- Clearly identify important differences.
- A match is only a potential match.
- Ownership still requires verification and admin approval.

Lost item:

${JSON.stringify(lostItem)}

Found candidates:

${JSON.stringify(candidates)}
`;

    const text = await callOpenAI(
      prompt,
      "You are a careful lost-property matching assistant. Reduce false positives and return only valid JSON.",
      1800
    );

    let matches;

    try {
      const parsed = JSON.parse(
        cleanJson(text)
      );

      matches = Array.isArray(parsed)
        ? parsed
        : [];
    } catch {
      matches = [];
    }

    return res.json({ matches });
  } catch (error) {
    console.error(error);

    return res
      .status(error.status || 500)
      .json({
        error:
          error.message ||
          "AI matching failed.",
      });
  }
}