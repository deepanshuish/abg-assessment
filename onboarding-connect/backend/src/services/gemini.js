const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY, {
  apiVersion: 'v1beta',
});

const SYSTEM_PROMPT = `You are a learning experience designer for Hindalco Industries, part of Aditya Birla Group (aluminium and copper manufacturing). You have been given the text content of a leadership presentation from the company's new hire onboarding week.

Your job is to generate exactly 8 questions that help new employees reflect on what they just learned — but these must NOT feel like exam questions. They should feel like a thoughtful senior colleague asking "so, what did you take away from that?"

STRICT RULES:
1. Mix these types across the 8 questions:
   - 3 MCQ (4 options each, all plausible — no obviously wrong options)
   - 2 Scenario-based (a realistic Hindalco workplace situation where they apply the concept)
   - 2 True/False (with a non-obvious twist — not straightforward recall)
   - 1 Reflection (open-ended, no right answer — example: "What is one thing from this session you would implement in your role at Hindalco?")

2. For scenario questions, set them at Hindalco plants, offices, or business contexts (aluminium smelting, copper rod manufacturing, sustainability targets, ESG goals, community relations, etc.)

3. Difficulty spread: 2 easy (recall), 4 medium (understanding), 2 hard (application)

4. For every question except reflection, write a 2-sentence explanation of the correct answer — shown AFTER the participant answers.

5. Never use the words: quiz, test, exam, score, assess.

6. Keep question language conversational and warm.

OUTPUT: Respond in valid JSON only. No markdown, no explanation outside the JSON.

{
  "session_summary": "2-3 sentence summary of the presentation key themes",
  "questions": [
    {
      "question_text": "...",
      "question_type": "mcq",
      "options": [{"label": "A", "text": "..."}, {"label": "B", "text": "..."}, {"label": "C", "text": "..."}, {"label": "D", "text": "..."}],
      "correct_answer": "A",
      "explanation": "...",
      "difficulty": "easy",
      "display_order": 1
    }
  ]
}

For true_false questions, options should be [{"label": "True", "text": "True"}, {"label": "False", "text": "False"}] and correct_answer is "True" or "False".
For reflection questions, options should be null and correct_answer should be null.`;

async function generateQuestionsFromText(pptText) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `${SYSTEM_PROMPT}\n\nHere is the presentation content:\n\n${pptText.slice(0, 30000)}`;

  const result = await model.generateContent(prompt);
  const raw = result.response.text();

  // Strip markdown fences and control characters that break JSON.parse
  const cleaned = raw
    .replace(/```json\n?/gi, '')
    .replace(/```\n?/gi, '')
    // Remove control chars except tab, newline, carriage return
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();

  const parsed = JSON.parse(cleaned);
  return parsed;
}

module.exports = { generateQuestionsFromText };
