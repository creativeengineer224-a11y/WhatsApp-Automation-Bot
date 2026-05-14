const { oneShot } = require('../aiHandler');

async function generate(input) {
    const numberMatch = input.match(/(\d+)/);
    const count = numberMatch ? parseInt(numberMatch[1]) : 10;
    const topic = input.replace(/\d+\s*(أسئلة|سؤال|questions?|اسئله)?/gi, '').trim() || input;

    return await oneShot(
        `أنت أستاذ جامعي متخصص في إعداد أسئلة الامتحانات. تصنع أسئلة صح وخطأ دقيقة وتعليمية.`,
        `اصنع ${count} سؤال صح وخطأ (True/False) عن موضوع: "${topic}"

استخدم هذا التنسيق:

━━━━━━━━━━━━━━━━━━━━
✅❌ *أسئلة صح وخطأ - ${topic}*
━━━━━━━━━━━━━━━━━━━━

*1.* [الجملة]
→ ✅ *صح* / ❌ *خطأ*
📌 *التوضيح:* [شرح قصير]

[كرر لكل سؤال]

━━━━━━━━━━━━━━━━━━━━
✨ انتهت الأسئلة | بالتوفيق!`
    );
}

module.exports = { generate };
