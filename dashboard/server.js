const express = require('express');
const cors = require('cors');
const path = require('path');
const { getStats } = require('../src/aiHandler');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let botState = {
    status: 'starting',
    phone: null,
    qr: null,
    startTime: new Date().toISOString()
};

function updateQR(qr) {
    botState.qr = qr;
    botState.status = 'waiting_qr';
}

function updateStatus(status, phone = null) {
    botState.status = status;
    if (phone) botState.phone = phone;
    if (status === 'ready') botState.qr = null;
}

// API للداشبورد
app.get('/api/status', (req, res) => {
    res.json({
        ...botState,
        stats: getStats()
    });
});

function start() {
    const port = process.env.DASHBOARD_PORT || 3000;
    const server = app.listen(port, () => {
        console.log(`📊 الداشبورد شغال على: http://localhost:${port}`);
    });
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`⚠️ البورت ${port} مشغول - الداشبورد مو شغال، البوت يشتغل عادي`);
        }
    });
}

module.exports = { start, updateQR, updateStatus };
