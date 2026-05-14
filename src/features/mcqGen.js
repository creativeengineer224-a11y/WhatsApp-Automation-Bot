const { oneShot } = require('../aiHandler');

async function generate(input) {
    const numberMatch = input.match(/(\d+)/);
    const count = numberMatch ? parseInt(numberMatch[1]) : 5;
    const topic = input.replace(/\d+\s*(أسئلة|سؤال|questions?|اسئله)?/gi, '').trim() || input;

    return await oneShot(
        `أنت أستاذ جامعي متخصص في إعداد أسئلة الامتحانات. تصنع أسئلة دقيقة وشاملة وتعليمية.`,
        `اصنع ${count} سؤال اختيار متعدد (MCQ) احترافي عن موضوع: "${topic}"

استخدم هذا التنسيق بالضبط:

━━━━━━━━━━━━━━━━━━━━
📝 *أسئلة MCQ - ${topic}*
━━━━━━━━━━━━━━━━━━━━

*السؤال 1:* [نص السؤال]
   أ) [خيار]
   ب) [خيار]
   ج) [خيار]
   د) [خيار]
✅ *الجواب:* [الحرف والخيار الصحيح]
💡 *السبب:* [شرح مختصر]

[كرر لكل سؤال]

━━━━━━━━━━━━━━━━━━━━
✨ انتهت الأسئلة | بالتوفيق!`
    );
}

module.exports = { generate };
