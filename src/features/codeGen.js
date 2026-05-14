const { oneShot } = require('../aiHandler');

async function generate(input) {
    // استخرج اللغة إذا ذُكرت
    const langPatterns = [
        'python', 'javascript', 'java', 'c\\+\\+', 'c#', 'php', 'sql',
        'html', 'css', 'react', 'node', 'typescript', 'kotlin', 'swift',
        'go', 'rust', 'matlab', 'r', 'assembly', 'بايثون', 'جافا'
    ];
    const langMatch = input.match(new RegExp(langPatterns.join('|'), 'i'));
    const lang = langMatch ? langMatch[0] : 'المناسبة';

    return await oneShot(
        `أنت مبرمج خبير ومعلم متمرس. تكتب كود نظيف ومنظم مع شرح واضح.
تستخدم أفضل الممارسات البرمجية. تعطي أمثلة عملية.`,
        `اكتب كود برمجي احترافي لـ: "${input}"

المطلوب:
1. 🎯 شرح مختصر للحل
2. 💻 الكود الكامل والجاهز للتشغيل (مع code block صريح)
3. 📖 شرح الكود سطراً سطراً للأجزاء المهمة
4. 🚀 مثال على الإخراج المتوقع
5. ⚡ نصائح لتحسين الكود إن وجدت

اجعل الكود واضحاً ومناسباً للمستوى الجامعي.`
    );
}

module.exports = { generate };
