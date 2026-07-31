const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Telegram Bot Token ကို .env ထဲတွင် ထည့်ပါ
const BOT_TOKEN = process.env.BOT_TOKEN || "YOUR_TELEGRAM_BOT_TOKEN";

// Fake / Hack ခံရခြင်းမှ ကာကွယ်ရန် initData စစ်ဆေးသည့် Function
function verifyTelegramWebAppData(telegramInitData) {
    const urlParams = new URLSearchParams(telegramInitData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');

    // Data များကို Alphabetical order အတိုင်း စီခြင်း
    const paramsKV = [];
    for (const [key, value] of urlParams.entries()) {
        paramsKV.push(`${key}=${value}`);
    }
    paramsKV.sort();
    const dataCheckString = paramsKV.join('\n');

    // HMAC-SHA256 ဖြင့် Hash ပြန်ထုတ်ပြီး တိုက်စစ်ခြင်း
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    return calculatedHash === hash;
}

// In-Memory Database နမူနာ (အပြင်မှာ PostgreSQL သို့မဟုတ် MongoDB သုံးပါ)
const usersDB = {};

// Mining Tap API Endpoint
app.post('/api/tap', (req, res) => {
    const { initData, taps } = req.body;

    if (!initData || !verifyTelegramWebAppData(initData)) {
        return res.status(403).json({ success: false, message: 'Invalid Telegram Data!' });
    }

    const urlParams = new URLSearchParams(initData);
    const userJson = JSON.parse(urlParams.get('user'));
    const userId = userJson.id;

    // အလွန်အကျွန်း Tap လုပ်ခြင်းမှ ကာကွယ်ရန် Rate Limit စစ်ခြင်း (ဥပမာ- ၁ ကြိမ် ပို့လျှင် ၅၀ Tap ထက် မပိုရ)
    const tapCount = Math.min(Math.max(parseInt(taps) || 1, 1), 50);

    if (!usersDB[userId]) {
        usersDB[userId] = { id: userId, username: userJson.username, balance: 0 };
    }

    // Balance တိုးပေးခြင်း
    usersDB[userId].balance += tapCount;

    return res.json({
        success: true,
        balance: usersDB[userId].balance,
        added: tapCount
    });
});

app.listen(5000, () => console.log('Backend running on port 5000'));
