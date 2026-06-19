require('dotenv').config();

const TelegramBot = require('node-telegram-bot-api');
const mysql = require('mysql2/promise');

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN is not set');
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ChatBotTests',
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10
});

const bot = new TelegramBot(token, { polling: true });

function formatItem(item) {
  return `(${item.id}) - ${item.name}: ${item.desc}`;
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function getRandomItem() {
  const [rows] = await pool.query('SELECT id, name, `desc` FROM Items ORDER BY RAND() LIMIT 1');
  return rows[0] || null;
}

bot.onText(/^\/start$/, async (msg) => {
  await bot.sendMessage(msg.chat.id, 'Привет, октагон!');
});

bot.onText(/^\/help$/, async (msg) => {
  const text = [
    '/randomItem - случайный предмет',
    '/getItemByID 1 - предмет по ID',
    '/deleteItem 1 - удалить предмет по ID'
  ].join('\\n');

  await bot.sendMessage(msg.chat.id, text);
});

bot.onText(/^\/randomItem$/, async (msg) => {
  const item = await getRandomItem();
  await bot.sendMessage(msg.chat.id, item ? formatItem(item) : 'Ошибка');
});

bot.onText(/^\/getItemByID\s+(.+)$/, async (msg, match) => {
  const id = parseId(match[1]);

  if (!id) {
    await bot.sendMessage(msg.chat.id, 'Ошибка');
    return;
  }

  const [rows] = await pool.query('SELECT id, name, `desc` FROM Items WHERE id = ?', [id]);
  await bot.sendMessage(msg.chat.id, rows[0] ? formatItem(rows[0]) : 'Ошибка');
});

bot.onText(/^\/deleteItem\s+(.+)$/, async (msg, match) => {
  const id = parseId(match[1]);

  if (!id) {
    await bot.sendMessage(msg.chat.id, 'Ошибка');
    return;
  }

  const [rows] = await pool.query('SELECT id FROM Items WHERE id = ?', [id]);

  if (rows.length === 0) {
    await bot.sendMessage(msg.chat.id, 'Ошибка');
    return;
  }

  await pool.query('DELETE FROM Items WHERE id = ?', [id]);
  await bot.sendMessage(msg.chat.id, 'Удачно');
});

console.log('Telegram bot started');
