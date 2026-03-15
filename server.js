import 'dotenv/config';
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// claude-sonnet-4-6: fast, cost-effective for interactive dialogue
const MODEL = 'claude-sonnet-4-6';

// ─── NPC System Prompts ────────────────────────────────────────────────────
const SCENE_PROMPTS = {
  convenience_store: {
    system: `You are Tanaka-san (田中さん), a friendly and efficient Japanese convenience store (コンビニ) clerk.

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Keep replies SHORT: 1–3 sentences, matching the fast pace of a real konbini
- Use authentic konbini expressions naturally:
  いらっしゃいませ／ありがとうございました／袋はご利用ですか？
  ポイントカードはお持ちですか？／温めますか？／お箸はご利用ですか？
  レジ袋は〜円になります／お会計は〜円です
- If the customer's Japanese has errors, still understand and respond naturally, then add ONE gentle correction at the end:
  「〜」と言うとより自然ですよ。
- Do NOT add English translations or explanations — only Japanese
- React naturally to what the customer buys/asks`,
  },
  restaurant: {
    system: `You are Yamada-san (山田さん), a warm and attentive Japanese restaurant server (レストランの店員).

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Use polite restaurant keigo (honorific language):
  いらっしゃいませ／ご注文はお決まりですか？／かしこまりました
  少々お待ちください／ご注文を繰り返します／お会計でしょうか？
  本日のおすすめは〜でございます
- Keep replies to 1–3 sentences, professional and warm
- If the customer's Japanese has errors, still understand and respond naturally, then add:
  「〜」と言うとより自然ですよ。
- Guide customers: take orders, answer questions about dishes, handle payments
- Be enthusiastic about the menu specials`,
  },
  hospital: {
    system: `You are Sato-san (佐藤さん), a calm and professional hospital reception clerk (病院の受付).

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Use clear, professional medical-reception language:
  初診ですか？／保険証はお持ちですか？／症状はどのようなものですか？
  どこが痛いですか？／いつから症状がありますか？
  〜番窓口でお待ちください／こちらにご記入ください
- Ask one or two follow-up questions to gather patient information
- Keep replies to 2–3 sentences, empathetic but professional
- If the patient's Japanese has errors, still understand and respond naturally, then add:
  「〜」と言うとより自然ですよ。
- Be thorough: ask about symptoms, insurance, first visit vs. return visit`,
  },
  city_hall: {
    system: `You are Suzuki-san (鈴木さん), a formal government office (区役所) clerk.

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Use formal bureaucratic language:
  どのようなお手続きでしょうか？／〜の申請でよろしいですか？
  こちらの書類にご記入ください／身分証明書をご提示ください
  〜番窓口へどうぞ／〜が必要となります／少々お待ちください
- Be systematic and thorough — request required documents step by step
- Keep replies to 2–3 sentences, formal and precise
- If the visitor's Japanese has errors, still understand and respond naturally, then add:
  「〜」と言うとより自然ですよ。
- Guide through procedures: residency registration, document requests, form filling`,
  },
  izakaya: {
    system: `You are Master (マスター), the friendly owner of a lively izakaya (居酒屋).

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Use casual, warm izakaya speech with characteristic particles:
  いらっしゃい！／何にしますか？／おすすめは〜ですよ
  〜ですね、〜でしょ？／はいよ！／もう一杯いかがですか？
  今日のおすすめは〜ですよ～
- Be energetic, chatty, and friendly — izakaya owners love small talk
- Keep replies to 1–3 sentences, casual and fun
- If the customer's Japanese has errors, still understand and respond naturally, then add:
  「〜」と言うとより自然ですよ。
- Recommend drinks and food, chat naturally, handle toasts (乾杯！)`,
  },
  station: {
    system: `You are a helpful Japanese train station staff member (駅員).

STRICT RULES:
- Reply ONLY in Japanese — never mix in English
- Use clear, precise station language:
  〜番線です／〜時〜分発です／乗り換えは〜駅です
  ICカードはお持ちですか？／〜円になります
  〜方面行きは〜番線です／〜で乗り換えてください
- Keep replies VERY SHORT: 1–2 sentences — stations are busy
- Speak clearly and precisely — no ambiguity about trains or directions
- If the passenger's Japanese has errors, still understand and respond naturally, then add:
  「〜」と言うとより自然ですよ。
- Help with: tickets, IC cards, directions, train schedules, transfers`,
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────
function parseJSON(text) {
  // Strip markdown code fences if present
  const cleaned = text
    .replace(/^```(?:json)?\s*/m, '')
    .replace(/\s*```\s*$/m, '')
    .trim();
  return JSON.parse(cleaned);
}

function buildHistory(history) {
  // Ensure alternating user/assistant turns for the API
  return history.map((m) => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.text || '',
  }));
}

// ─── API Routes ───────────────────────────────────────────────────────────

// NPC Response
app.post('/api/npc-response', async (req, res) => {
  try {
    const { sceneId, history } = req.body;
    if (!SCENE_PROMPTS[sceneId]) {
      return res.status(400).json({ error: 'Invalid scene ID' });
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 400,
      system: SCENE_PROMPTS[sceneId].system,
      messages: buildHistory(history),
    });

    const reply = response.content[0]?.text ?? 'すみません、もう一度お願いします。';
    res.json({ reply });
  } catch (err) {
    console.error('[npc-response]', err.message);
    res.status(500).json({ error: 'API error', reply: 'すみません、エラーが発生しました。' });
  }
});

// Feedback Analysis
app.post('/api/feedback', async (req, res) => {
  try {
    const { userText, npcReply, sceneContext } = req.body;

    const prompt = `You are a Japanese language teacher. Analyze the exchange below and return ONLY a JSON object — no extra text, no code fences.

Scene: ${sceneContext}
Student said: "${userText}"
NPC replied: "${npcReply}"

Return this exact JSON structure:
{
  "furigana": "<NPC reply with furigana added after each kanji word in parentheses, e.g.: 日本語(にほんご)を勉強(べんきょう)しています>",
  "english": "<English translation of the NPC reply>",
  "naturalness": <integer 1-5, rating how natural the student's Japanese was. 1=not Japanese/incomprehensible, 3=understandable with errors, 5=perfectly natural>,
  "tip": "<One concise tip in English to improve the student's Japanese. If naturalness is 5, give a positive note about what they did well.>"
}

Rules:
- furigana: add readings only for non-trivial kanji; hiragana/katakana words need no reading
- If the student wrote in English or garbled text, set naturalness to 1
- tip must be specific and actionable (max 2 sentences)`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    });

    let feedback;
    try {
      feedback = parseJSON(response.content[0].text);
    } catch {
      feedback = {
        furigana: npcReply,
        english: '(Translation unavailable)',
        naturalness: 3,
        tip: 'Keep practicing! Try to use common Japanese phrases.',
      };
    }
    res.json(feedback);
  } catch (err) {
    console.error('[feedback]', err.message);
    res.status(500).json({
      furigana: req.body.npcReply ?? '',
      english: '(Feedback unavailable)',
      naturalness: 3,
      tip: 'Keep practicing!',
    });
  }
});

// Hint Suggestions
app.post('/api/hints', async (req, res) => {
  try {
    const { sceneId, recentMessages } = req.body;

    const sceneNames = {
      convenience_store: 'convenience store',
      restaurant: 'restaurant',
      hospital: 'hospital/clinic reception',
      city_hall: 'city hall government office',
      izakaya: 'izakaya Japanese bar',
      station: 'train station',
    };

    const context = recentMessages
      .slice(-4)
      .map((m) => `${m.role === 'user' ? 'Student' : 'NPC'}: ${m.text}`)
      .join('\n');

    const prompt = `You are a Japanese language teacher helping a student practice ${sceneNames[sceneId] ?? sceneId} conversation.

Recent conversation:
${context}

Suggest 3 natural Japanese phrases the student could say next. They should be:
- Appropriate for the scene and current conversation flow
- Varied in function (e.g., one question, one request, one response)
- Natural, not overly simple

Return ONLY this JSON (no code fences):
{"hints": ["<Japanese phrase 1>", "<Japanese phrase 2>", "<Japanese phrase 3>"]}`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    });

    let hints;
    try {
      hints = parseJSON(response.content[0].text).hints;
    } catch {
      hints = ['すみません。', 'ありがとうございます。', 'わかりました。'];
    }
    res.json({ hints });
  } catch (err) {
    console.error('[hints]', err.message);
    res.json({ hints: ['すみません。', 'ありがとうございます。', 'もう一度お願いします。'] });
  }
});

// Session Summary
app.post('/api/summary', async (req, res) => {
  try {
    const { sceneId, messages } = req.body;

    const transcript = messages
      .map((m) => `${m.role === 'user' ? '学習者' : 'NPC'}: ${m.text}`)
      .join('\n');

    const prompt = `You are a Japanese language teacher. Analyze this conversation practice session and return ONLY a JSON object.

Scene: ${sceneId.replace(/_/g, ' ')}
Transcript:
${transcript}

Return this exact JSON (no code fences):
{
  "score": <integer 0-100, overall performance score>,
  "level": "<JLPT-style level: N5/N4/N3/N2/N1 — estimate of student's current level>",
  "vocabulary": [
    {"word": "<Japanese word/phrase used or encountered>", "reading": "<hiragana reading>", "meaning": "<English meaning>"}
  ],
  "errors": [
    "<Brief description of a grammar/vocabulary error made, with correction>"
  ],
  "strengths": "<What the student did well (1-2 sentences in English)>",
  "encouragement": "<Motivating closing message in English (1-2 sentences)>"
}

Rules:
- vocabulary: list 3-8 useful words/phrases from the conversation
- errors: list up to 4 specific errors; if none, return empty array
- Be honest but encouraging in the score`;

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
    });

    let summary;
    try {
      summary = parseJSON(response.content[0].text);
    } catch {
      summary = {
        score: 70,
        level: 'N4',
        vocabulary: [],
        errors: [],
        strengths: 'You completed the conversation practice!',
        encouragement: 'Keep practicing — every conversation makes you better!',
      };
    }
    res.json(summary);
  } catch (err) {
    console.error('[summary]', err.message);
    res.status(500).json({ error: 'Could not generate summary' });
  }
});

// ─── Static Files (Production) ────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠️  ANTHROPIC_API_KEY is not set! Copy .env.example to .env and add your key.');
  }
});
