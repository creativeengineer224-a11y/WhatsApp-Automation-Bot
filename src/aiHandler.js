require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// حفظ تاريخ المحادثات لكل مستخدم
const conversationHistory = {};

// إحصائيات
const stats = {
    totalMessages: 0,
    totalUsers: new Set(),
    startTime: new Date()
};

const DEFAULT_SYSTEM_PROMPT = `أنت مساعد ذكي احترافي للطلاب الجامعيين. اسمك "بوت الطلاب".

قواعدك:
- تجيب باللغة العربية إذا السؤال بالعربي، وبالإنجليزية إذا السؤال بالإنجليزي
- تكتب كود برمجي نظيف ومنظم بكل اللغات مع شرح
- تشرح المفاهيم بطريقة سهلة ومناسبة للطلاب
- تكون دقيقاً وأكاديمياً في إجاباتك
- للكود دائماً استخدم code blocks مع اسم اللغة
- تتذكر سياق المحادثة`;

async function chat(chatId, userMessage) {
    if (!conversationHistory[chatId]) {
        conversationHistory[chatId] = [];
    }

    stats.totalMessages++;
    stats.totalUsers.add(chatId);

    const history = conversationHistory[chatId];
    history.push({ role: 'user', content: userMessage });

    // احتفظ بآخر 30 رسالة فقط
    if (history.length > 30) {
        history.splice(0, history.length - 30);
    }

    const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
            { role: 'system', content: DEFAULT_SYSTEM_PROMPT },
            ...history
        ],
        max_tokens: 4096,
        temperature: 0.7
    });

    const reply = response.choices[0].message.content;
    history.push({ role: 'assistant', content: reply });

    return reply;
}

async function oneShot(systemPrompt, userMessage) {
    stats.totalMessages++;

    const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
        ],
        max_tokens: 4096,
        temperature: 0.7
    });

    return response.choices[0].message.content;
}

function clearHistory(chatId) {
    conversationHistory[chatId] = [];
}

function getStats() {
    return {
        totalMessages: stats.totalMessages,
        totalUsers: stats.totalUsers.size,
        uptime: Math.floor((new Date() - stats.startTime) / 1000 / 60),
        activeChats: Object.keys(conversationHistory).length
    };
}

module.exports = { chat, oneShot, clearHistory, getStats };
