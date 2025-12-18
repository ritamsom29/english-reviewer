const express = require("express");

const router = express.Router();

router.post("/check", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Text is required" });
    }

    const MODEL_NAME = "models/gemini-2.5-flash";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/${MODEL_NAME}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `
You are an English grammar expert.

Given the sentence below:
1. Provide the corrected sentence.
2. Explain briefly (2–3 lines) what was wrong and why it was corrected.

Sentence:
${text}

Return the output strictly in this format:
Corrected:
<corrected sentence>

Explanation:
<short explanation>
                  `,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res
        .status(500)
        .json({ message: data.error?.message || "Gemini API error" });
    }

    const output =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!output) {
      return res.status(500).json({ message: "No output from AI" });
    }

    res.json({ result: output });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
