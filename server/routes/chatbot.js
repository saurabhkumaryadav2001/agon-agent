const express = require('express');
const router = express.Router();
const multer = require('multer');
const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

// Initialize AI: prefer Gemini (FREE), then DeepSeek, then OpenAI
const useGemini = !!process.env.GEMINI_API_KEY;
const useDeepSeek = !useGemini && !!process.env.DEEPSEEK_API_KEY;
const useOpenAI = !useGemini && !useDeepSeek && !!process.env.OPENAI_API_KEY;

const genAI = useGemini ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const aiClient = useDeepSeek
  ? new OpenAI({ apiKey: process.env.DEEPSEEK_API_KEY, baseURL: 'https://api.deepseek.com' })
  : useOpenAI
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

const aiModel = useDeepSeek ? 'deepseek-chat' : 'gpt-4o-mini';

// Gemini model (set GEMINI_MODEL in .env to try: gemini-2.0-flash, gemini-1.5-flash-8b, gemini-2.5-flash-lite)
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

// Retry helper for 429 rate limits
async function withRetry(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      const is429 = err?.message?.includes('429') || err?.message?.includes('quota') || err?.message?.includes('Too Many Requests');
      if (is429 && i < maxRetries - 1) {
        const delay = Math.min(3000 * (i + 1), 5000);
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads/chatbot');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `chat-${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Chat history storage (in production, use MongoDB)
const chatHistory = new Map();

// Require AI for chatbot (Gemini, DeepSeek, or OpenAI)
const requireAIClient = (req, res, next) => {
  if (!genAI && !aiClient) {
    return res.status(503).json({
      error: 'Chatbot unavailable',
      message: 'Add GEMINI_API_KEY (free) to server/.env - get key at https://aistudio.google.com/apikey',
    });
  }
  next();
};

const SYSTEM_PROMPT = `You are a helpful AI assistant for Grow Educators, an educational platform. Answer any question the user asks - whether academic, general knowledge, or practical.

For academic questions (Physics, Chemistry, Math, Biology, etc.):
- Give accurate, detailed explanations with examples
- Solve problems step-by-step
- Use clear headings, bullet points, and formulas in code blocks when relevant

For general questions:
- Provide accurate, helpful answers
- Be concise when appropriate, detailed when needed

Be encouraging and educational. If unsure, say so and suggest where to find more information. Do not refuse to answer valid questions - respond helpfully to everything asked.`;

// Text chat endpoint
router.post('/chat', requireAIClient, async (req, res) => {
  try {
    const { message, sessionId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let aiResponse;

    if (useGemini) {
      // Gemini API (with retry for 429 rate limits)
      const model = genAI.getGenerativeModel({ model: GEMINI_MODEL, systemInstruction: SYSTEM_PROMPT });
      const hist = chatHistory.get(sessionId) || [];
      const geminiHistory = hist
        .filter(m => m.role !== 'system')
        .slice(-18)
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }));
      if (!chatHistory.has(sessionId)) chatHistory.set(sessionId, []);
      chatHistory.get(sessionId).push({ role: 'user', content: message });

      aiResponse = await withRetry(async () => {
        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message);
        return result.response.text();
      });
    } else {
      // OpenAI / DeepSeek API
      if (!chatHistory.has(sessionId)) {
        chatHistory.set(sessionId, [{ role: 'system', content: SYSTEM_PROMPT }]);
      }
      const messages = chatHistory.get(sessionId);
      messages.push({ role: 'user', content: message });

      const completion = await aiClient.chat.completions.create({
        model: aiModel,
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
      });
      aiResponse = completion.choices[0].message.content;
    }

    const messages = chatHistory.get(sessionId);
    
    // Save assistant response to history
    messages.push({ role: 'assistant', content: aiResponse });
    
    // Keep only last 20 messages to prevent token overflow
    if (messages.length > 20) {
      chatHistory.set(sessionId, [messages[0], ...messages.slice(-19)]);
    }

    res.json({
      response: aiResponse,
      sessionId
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ 
      error: 'Failed to get AI response',
      message: error.message 
    });
  }
});

// Image analysis endpoint
router.post('/analyze-image', requireAIClient, upload.single('image'), async (req, res) => {
  try {
    const { message = 'What is in this image?', sessionId = 'default' } = req.body;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ error: 'Image is required' });
    }

    // Convert image to base64
    const imagePath = imageFile.path;
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const dataUri = `data:${imageFile.mimetype};base64,${base64Image}`;

    // Vision: use Gemini (has native vision) or OpenAI
    let aiResponse;
    if (useGemini) {
      const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
      aiResponse = await withRetry(async () => {
        const result = await model.generateContent([
          { text: `You are an AI Study Assistant. Analyze this image and answer: ${message}` },
          { inlineData: { mimeType: imageFile.mimetype, data: base64Image } },
        ]);
        return result.response.text();
      });
    } else {
      const visionClient = process.env.OPENAI_API_KEY
        ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
        : aiClient;
      const completion = await visionClient.chat.completions.create({
        model: process.env.OPENAI_API_KEY ? 'gpt-4o-mini' : aiModel,
      messages: [
        {
          role: 'system',
          content: `You are an AI Study Assistant that can analyze images of academic problems.
When shown an image of a math problem, physics question, chemistry equation, or any academic content:
1. Identify what the problem is asking
2. Provide a step-by-step solution
3. Explain the concepts involved
4. Suggest similar practice problems
5. Be encouraging and educational in your tone`
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: message },
            {
              type: 'image_url',
              image_url: {
                url: dataUri,
              },
            },
          ],
        },
      ],
      max_tokens: 1500,
      });
      aiResponse = completion.choices[0].message.content;
    }

    // Clean up uploaded file
    fs.unlinkSync(imagePath);

    res.json({
      response: aiResponse,
      sessionId
    });

  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze image',
      message: error.message 
    });
  }
});

// Voice-to-text endpoint (using Whisper)
router.post('/transcribe', requireAIClient, upload.single('audio'), async (req, res) => {
  try {
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const whisperClient = process.env.OPENAI_API_KEY
      ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      : aiClient;
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'Voice requires OPENAI_API_KEY for Whisper' });
    }
    const transcription = await whisperClient.audio.transcriptions.create({
      file: fs.createReadStream(audioFile.path),
      model: 'whisper-1',
    });

    // Clean up uploaded file
    fs.unlinkSync(audioFile.path);

    res.json({
      text: transcription.text
    });

  } catch (error) {
    console.error('Transcription error:', error);
    res.status(500).json({ 
      error: 'Failed to transcribe audio',
      message: error.message 
    });
  }
});

// Text-to-speech endpoint
router.post('/speak', requireAIClient, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const ttsClient = process.env.OPENAI_API_KEY
      ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      : null;
    if (!ttsClient) {
      return res.status(503).json({ error: 'Text-to-speech requires OPENAI_API_KEY' });
    }
    const mp3 = await ttsClient.audio.speech.create({
      model: 'tts-1',
      voice: 'alloy',
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    
    res.set('Content-Type', 'audio/mpeg');
    res.send(buffer);

  } catch (error) {
    console.error('Text-to-speech error:', error);
    res.status(500).json({ 
      error: 'Failed to generate speech',
      message: error.message 
    });
  }
});

// Get chat history
router.get('/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const history = chatHistory.get(sessionId) || [];
  res.json({ history: history.slice(1) }); // Exclude system message
});

// Clear chat history
router.delete('/history/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  chatHistory.delete(sessionId);
  res.json({ message: 'Chat history cleared' });
});

module.exports = router;
