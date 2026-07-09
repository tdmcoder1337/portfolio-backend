import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function sendTelegramMessage(name, email, subject, message) {
  const botToken = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;
  console.log('BOT_TOKEN:', botToken ? 'topildi' : 'TOPI LMADI');
  console.log('CHAT_ID:', chatId ? chatId : 'TOPI LMADI');
  if (!botToken || !chatId) return;

  const text = `
📩 <b>Yangi xabar keldi!</b>

👤 <b>Ism:</b> ${name}
📧 <b>Email:</b> ${email}
📌 <b>Mavzu:</b> ${subject}
💬 <b>Xabar:</b>
${message}
  `.trim();

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
    const data = await res.json();
    console.log('Telegram javobi:', JSON.stringify(data));
  } catch (err) {
    console.error('Telegram error:', err);
  }
}

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  await sendTelegramMessage(name, email, subject, message);

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    try {
      const info = await transporter.sendMail({
        from: `"${name}" <${email}>`,
        to: process.env.CONTACT_EMAIL || 'contact@example.com',
        subject: subject,
        html: `
          <h3>New Contact Message</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      });
      console.log('Email sent:', info.messageId);
    } catch (error) {
      console.error('Email error:', error);
    }
  }

  res.json({ success: true, message: 'Xabaringiz yuborildi. Rahmat!' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('BOT_TOKEN env:', process.env.BOT_TOKEN ? 'mavjud' : 'MAVJUD EMAS');
    console.log('CHAT_ID env:', process.env.CHAT_ID ? process.env.CHAT_ID : 'MAVJUD EMAS');
  });
}

export default app;
