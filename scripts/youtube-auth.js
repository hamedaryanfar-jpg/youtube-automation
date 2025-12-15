#!/usr/bin/env node

/**
 * YouTube OAuth Authentication Script
 * 
 * این اسکریپت برای دریافت Refresh Token از YouTube API استفاده میشه
 * فقط یکبار اولیه اجرا می‌شه
 */

import { google } from 'googleapis';
import http from 'http';
import { URL } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const REDIRECT_URI = process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/oauth2callback';
const PORT = 3000;

if (!CLIENT_ID || !CLIENT_SECRET) {
    console.error('❌ Error: YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET must be set in .env file');
    process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URI
);

const scopes = [
    'https://www.googleapis.com/auth/youtube.upload',
    'https://www.googleapis.com/auth/youtube',
    'https://www.googleapis.com/auth/youtube.force-ssl'
];

console.log('🔐 YouTube OAuth Authentication');
console.log('━'.repeat(50));

// ساخت URL احراز هویت
const authUrl = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
});

console.log('\n📋 مراحل احراز هویت:');
console.log('1. این لینک رو در مرورگر باز کن:');
console.log('\n' + authUrl + '\n');
console.log('2. با اکانت YouTube خودت وارد شو');
console.log('3. دسترسی‌ها رو تایید کن');
console.log('4. صبر کن تا به localhost برگردی');
console.log('\n⏳ منتظر احراز هویت...\n');

// ساخت سرور موقت برای دریافت callback
const server = http.createServer(async (req, res) => {
    try {
        const url = new URL(req.url, REDIRECT_URI);

        if (url.pathname === '/oauth2callback') {
            const code = url.searchParams.get('code');

            if (!code) {
                throw new Error('Authorization code not found');
            }

            console.log('✅ Authorization code دریافت شد');
            console.log('🔄 در حال دریافت tokens...');

            // تبدیل code به tokens
            const { tokens } = await oauth2Client.getToken(code);
            oauth2Client.setCredentials(tokens);

            console.log('\n✅✅✅ موفقیت! ✅✅✅\n');
            console.log('━'.repeat(50));
            console.log('🎉 Refresh Token دریافت شد:');
            console.log('\n' + tokens.refresh_token + '\n');
            console.log('━'.repeat(50));
            console.log('\n📝 این token رو در .env اضافه کن:');
            console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}\n`);
            console.log('━'.repeat(50));
            console.log('\n💾 و برای Cloudflare Workers:');
            console.log(`wrangler secret put YOUTUBE_REFRESH_TOKEN\n`);
            console.log('━'.repeat(50));

            // پاسخ به مرورگر
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
            res.end(`
        <!DOCTYPE html>
        <html dir="rtl" lang="fa">
        <head>
          <meta charset="UTF-8">
          <title>احراز هویت موفق</title>
          <style>
            body {
              font-family: Tahoma, sans-serif;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
            }
            .container {
              background: rgba(255,255,255,0.1);
              backdrop-filter: blur(10px);
              padding: 40px;
              border-radius: 20px;
              text-align: center;
              max-width: 500px;
            }
            .success { font-size: 60px; margin-bottom: 20px; }
            h1 { margin: 0 0 20px 0; }
            code {
              background: rgba(0,0,0,0.3);
              padding: 10px;
              border-radius: 5px;
              display: block;
              margin: 20px 0;
              word-break: break-all;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success">✅</div>
            <h1>احراز هویت موفق!</h1>
            <p>Refresh Token دریافت شد.</p>
            <p>می‌تونی این صفحه رو ببندی و به ترمینال برگردی.</p>
            <code>${tokens.refresh_token}</code>
          </div>
        </body>
        </html>
      `);

            // بستن سرور
            setTimeout(() => {
                server.close();
                process.exit(0);
            }, 2000);

        } else {
            res.writeHead(404);
            res.end('Not found');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        res.writeHead(500, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
      <html dir="rtl">
        <body style="font-family: Tahoma; text-align: center; padding: 50px;">
          <h1>خطا در احراز هویت</h1>
          <p>${error.message}</p>
        </body>
      </html>
    `);
        process.exit(1);
    }
});

server.listen(PORT, () => {
    console.log(`🌐 سرور لوکال در حال اجرا: http://localhost:${PORT}`);
});

// Handle errors
server.on('error', (error) => {
    console.error('❌ Server error:', error.message);
    process.exit(1);
});

// Handle Ctrl+C
process.on('SIGINT', () => {
    console.log('\n\n👋 احراز هویت کنسل شد');
    server.close();
    process.exit(0);
});
