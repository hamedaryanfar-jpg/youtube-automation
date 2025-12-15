# 📁 ساختار پروژه

```
youtube/
│
├── 📄 README.md                      # مستندات اصلی پروژه
├── 📄 DEPLOYMENT.md                  # راهنمای کامل دیپلوی
├── 📄 VIDEO_RENDERING_GUIDE.js       # راهنمای ساخت واقعی ویدیو
├── 📄 package.json                   # Dependencies و Scripts
├── 📄 wrangler.toml                  # تنظیمات Cloudflare Worker
├── 📄 .env.example                   # نمونه Environment Variables
├── 📄 .gitignore                     # فایل‌های ignored
│
├── 📁 src/                           # کد اصلی
│   ├── 📄 worker.js                  # ⭐ Worker اصلی + Cron Handler
│   ├── 📄 joke-generator.js          # تولید جوک با Gemini AI
│   ├── 📄 video-creator.js           # ساخت ویدیو
│   ├── 📄 youtube-uploader.js        # آپلود به YouTube
│   │
│   └── 📁 utils/                     # Utilities
│       ├── 📄 image-fetcher.js       # دریافت تصاویر از Unsplash
│       └── 📄 storage.js             # عملیات KV Storage
│
└── 📁 scripts/                       # اسکریپت‌های کمکی
    ├── 📄 youtube-auth.js            # احراز هویت YouTube OAuth
    ├── 📄 test-joke.js               # تست تولید جوک
    └── 📄 setup-guide.js             # راهنمای نصب و راه‌اندازی
```

---

## 📋 فایل‌های اصلی

### 1️⃣ `src/worker.js` 
**Worker اصلی Cloudflare**
- Cron handler (هر ساعت اجرا میشه)
- HTTP endpoints (/health, /test, /history)
- Error handling و logging
- ذخیره تاریخچه در KV

### 2️⃣ `src/joke-generator.js`
**تولید جوک با AI**
- استفاده از Gemini API
- جلوگیری از تکرار جوک‌ها
- استخراج topic برای تصویر
- Fallback jokes در صورت خطا

### 3️⃣ `src/video-creator.js`
**ساخت ویدیو**
- دریافت تصویر پس‌زمینه
- ایجاد HTML template
- Integration با APIs خارجی (Shotstack/Remotion)
- رندر ویدیوی 10 ثانیه‌ای

### 4️⃣ `src/youtube-uploader.js`
**آپلود به YouTube**
- OAuth2 authentication
- آپلود ویدیو با metadata
- تولید عنوان و تگ‌های SEO
- مدیریت API quota

### 5️⃣ `src/utils/image-fetcher.js`
**دریافت تصویر**
- جستجو در Unsplash
- Fallback images
- دانلود و Buffer conversion

### 6️⃣ `src/utils/storage.js`
**عملیات KV**
- ذخیره/دریافت داده
- مدیریت OAuth tokens
- پاکسازی داده‌های قدیمی

---

## 🛠️ Scripts

```json
{
  "dev": "wrangler dev",           // اجرای لوکال
  "deploy": "wrangler deploy",     // دیپلوی production
  "auth": "node scripts/youtube-auth.js",  // احراز هویت YouTube
  "test-joke": "node scripts/test-joke.js" // تست جوک‌ساز
}
```

---

## 🔑 Environment Variables

```bash
GEMINI_API_KEY              # کلید Gemini AI
YOUTUBE_CLIENT_ID           # OAuth Client ID
YOUTUBE_CLIENT_SECRET       # OAuth Client Secret
YOUTUBE_REFRESH_TOKEN       # Refresh Token (بعد از auth)
UNSPLASH_ACCESS_KEY         # کلید Unsplash (اختیاری)
VIDEO_PROCESSING_API_KEY    # کلید سرویس ویدیو (اختیاری)
```

---

## 📊 جریان اجرا (Execution Flow)

```
┌─────────────────────────────────────┐
│   Cloudflare Cron Trigger           │
│   (هر ساعت در دقیقه 0)               │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   worker.js: scheduled()             │
│   - شروع فرآیند                      │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   joke-generator.js                  │
│   - تولید جوک با Gemini              │
│   - استخراج topic                   │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   image-fetcher.js                   │
│   - دریافت تصویر از Unsplash         │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   video-creator.js                   │
│   - ایجاد HTML template              │
│   - فراخوانی API رندر                │
│   - دریافت URL ویدیو                │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   youtube-uploader.js                │
│   - OAuth authentication             │
│   - آپلود ویدیو                     │
│   - ست کردن metadata                │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   storage.js                         │
│   - ذخیره تاریخچه در KV              │
│   - ذخیره آمار                       │
└─────────────────────────────────────┘
```

---

## 🌐 API Endpoints

بعد از دیپلوی، این endpoints در دسترس خواهند بود:

| Endpoint | Method | توضیحات |
|----------|--------|---------|
| `/` | GET | داشبورد اصلی (HTML) |
| `/health` | GET | چک سلامتی سرویس |
| `/test` | GET | اجرای دستی (برای تست) |
| `/history` | GET | تاریخچه آپلودها (JSON) |

---

## 🔐 Security

- ✅ همه API keys در Cloudflare Secrets
- ✅ OAuth tokens رمزشده در KV
- ✅ هیچ credential در کد
- ✅ HTTPS only
- ✅ Rate limiting توسط Cloudflare

---

## 📈 Monitoring

### لاگ‌ها:
```bash
wrangler tail
```

### Metrics:
- Cloudflare Dashboard > Workers > youtube-auto-uploader
- آمار requests
- آمار errors
- CPU usage

### تاریخچه:
```bash
curl https://your-worker.workers.dev/history
```

---

## 💰 هزینه‌های تقریبی

| سرویس | رایگان | پولی (اختیاری) |
|-------|--------|----------------|
| Cloudflare Workers | 100K req/day | $5/month (بیشتر) |
| Gemini AI | ✅ رایگان | - |
| YouTube API | ✅ رایگان | - |
| Unsplash | ✅ رایگان | - |
| Shotstack | Trial | از $9/ماه |
| Remotion Lambda | - | حدود $5-10/ماه |

**جمع (با video processing):** حدود $10-20/ماه

---

## 🚀 مراحل بعدی

1. **راه‌اندازی اولیه:**
   - [ ] نصب dependencies: `npm install`
   - [ ] گرفتن API keys
   - [ ] تنظیم .env
   - [ ] احراز هویت YouTube: `npm run auth`

2. **تست:**
   - [ ] تست جوک: `npm run test-joke`
   - [ ] تست لوکال: `npm run dev`

3. **دیپلوی:**
   - [ ] ساخت KV namespace
   - [ ] تنظیم secrets
   - [ ] دیپلوی: `npm run deploy`

4. **بهینه‌سازی:**
   - [ ] تنظیم video processing API
   - [ ] تست cron trigger
   - [ ] مانیتورینگ لاگ‌ها

---

## 📞 پشتیبانی

برای سوالات و مشکلات:

1. چک کردن `DEPLOYMENT.md`
2. چک کردن `VIDEO_RENDERING_GUIDE.js`
3. اجرای `node scripts/setup-guide.js`
4. بررسی لاگ‌ها: `wrangler tail`

---

**نسخه:** 1.0.0  
**آخرین آپدیت:** 2025-12-15  
**وضعیت:** ✅ آماده برای دیپلوی
