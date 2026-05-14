require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const messageRouter = require('./src/messageRouter');
const { getStats } = require('./src/aiHandler');
const dashboardServer = require('./dashboard/server');

// تشغيل الداشبورد
dashboardServer.start();

// إعداد العميل
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'student-bot' }),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--disable-gpu'
        ]
    }
});

// QR Code للمسح
client.on('qr', (qr) => {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📱 امسح الكود بواتساب:');
    console.log('   واتساب → ثلاث نقاط → الأجهزة المرتبطة → ربط جهاز');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    qrcode.generate(qr, { small: true });
    // تحديث الداشبورد
    dashboardServer.updateQR(qr);
});

client.on('authenticated', () => {
    console.log('✅ تم المصادقة بنجاح!');
    dashboardServer.updateStatus('authenticated');
});

client.on('ready', () => {
    const info = client.info;
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🤖 البوت شغال!');
    console.log(`📱 الرقم: ${info?.wid?.user || 'غير معروف'}`);
    console.log(`📊 الداشبورد: http://localhost:${process.env.DASHBOARD_PORT || 3000}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    dashboardServer.updateStatus('ready', info?.wid?.user);
});

client.on('disconnected', (reason) => {
    console.log('❌ البوت انقطع:', reason);
    dashboardServer.updateStatus('disconnected');
});

// معالجة الرسائل
client.on('message', async (message) => {
    await messageRouter.handle(message, client);
});

// إحصائيات كل 5 دقائق
setInterval(() => {
    const s = getStats();
    console.log(`📊 Stats: ${s.totalMessages} رسالة | ${s.totalUsers} مستخدم | ${s.uptime} دقيقة شغال`);
}, 5 * 60 * 1000);

// تشغيل البوت
console.log('🚀 جاري تشغيل البوت...');
client.initialize().catch(err => {
    console.error('❌ فشل التشغيل:', err.message);
    process.exit(1);
});

// إغلاق نظيف
process.on('SIGINT', async () => {
    console.log('\n👋 إغلاق البوت...');
    await client.destroy();
    process.exit(0);
});
