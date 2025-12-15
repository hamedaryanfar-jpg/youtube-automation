# 🎬 YouTube Auto Video Generator

## ✅ پروژه آماده شد!

سیستم اتوماسیون کامل برای ساخت و آپلود ویدیوهای جوک فارسی به یوتیوب.

**🎉 با GitHub Actions - کاملاً رایگان!**

---

## 🚀 شروع سریع

### 1. نصب
```bash
npm install
```

### 2. تنظیم API Keys
```bash
cp .env.example .env
# ویرایش .env و اضافه کردن کلیدها
```

### 3. احراز هویت YouTube
```bash
npm run auth
```

### 4. تست
```bash
npm run test-joke
```

### 5. دیپلوی
```bash
npm run deploy
```

---

## 📚 راهنمای کامل

برای دیدن راهنمای کامل:
```bash
node scripts/setup-guide.js
```

### مستندات:
- **`GITHUB_ACTIONS_GUIDE.md`** - 🎉 راهنمای ساخت رایگان ویدیو (پیشنهادی!)
- `DEPLOYMENT.md` - راهنمای دیپلوی روی Cloudflare
- `VIDEO_RENDERING_GUIDE.js` - گزینه‌های دیگر video processing
- `PROJECT_STRUCTURE.md` - ساختار کامل پروژه

---

## ⚡ ویژگی‌ها

- ✅ تولید خودکار جوک با AI (رایگان - Gemini)
- ✅ ساخت ویدیوی 10 ثانیه‌ای (رایگان - GitHub Actions)
- ✅ آپلود به YouTube Shorts (رایگان - YouTube API)
- ✅ اجرای اتوماتیک هر ساعت (رایگان - Cloudflare Workers)
- ✅ مانیتورینگ و تاریخچه (رایگان - KV Storage)

**💰 هزینه کل: $0 (صفر!)** 🎊

---

## 🏗️ معماری

```
Cloudflare Worker (Cron: هر ساعت) - رایگان ✅
    ↓
Gemini AI (تولید جوک) - رایگان ✅
    ↓
GitHub Actions (ساخت ویدیو با FFmpeg) - رایگان ✅
    ↓
YouTube API (آپلود) - رایگان ✅
    ↓
KV Storage (تاریخچه) - رایگان ✅
```

**همه چیز 100% رایگان!** 🎉

---

## 📊 Endpoints

بعد از دیپلوی:

- `GET /` - داشبورد اصلی
- `GET /health` - وضعیت سرویس
- `GET /test` - اجرای دستی
- `GET /history` - تاریخچه آپلودها

---

## ⚠️ نکته مهم: Video Processing

Cloudflare Workers محدودیت CPU داره. برای ساخت واقعی ویدیو، یکی از این روش‌ها رو انتخاب کن:

### گزینه 1: Remotion Lambda (پیشنهادی)
```bash
npm install @remotion/lambda
# راهنما: https://www.remotion.dev/docs/lambda
```

### گزینه 2: Shotstack API
ثبت‌نام در https://shotstack.io و API key دریافت کن

### گزینه 3: سرویس شخصی
یه سرور ساده با FFmpeg ست‌آپ کن

---

## 💰 هزینه‌ها

### 🎉 راه رایگان (پیشنهادی):
- Cloudflare Workers: **رایگان** (100K req/day)
- Gemini AI: **رایگان**
- YouTube API: **رایگان** (محدود به quota)
- **GitHub Actions: رایگان** (2,000 دقیقه/ماه)
- Unsplash: **رایگان**

**جمع: $0/ماه** ✅

### راه‌های پولی (اختیاری):
- Shotstack: از $9/ماه
- Remotion Lambda: $5-10/ماه  
- VPS + FFmpeg: $5-7/ماه

---

## � TODO

- [ ] اضافه کردن موزیک پس‌زمینه
- [ ] بهینه‌سازی تولید thumbnail
- [ ] اضافه کردن انواع بیشتر جوک
- [ ] امکان تنظیم زمان‌بندی
- [ ] ارسال نوتیفیکیشن ایمیل

---

## 🤝 کمک

اگر سوالی داری یا مشکلی داشتی، به مستندات مراجعه کن یا issue باز کن.

---

**ساخته شده با ❤️ و AI**
