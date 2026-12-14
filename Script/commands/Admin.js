const fs = require("fs-extra");
const moment = require("moment-timezone");

module.exports.config = {
  name: "admin",
  version: "2.3.0",
  hasPermssion: 0,
  credits: "乛 M𝆠፝֟R ཐི༏ཋྀ Samiulꜛཐི༏ཋྀ࿐",
  description: "Show Owner Info as Text",
  commandCategory: "info",
  usages: "admin",
  cooldowns: 5
};

const COOLDOWN_TIME = 60 * 60 * 1000; // ১ ঘন্টা
const DELETE_AFTER = 60 * 1000; // ১ মিনিট
const CACHE_DIR = __dirname + "/cache";
const COOLDOWN_FILE = CACHE_DIR + "/admin_cooldown.json";

// A-Z, a-z, 0-9 -> Mathematical Bold
function bold(text) {
  return Array.from(text).map(ch => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D400 + (c - 65));
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D41A + (c - 97));
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7CE + (c - 48));
    return ch;
  }).join("");
}

// মেসেজ পাঠিয়ে ১ মিনিট পর ডিলিট করে
function sendAndDelete(api, event, body) {
  return api.sendMessage(
    body,
    event.threadID,
    (err, info) => {
      if (err || !info) return;
      setTimeout(() => api.unsendMessage(info.messageID), DELETE_AFTER);
    },
    event.messageID
  );
}

module.exports.run = async function ({ api, event }) {
  const userID = String(event.senderID);
  fs.ensureDirSync(CACHE_DIR);

  let cooldownData = {};
  try {
    cooldownData = fs.readJsonSync(COOLDOWN_FILE);
  } catch (e) {}

  const now = Date.now();
  const remaining = (cooldownData[userID] || 0) + COOLDOWN_TIME - now;

  if (remaining > 0) {
    const totalSec = Math.ceil(remaining / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return sendAndDelete(
      api,
      event,
      `⏳ ${min} মিনিট ${sec} সেকেন্ড পরে আবার চেষ্টা করো।`
    );
  }

  cooldownData[userID] = now;
  fs.writeJsonSync(COOLDOWN_FILE, cooldownData);

  const time = moment().tz("Asia/Dhaka").format("hh:mm:ss A • DD/MM/YYYY");

  const design = `👑 ${bold("KING_Samiul")} 👑
━━━━━━━━━━━━━━
👤 ${bold("IDENTITY")}
🧑 Name ➺ ${bold("Samiul")}
🎭 Nick ➺ ${bold("Samiul islam")}
🚹 Gender ➺ ${bold("MALE")}
🎂 Age ➺ ${bold("20+")}
🎈 Birthday ➺ ${bold("APRIL 23")}
🩸 Blood ➺ ${bold("O+")}
📏 Height ➺ ${bold('5"6')}
⚖️ Weight ➺ ${bold("53+")}
🕌 Religion ➺ ${bold("ISLAM")}
🏡 Address ➺ ${bold("Rajshahi")}
━━━━━━━━━━━━━━
💫 ${bold("ATTITUDE")}
😈 Attitude ➺ ${bold("KING")}
🎮 FreeFire ➺ ${bold("LOVER")}
📚 Study ➺ ${bold("OFF")}
💼 Work ➺ ${bold("CONTRACTION")}
❤️ Relation ➺ ${bold("SINGLE")}
━━━━━━━━━━━━━━
🌐 ${bold("CONTACT")}
📘 Messenger ➺ https://m.me/samiul.islam.258396?hash=AbY0lw1yLsdFA079&source=qr
📱 WhatsApp ➺ +8801788306506
📸 Instagram ➺ https://www.instagram.com/samiulislam8863?jplx=NWlybzQ3dXhhbHE1
🎵 TikTok ➺ https://www.tiktok.com/@userhz8vnsuvzz?_r=1&_t=ZS-9CD2e5V4LdH
✈️ Telegram ➺ t.me/Uyhhy2
📧 Email ➺ ******
━━━━━━━━━━━━━━
🕒 ${bold(time)}
👑 ${bold("POWERED BY SAMIUL")} 👑`;

  return sendAndDelete(api, event, design);
};
