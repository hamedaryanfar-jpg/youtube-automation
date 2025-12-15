# 🚀 راهنمای کامل دیپلوی روی Cloudflare

این راهنما گام‌به‌گام نحوه دیپلوی پروژه روی Cloudflare Workers رو توضیح میده.

---

## 📋 پیش‌نیازها

- [ ] حساب Cloudflare (رایگان)
- [ ] Wrangler CLI نصب شده
- [ ] همه API keys آماده

---

## مرحله 1: نصب Wrangler

```bash
npm install -g wrangler
```

بررسی نصب:
```bash
wrangler --version
```

---

## مرحله 2: لاگین به Cloudflare

```bash
wrangler login
```

یه صفحه مرورگر باز میشه، لاگین کن و دسترسی رو تایید کن.

---

## مرحله 3: ایجاد KV Namespace

KV برای ذخیره تاریخچه و tokens استفاده میشه.

### 3.1 - ساخت Production KV:
```bash
wrangler kv:namespace create STORAGE
```

خروجی مثل این میده:
```
🌀 Creating namespace with title "youtube-auto-uploader-STORAGE"
✨ Success!
Add the following to your wrangler.toml:
[[kv_namespaces]]
binding = "STORAGE"
id = "abc123def456..."
```

### 3.2 - ساخت Preview KV (برای تست):
```bash
wrangler kv:namespace create STORAGE --preview
```

خروجی:
```
preview_id = "xyz789abc123..."
```

### 3.3 - آپدیت wrangler.toml:

فایل `wrangler.toml` رو باز کن و ID ها رو جایگزین کن:

```toml
[[kv_namespaces]]
binding = "STORAGE"
id = "abc123def456..."  # ID از مرحله 3.1
preview_id = "xyz789abc123..."  # ID از مرحله 3.2
```

---

## مرحله 4: ایجاد R2 Bucket (اختیاری)

اگر بخوای ویدیوها رو موقتاً ذخیره کنی:

```bash
wrangler r2 bucket create youtube-videos
```

---

## مرحله 5: تنظیم Secrets

همه API keys رو به عنوان secret اضافه کن:

```bash
# Gemini AI
wrangler secret put GEMINI_API_KEY
# وقتی پرسید، API key رو paste کن و Enter بزن

# YouTube OAuth
wrangler secret put YOUTUBE_CLIENT_ID
wrangler secret put YOUTUBE_CLIENT_SECRET
wrangler secret put YOUTUBE_REFRESH_TOKEN

# Unsplash (اختیاری)
wrangler secret put UNSPLASH_ACCESS_KEY

# Video Processing API (اگر داری)
wrangler secret put VIDEO_PROCESSING_API_KEY
```

لیست secrets فعلی:
```bash
wrangler secret list
```

---

## مرحله 6: تست لوکال

قبل از دیپلوی، حتماً تست کن:

```bash
npm run dev
```

باز کن:
- http://localhost:8787/health - چک سلامتی
- http://localhost:8787/test - تست کامل سیستم

---

## مرحله 7: دیپلوی اولیه

```bash
npm run deploy
```

یا:
```bash
wrangler deploy
```

خروجی مثل این خواهد بود:
```
✨ Built successfully!
🌀 Uploading...
✨ Deployment complete!
🌏 https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev
```

---

## مرحله 8: تست در Production

### 8.1 - Health Check:
```bash
curl https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev/health
```

### 8.2 - اجرای دستی:
```bash
curl https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev/test
```

### 8.3 - مشاهده تاریخچه:
```bash
curl https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev/history
```

---

## مرحله 9: تنظیم Cron Trigger

در `wrangler.toml` این رو داریم:
```toml
[triggers]
crons = ["0 * * * *"]  # هر ساعت
```

برای تغییر زمان‌بندی:
- هر 30 دقیقه: `"*/30 * * * *"`
- هر 2 ساعت: `"0 */2 * * *"`
- هر روز ساعت 9 صبح: `"0 9 * * *"`

بعد از تغییر، دوباره deploy کن.

---

## مرحله 10: مانیتورینگ

### 10.1 - مشاهده لاگ‌های زنده:
```bash
wrangler tail
```

### 10.2 - مشاهده در Dashboard:
1. برو به https://dash.cloudflare.com/
2. Workers & Pages
3. پیدا کردن `youtube-auto-uploader`
4. Metrics & Logs

### 10.3 - مشاهده Cron Schedules:
در Dashboard > Workers > Triggers

---

## مرحله 11: تنظیم Custom Domain (اختیاری)

اگه دامنه داری:

```bash
wrangler route add "videos.yourdomain.com/*" youtube-auto-uploader
```

یا در Dashboard > Workers > Triggers > Routes

---

## مرحله 12: بهینه‌سازی

### 12.1 - افزایش CPU Limit (پولی):
در wrangler.toml:
```toml
[limits]
cpu_ms = 50000  # به جای 10000
```

### 12.2 - تنظیم Concurrency:
```toml
[placement]
mode = "smart"
```

---

## 🔧 دستورات مفید

```bash
# مشاهده وضعیت
wrangler deployments list

# Rollback به نسخه قبل
wrangler rollback

# حذف worker
wrangler delete

# مشاهده metrics
wrangler metrics

# تست Cron (اجرای دستی)
wrangler cron trigger "0 * * * *"
```

---

## 📊 کوتا و محدودیت‌ها

### Cloudflare Workers (رایگان):
- ✅ 100,000 request/day
- ✅ 10ms CPU time per request
- ❌ محدودیت حافظه: 128MB

### YouTube API:
- ✅ 10,000 units/day
- ⚠️ هر آپلود: ~1,600 units
- 📊 یعنی روزی حدود 6 ویدیو

### KV Storage (رایگان):
- ✅ 100,000 read/day
- ✅ 1,000 write/day
- ✅ 1GB storage

---

## ⚠️ نکات مهم

1. **CPU Limit**: Workers نمی‌تونه video encoding کنه. حتماً از external service استفاده کن.

2. **Quota Management**: سیستم خودکار کوتای YouTube رو چک می‌کنه.

3. **Error Handling**: همه خطاها لاگ میشن و در KV ذخیره میشن.

4. **Security**: هیچوقت secrets رو commit نکن!

---

## 🆘 مشکلات رایج

### "KV namespace not found"
```bash
# دوباره namespace بساز و ID رو آپدیت کن
wrangler kv:namespace create STORAGE
```

### "Exceeded CPU limit"
این طبیعیه اگر video processing داخل worker انجام بدی.
از external API استفاده کن.

### "YouTube quota exceeded"
YouTube روزانه محدودیت داره. فردا دوباره reset میشه.

### "Secret not found"
```bash
# دوباره secret رو set کن
wrangler secret put SECRET_NAME
```

---

## ✅ چک‌لیست نهایی

قبل از production:

- [ ] همه secrets تنظیم شدن
- [ ] KV namespace ساخته شده
- [ ] Cron trigger فعال هست
- [ ] تست لوکال موفق بود
- [ ] تست production موفق بود
- [ ] YouTube authentication کار می‌کنه
- [ ] Video processing service آماده‌ست
- [ ] Monitoring ست‌آپ شده

---

## 🎉 تبریک!

Worker شما روی Cloudflare در حال اجراست و هر ساعت به صورت خودکار
ویدیوی جوک جدید میسازه و به یوتیوب آپلود می‌کنه! 🚀

---

**Worker URL:** https://youtube-auto-uploader.YOUR_SUBDOMAIN.workers.dev

**Dashboard:** https://dash.cloudflare.com/workers

**لاگ‌های زنده:** `wrangler tail`

---

موفق باشی! 🎬
