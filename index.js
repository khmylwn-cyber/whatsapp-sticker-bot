const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

// סטטוס הבוט – אם true שולח סטיקרים, אם false לא שולח
let botActive = true;

// מי יכול להדליק/לכבות את הבוט (הוסף את עצמך כאן)
const authorizedUsers = [
    'pvh123',            // כיבוי
    'pvh',               // הפעלה
    '9725XXXXXXX@c.us'   // הכנס את המספר שלך בוואטסאפ
];

// מיפוי מילים/ביטויים לסטיקרים
const stickers = {
    'ווצאפ מתפוצץ': 'whatsapp_explode.webp',
    'שיחה מכבד': 'respected_chat.webp',
    'ההבדל ביני ובניך': 'between_us.webp',
    'צחוק': 'laughter.webp',
    'מצא את האות': 'find_the_letter.webp'
};

// קרדיט שיופיע אחרי הסטיקר
const creditText = 'סטיקרים בע"מ';

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('הבוט מחובר!');
});

// פונקציה לשליחת רשימת מילים והוראות
function sendStickerList(chatId) {
    let text = '📋 רשימת הסטיקרים הזמינים:\n\n';
    for (const key in stickers) {
        text += `- ${key}\n`;
    }
    text += `\nכדי לשלוח סטיקר, פשוט כתוב את המילה/ביטוי המתאים.\n`;
    text += `פקודות לניהול הבוט:\n`;
      client.sendMessage(chatId, text);
}

client.on('message', async message => {
    const sender = message.author || message.from; // מזהה מי שלח את ההודעה
    const body = message.body.toLowerCase().trim();

    // פקודות להדליק/לכבות את הבוט
    if (authorizedUsers.includes(sender)) {
        if (body === 'pvh123') {
            botActive = false;
            client.sendMessage(message.from, 'הבוט נכבה ❌');
            return;
        } else if (body === 'pvh') {
            botActive = true;
            client.sendMessage(message.from, 'הבוט הופעל ✅');
            return;
        }
    }

    // אם הבוט כבוי – לא שולח סטיקרים
    if (!botActive) return;

    // אם כתבו "רשימה" – שולח רשימת סטיקרים והוראות
    if (body === 'רשימה') {
        sendStickerList(message.from);
        return;
    }

    // שליחת סטיקר לפי מילים
    if (stickers[body]) {
        const media = MessageMedia.fromFilePath(`./${stickers[body]}`);
        client.sendMessage(message.from, media, { sendMediaAsSticker: true });
        client.sendMessage(message.from, creditText);
    }
});

client.initialize();
