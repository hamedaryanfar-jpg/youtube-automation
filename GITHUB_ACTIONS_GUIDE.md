# 🎉 راهنمای استفاده از GitHub Actions (رایگان!)

این روش **کاملاً رایگان** برای ساخت ویدیو!

---

## 🎁 چرا GitHub Actions؟

### ✅ مزایا:
- **کاملاً رایگان**: 2,000 دقیقه/ماه (برای public repos)
- **کافی برای**: 2,000+ ویدیو در ماه!
- **قدرتمند**: FFmpeg، Python، Node.js همه نصب شده
- **راحت**: خودکار trigger میشه از Cloudflare Worker

### 📊 محاسبه:
- نیاز ما: 24 ویدیو/روز × 30 روز = **720 ویدیو/ماه**
- هر ویدیو: حدود **1 دقیقه** طول می‌کشه
- کل استفاده: **720 دقیقه/ماه**
- محدودیت رایگان: **2,000 دقیقه/ماه**
- **نتیجه: کاملاً کافیه! ✅**

---

## 🚀 راه‌اندازی (5 دقیقه)

### مرحله 1: ساخت Repository در GitHub

1. برو به GitHub.com
2. یه repository جدید بساز (مثلاً `youtube-automation`)
3. **مهم**: repository رو **Public** کن (برای استفاده رایگان)

### مرحله 2: آپلود کد پروژه

```bash
cd "/Users/hami/iCloud Drive (Archive)/Desktop/youtube"

# Initialize Git
git init
git add .
git commit -m "Initial commit"

# اتصال به GitHub
git remote add origin https://github.com/YOUR_USERNAME/youtube-automation.git
git branch -M main
git push -u origin main
```

### مرحله 3: ایجاد GitHub Personal Access Token

1. برو به: https://github.com/settings/tokens
2. "Generate new token" > "Classic"
3. انتخاب این دسترسی‌ها:
   - ✅ `repo` (full control)
   - ✅ `workflow` (update workflows)
4. کپی کردن token

### مرحله 4: تنظیم Secrets در GitHub

در repository خودت:

1. Settings > Secrets and variables > Actions
2. اضافه کردن این secrets:
   - `UNSPLASH_ACCESS_KEY` (اختیاری)
   - `WORKER_WEBHOOK_URL` (URL Worker Cloudflare)

### مرحله 5: تنظیم در Cloudflare Worker

در Cloudflare:

```bash
# اضافه کردن GitHub Token
wrangler secret put GITHUB_TOKEN
# وارد کردن token که ساختی

# اضافه کردن GitHub Repo
wrangler secret put GITHUB_REPO
# مثال: "username/youtube-automation"
```

### مرحله 6: فعال‌سازی GitHub Actions

در repository خودت:

1. برو به tab "Actions"
2. اگر غیرفعال بود، فعالش کن
3. منتظر بمون تا اولین workflow اجرا بشه

---

## 🧪 تست

### تست دستی GitHub Action:

1. برو به repository خودت در GitHub
2. Actions > Create Joke Video > Run workflow
3. وارد کردن:
   - **joke_text**: "این یک تست است! 😄"
   - **topic**: "funny"
4. کلیک روی "Run workflow"
5. منتظر بمون 1-2 دقیقه
6. ویدیو در Artifacts دانلود میشه!

### تست از Cloudflare Worker:

```bash
# تست لوکال
npm run dev

# در مرورگر:
http://localhost:8787/test
```

---

## 📁 ساختار فایل‌های GitHub Actions

```
.github/
├── workflows/
│   └── create-video.yml       # ⭐ Workflow اصلی
└── scripts/
    └── create-video.js        # اسکریپت ساخت ویدیو
```

---

## 🔍 نحوه کار:

### جریان کامل:

```
1. Cloudflare Worker (Cron: هر ساعت)
    ↓ تولید جوک
    ↓
2. Trigger GitHub Action
    ↓ درخواست Repository Dispatch
    ↓
3. GitHub Action شروع میشه
    ↓ نصب FFmpeg
    ↓ دانلود تصویر از Unsplash
    ↓ ساخت overlay متن فارسی
    ↓ رندر ویدیو با FFmpeg
    ↓ آپلود Artifact
    ↓
4. نوتیفیکیشن به Worker
    ↓
5. Worker دانلود و آپلود به YouTube
```

---

## 💰 مقایسه هزینه‌ها

| روش | هزینه ماهانه | ویدیو/ماه |
|-----|-------------|-----------|
| **GitHub Actions** | **رایگان! 🎉** | **2,000+** |
| Shotstack | $9-50 | 20-100 |
| Remotion Lambda | $5-15 | 700 |
| VPS + FFmpeg | $5-7 | نامحدود |

**نتیجه: GitHub Actions بهترین گزینه رایگان!**

---

## 📊 مانیتورینگ

### چک کردن استفاده از دقایق رایگان:

1. GitHub > Settings > Billing
2. مشاهده "Actions usage"
3. 2,000 دقیقه/ماه رایگان برای public repos

### مشاهده لاگ‌های Action:

1. Repository > Actions
2. کلیک روی workflow run
3. مشاهده لاگ‌های دقیق

---

## ⚠️ نکات مهم

### 1. Repository باید Public باشه
فقط public repos دقایق رایگان دارن!

### 2. Artifact Retention
Artifacts بعد از 1 روز پاک میشن (برای صرفه‌جویی فضا)

### 3. Concurrent Jobs
فقط 20 job همزمان (کافیه!)

### 4. Timeout
هر job حداکثر 6 ساعت (ما فقط 1-2 دقیقه نیاز داریم)

---

## 🐛 مشکلات رایج

### "Workflow not found"
- چک کن فایل `.github/workflows/create-video.yml` وجود داره
- چک کن Actions در repository فعال باشه

### "Unauthorized"
- GitHub Token رو چک کن
- دسترسی‌های token رو بررسی کن

### "Quota exceeded"
- چک کن به 2,000 دقیقه نرسیدی
- برو به Billing و usage رو ببین

### "Artifact not found"
- منتظر بمون تا workflow کامل بشه
- چک کن workflow موفق بوده (status = success)

---

## ✅ چک‌لیست

قبل از استفاده:

- [ ] Repository در GitHub ساخته شد
- [ ] Repository روی Public تنظیم شد
- [ ] کد پروژه push شد
- [ ] GitHub Token ساخته شد
- [ ] Secrets در GitHub ست شدن
- [ ] Secrets در Cloudflare ست شدن
- [ ] Actions در repository فعال شد
- [ ] تست دستی موفق بود

---

## 🎉 نتیجه

با GitHub Actions:
- ✅ **رایگان**
- ✅ **قدرتمند**
- ✅ **آسان**
- ✅ **قابل اعتماد**

الان سیستم کاملاً رایگان ویدیو می‌سازه! 🚀

---

**هزینه کل ماهانه: $0** (صفر!) 🎊

**ویدیو‌های قابل ساخت: 2,000+/ماه** ✨

---

موفق باشی! 🎬
