const aiHandler = require('./aiHandler');
const fileHandler = require('./fileHandler');
const mcqGen = require('./features/mcqGen');
const tfGen = require('./features/tfGen');
const codeGen = require('./features/codeGen');
const reportGen = require('./features/reportGen');
const summaryGen = require('./features/summaryGen');

// تقسيم الرسائل الطويلة
async function sendLong(message, text) {
    const MAX = 4000;
    if (text.length <= MAX) {
        await message.reply(text);
        return;
    }
    const parts = [];
    let i = 0;
    while (i < text.length) {
        parts.push(text.slice(i, i + MAX));
        i += MAX;
    }
    for (let idx = 0; idx < parts.length; idx++) {
        const prefix = parts.length > 1 ? `📄 *[${idx + 1}/${parts.length}]*\n\n` : '';
        await message.reply(prefix + parts[idx]);
        if (idx < parts.length - 1) await new Promise(r => setTimeout(r, 1000));
    }
}

async function setTyping(message) {
    try {
        const chat = await message.getChat();
        await chat.sendStateTyping();
    } catch (_) {}
}

function getHelpMessage() {
    return `🤖 *بوت الطلاب الذكي* 🎓

━━━━━━━━━━━━━━━━━━━━
📚 *الأوامر المتاحة:*
━━━━━━━━━━━━━━━━━━━━

💬 *محادثة عادية*
فقط اكتب سؤالك وأجاوبك مباشرة!

━━━━━━━━━━━━━━━━━━━━

💻 */code [الوصف]*
كود برمجي بأي لغة
_مثال: /code برنامج حساب المعدل بلغة Python_

📝 */mcq [الموضوع] [عدد الأسئلة]*
أسئلة اختيار متعدد
_مثال: /mcq شبكات الحاسوب 10_

✅ */tf [الموضوع] [عدد]*
أسئلة صح وخطأ
_مثال: /tf قواعد البيانات 15_

📊 */report [الموضوع]*
تقرير أكاديمي شامل
_مثال: /report الذكاء الاصطناعي وتطبيقاته_

📄 *إرسال ملف (PDF/Word)*
تلخيص وتحليل تلقائي
_أرسل الملف مع كتابة طلبك في الوصف_

🗑️ */clear*
مسح تاريخ المحادثة

━━━━━━━━━━━━━━━━━━━━
_بالتوفيق في دراستك! 🌟_`;
}

async function handle(message, client) {
    try {
        const body = (message.body || '').trim();
        const chatId = message.from;

        // تجاهل الرسائل من البوت نفسه
        if (message.fromMe) return;

        // معالجة الملفات
        if (message.hasMedia) {
            await setTyping(message);
            const media = await message.downloadMedia();
            const extracted = await fileHandler.extract(media);

            if (!extracted) {
                await message.reply('❌ هذا النوع من الملفات غير مدعوم حالياً.\nأدعم: PDF, Word, TXT');
                return;
            }

            if (extracted.type === 'صورة') {
                const caption = message.caption || 'اشرح ما تراه في هذه الصورة';
                const response = await aiHandler.chat(chatId, caption);
                await sendLong(message, response);
                return;
            }

            if (!extracted.text || extracted.text.trim().length < 10) {
                await message.reply('❌ الملف فارغ أو لا يمكن قراءته');
                return;
            }

            const caption = message.caption || 'لخص هذا الملف وأعطني أهم النقاط والأسئلة المتوقعة';
            await message.reply(`✅ استلمت ملف ${extracted.type}... جاري التحليل ⏳`);
            const response = await summaryGen.summarize(extracted.text, caption);
            await sendLong(message, response);
            return;
        }

        if (!body) return;

        const lower = body.toLowerCase();

        // أوامر المساعدة
        if (['/help', '/مساعدة', '/start', '/ابدأ', 'help', 'مساعدة'].includes(lower)) {
            await message.reply(getHelpMessage());
            return;
        }

        // مسح التاريخ
        if (['/clear', '/مسح', '/reset'].includes(lower)) {
            aiHandler.clearHistory(chatId);
            await message.reply('✅ تم مسح تاريخ المحادثة. ابدأ محادثة جديدة!');
            return;
        }

        // توليد كود
        if (lower.startsWith('/code') || lower.startsWith('/كود')) {
            const input = body.replace(/^\/(code|كود)\s*/i, '').trim();
            if (!input) { await message.reply('❌ اكتب وصف الكود\nمثال: /code حلقة for بـ Python'); return; }
            await setTyping(message);
            await message.reply('💻 جاري كتابة الكود... ⏳');
            const response = await codeGen.generate(input);
            await sendLong(message, response);
            return;
        }

        // أسئلة MCQ
        if (lower.startsWith('/mcq') || lower.startsWith('/اسئلة') || lower.startsWith('/أسئلة')) {
            const input = body.replace(/^\/(mcq|اسئلة|أسئلة)\s*/i, '').trim();
            if (!input) { await message.reply('❌ اكتب الموضوع\nمثال: /mcq الخوارزميات 10'); return; }
            await setTyping(message);
            await message.reply('📝 جاري إعداد أسئلة MCQ... ⏳');
            const response = await mcqGen.generate(input);
            await sendLong(message, response);
            return;
        }

        // أسئلة صح وخطأ
        if (lower.startsWith('/tf') || lower.startsWith('/صح') || lower.startsWith('/صحخطأ')) {
            const input = body.replace(/^\/(tf|صح|صحخطأ)\s*/i, '').trim();
            if (!input) { await message.reply('❌ اكتب الموضوع\nمثال: /tf قواعد البيانات 10'); return; }
            await setTyping(message);
            await message.reply('✅ جاري إعداد أسئلة صح وخطأ... ⏳');
            const response = await tfGen.generate(input);
            await sendLong(message, response);
            return;
        }

        // تقرير
        if (lower.startsWith('/report') || lower.startsWith('/تقرير')) {
            const input = body.replace(/^\/(report|تقرير)\s*/i, '').trim();
            if (!input) { await message.reply('❌ اكتب موضوع التقرير\nمثال: /report الذكاء الاصطناعي'); return; }
            await setTyping(message);
            await message.reply('📊 جاري كتابة التقرير... قد يأخذ دقيقة ⏳');
            const response = await reportGen.generate(input);
            await sendLong(message, response);
            return;
        }

        // محادثة عادية (AI Chat)
        await setTyping(message);
        const response = await aiHandler.chat(chatId, body);
        await sendLong(message, response);

    } catch (error) {
        console.error('Router error:', error.message);
        await message.reply('❌ صار خطأ، حاول مرة ثانية بعد ثانية');
    }
}

module.exports = { handle };
