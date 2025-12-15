#!/usr/bin/env node

/**
 * راهنمای نصب و راه‌اندازی کامل
 */

console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║       🎬 YouTube Auto Video Generator - راهنمای نصب         ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

این پروژه یه سیستم کامل اتوماسیون برای ساخت و آپلود ویدیوهای جوک به یوتیوب است.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 مرحله 1: نصب Dependencies
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

اجرا کن:
  npm install

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔑 مرحله 2: دریافت API Keys
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

2.1 - Gemini AI API (رایگان)
────────────────────────────────────────
  1. برو به: https://makersuite.google.com/app/apikey
  2. "Get API Key" رو بزن
  3. کلید رو کپی کن

2.2 - YouTube Data API v3 (رایگان)
────────────────────────────────────────
  1. برو به: https://console.cloud.google.com/
  2. یک پروژه جدید بساز
  3. "APIs & Services" > "Enable APIs" > جستجوی "YouTube Data API v3"
  4. فعال کن
  5. "Credentials" > "Create Credentials" > "OAuth client ID"
  6. Application type: "Web application"
  7. Authorized redirect URIs: http://localhost:3000/oauth2callback
  8. Client ID و Client Secret رو ذخیره کن

2.3 - Unsplash API (رایگان - اختیاری)
────────────────────────────────────────
  1. برو به: https://unsplash.com/developers
  2. ثبت‌نام کن و یک Application بساز
  3. Access Key رو کپی کن

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚙️  مرحله 3: تنظیم Environment Variables
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

کپی کن:
  cp .env.example .env

ویرایش کن .env و کلیدها رو اضافه کن:
  
  GEMINI_API_KEY=your_gemini_api_key
  YOUTUBE_CLIENT_ID=your_client_id.apps.googleusercontent.com
  YOUTUBE_CLIENT_SECRET=your_client_secret
  UNSPLASH_ACCESS_KEY=your_unsplash_key (اختیاری)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔐 مرحله 4: احراز هویت YouTube
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

اجرا کن:
  npm run auth

مراحل:
  1. لینک احراز هویت رو در مرورگر باز کن
  2. با اکانت YouTube خودت وارد شو
  3. دسترسی‌ها رو تایید کن
  4. Refresh Token رو در .env اضافه کن

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🧪 مرحله 5: تست (قبل از دیپلوی)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

5.1 - تست تولید جوک:
  npm run test-joke

5.2 - تست کل سیستم:
  npm run dev
  سپس برو به: http://localhost:8787/test

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

☁️  مرحله 6: ساخت KV Namespace در Cloudflare
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

اجرا کن:
  wrangler login
  wrangler kv:namespace create STORAGE
  wrangler kv:namespace create STORAGE --preview

KV Namespace ID که میگیری رو در wrangler.toml جایگزین کن.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔒 مرحله 7: تنظیم Secrets در Cloudflare
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

اجرا کن:
  wrangler secret put GEMINI_API_KEY
  wrangler secret put YOUTUBE_CLIENT_ID
  wrangler secret put YOUTUBE_CLIENT_SECRET
  wrangler secret put YOUTUBE_REFRESH_TOKEN
  wrangler secret put UNSPLASH_ACCESS_KEY

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚀 مرحله 8: دیپلوی روی Cloudflare Workers
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

اجرا کن:
  npm run deploy

بعد از دیپلوی، Worker به صورت خودکار هر ساعت یکبار اجرا میشه!

URL Worker شما:
  https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📊 مرحله 9: مانیتورینگ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

مشاهده لاگ‌ها:
  wrangler tail

مشاهده تاریخچه آپلودها:
  https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev/history

تست دستی:
  https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev/test

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️  نکات مهم:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  • YouTube API Quota محدوده! روزی حدود 6 ویدیو می‌تونی آپلود کنی
  • Cloudflare Workers محدودیت CPU داره
  • برای video encoding باید از سرویس خارجی استفاده کنی:
    - Shotstack: https://shotstack.io/
    - Remotion: https://www.remotion.dev/
    - یا یه سرویس شخصی با FFmpeg

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 پیشنهاد: سرویس Video Processing
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

برای ساخت واقعی ویدیو، باید یکی از اینها رو ست‌آپ کنی:

1. Remotion Lambda (پیشنهادی):
   - https://www.remotion.dev/docs/lambda
   - کنترل کامل روی ویدیو
   - مناسب برای انیمیشن‌های پیچیده

2. Shotstack (ساده‌تر):
   - https://shotstack.io/
   - API ساده
   - قیمت معقول

3. سرویس شخصی:
   - یه EC2 instance با FFmpeg
   - هزینه کمتر، کنترل بیشتر

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🆘 مشکل داری؟
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

چک کن:
  1. همه API keys درست تنظیم شدن؟
  2. YouTube API فعال هست؟
  3. احراز هویت OAuth موفق بود؟
  4. KV Namespace ID درست هست؟
  5. Secrets در Cloudflare ست شدن؟

لاگ‌ها رو ببین:
  wrangler tail

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ همه چیز آماده‌ست!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

سیستم به صورت خودکار هر ساعت یه ویدیوی جوک جدید میسازه و
به یوتیوب آپلود می‌کنه! 🎉

موفق باشی! 🚀

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);
