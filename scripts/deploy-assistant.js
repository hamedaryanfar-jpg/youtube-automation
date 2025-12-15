#!/usr/bin/env node

/**
 * دستیار دیپلوی - راهنمای گام‌به‌گام
 */

import { createInterface } from 'readline';
import { execSync } from 'child_process';
import fs from 'fs';

const rl = createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║       🚀 دستیار دیپلوی - YouTube Auto Video Generator       ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝

این دستیار کمکت می‌کنه که پروژه رو آماده کنی و deploy کنی.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`);

async function ask(question) {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
}

async function main() {
    console.log('⚙️  مرحله 1: بررسی وضعیت');
    console.log('━'.repeat(60));

    // چک کردن .env
    if (fs.existsSync('.env')) {
        console.log('✅ فایل .env موجود است');
    } else {
        console.log('❌ فایل .env موجود نیست');
        const create = await ask('\nمی‌خوای فایل .env رو بسازم? (y/n): ');
        if (create.toLowerCase() === 'y') {
            execSync('cp .env.example .env');
            console.log('✅ فایل .env ساخته شد');
        }
    }

    console.log('\n📝 مرحله 2: API Keys');
    console.log('━'.repeat(60));
    console.log('برای deploy نیاز به این API keys داری:\n');

    console.log('1️⃣  Gemini AI API Key (رایگان):');
    console.log('   https://makersuite.google.com/app/apikey\n');

    console.log('2️⃣  YouTube OAuth Credentials (رایگان):');
    console.log('   https://console.cloud.google.com/\n');

    console.log('3️⃣  GitHub Personal Access Token (رایگان):');
    console.log('   https://github.com/settings/tokens\n');

    console.log('4️⃣  Unsplash API Key (رایگان - اختیاری):');
    console.log('   https://unsplash.com/developers\n');

    const hasKeys = await ask('همه API keys رو گرفتی؟ (y/n): ');

    if (hasKeys.toLowerCase() !== 'y') {
        console.log('\n⏸️  لطفاً اول API keys رو بگیر و بعد برگرد.');
        console.log('راهنمای کامل رو ببین: cat DEPLOYMENT.md');
        process.exit(0);
    }

    console.log('\n✏️  مرحله 3: تنظیم .env');
    console.log('━'.repeat(60));
    console.log('فایل .env رو باز کن و API keys رو اضافه کن:');
    console.log('   code .env');
    console.log('\nیا:');
    console.log('   nano .env');

    const envDone = await ask('\n.env رو تنظیم کردی؟ (y/n): ');

    if (envDone.toLowerCase() !== 'y') {
        console.log('\n⏸️  لطفاً اول .env رو تنظیم کن.');
        process.exit(0);
    }

    console.log('\n🔐 مرحله 4: احراز هویت YouTube');
    console.log('━'.repeat(60));
    const doAuth = await ask('می‌خوای الان احراز هویت YouTube رو انجام بدم؟ (y/n): ');

    if (doAuth.toLowerCase() === 'y') {
        console.log('\n⏳ در حال اجرای احراز هویت...\n');
        try {
            execSync('npm run auth', { stdio: 'inherit' });
        } catch (error) {
            console.log('\n⚠️  احراز هویت کنسل شد یا با خطا مواجه شد.');
        }
    }

    console.log('\n☁️  مرحله 5: لاگین به Cloudflare');
    console.log('━'.repeat(60));
    const doLogin = await ask('می‌خوای الان به Cloudflare لاگین کنم؟ (y/n): ');

    if (doLogin.toLowerCase() === 'y') {
        console.log('\n⏳ در حال باز کردن مرورگر...\n');
        try {
            execSync('wrangler login', { stdio: 'inherit' });
            console.log('\n✅ لاگین موفق!');
        } catch (error) {
            console.log('\n❌ لاگین ناموفق.');
            process.exit(1);
        }
    }

    console.log('\n🗄️  مرحله 6: ساخت KV Namespace');
    console.log('━'.repeat(60));
    const createKV = await ask('می‌خوای KV namespace بسازم؟ (y/n): ');

    if (createKV.toLowerCase() === 'y') {
        console.log('\n⏳ ساخت KV namespace...\n');
        try {
            const result = execSync('wrangler kv:namespace create STORAGE', { encoding: 'utf-8' });
            console.log(result);

            console.log('\n⏳ ساخت Preview KV namespace...\n');
            const previewResult = execSync('wrangler kv:namespace create STORAGE --preview', { encoding: 'utf-8' });
            console.log(previewResult);

            console.log('\n⚠️  مهم: ID های بالا رو در wrangler.toml جایگزین کن!');

        } catch (error) {
            console.log('\n❌ خطا در ساخت KV namespace.');
        }
    }

    console.log('\n🔒 مرحله 7: تنظیم Secrets');
    console.log('━'.repeat(60));
    console.log('باید این secrets رو برای Cloudflare تنظیم کنی:\n');
    console.log('- GEMINI_API_KEY');
    console.log('- YOUTUBE_CLIENT_ID');
    console.log('- YOUTUBE_CLIENT_SECRET');
    console.log('- YOUTUBE_REFRESH_TOKEN');
    console.log('- GITHUB_TOKEN');
    console.log('- GITHUB_REPO');
    console.log('- UNSPLASH_ACCESS_KEY (اختیاری)');

    const setSecrets = await ask('\nمی‌خوای الان secrets رو تنظیم کنیم؟ (y/n): ');

    if (setSecrets.toLowerCase() === 'y') {
        console.log('\nبرای هر کدوم، مقدار رو وارد کن (Enter برای skip):');

        const secrets = [
            'GEMINI_API_KEY',
            'YOUTUBE_CLIENT_ID',
            'YOUTUBE_CLIENT_SECRET',
            'YOUTUBE_REFRESH_TOKEN',
            'GITHUB_TOKEN',
            'GITHUB_REPO',
            'UNSPLASH_ACCESS_KEY'
        ];

        for (const secret of secrets) {
            const setValue = await ask(`\n${secret} رو ست کنم؟ (y/n): `);
            if (setValue.toLowerCase() === 'y') {
                try {
                    execSync(`wrangler secret put ${secret}`, { stdio: 'inherit' });
                } catch (error) {
                    console.log(`❌ خطا در ست کردن ${secret}`);
                }
            }
        }
    }

    console.log('\n🚀 مرحله 8: Deploy!');
    console.log('━'.repeat(60));
    const doDeploy = await ask('همه چیز آماده‌ست. می‌خوای deploy کنم؟ (y/n): ');

    if (doDeploy.toLowerCase() === 'y') {
        console.log('\n⏳ در حال deploy...\n');
        try {
            execSync('wrangler deploy', { stdio: 'inherit' });
            console.log('\n╔══════════════════════════════════════════════════════════════╗');
            console.log('║                                                              ║');
            console.log('║           🎉 تبریک! Deploy موفقیت‌آمیز بود! 🎉              ║');
            console.log('║                                                              ║');
            console.log('╚══════════════════════════════════════════════════════════════╝');
            console.log('\nWorker شما الان فعال هست و هر ساعت یکبار ویدیو تولید می‌کنه!');
            console.log('\nبرای مشاهده لاگ‌ها:');
            console.log('  wrangler tail');
        } catch (error) {
            console.log('\n❌ Deploy ناموفق بود. خطاها رو چک کن.');
        }
    }

    console.log('\n━'.repeat(60));
    console.log('✅ کارها تمام شد!');
    console.log('━'.repeat(60));
    console.log('\nدستورات مفید:');
    console.log('  wrangler tail              # مشاهده لاگ‌های زنده');
    console.log('  npm run dev                # تست لوکال');
    console.log('  cat DEPLOYMENT.md          # راهنمای کامل');
    console.log('  cat GITHUB_ACTIONS_GUIDE.md # راهنمای GitHub Actions');
    console.log('\nموفق باشی! 🚀');

    rl.close();
}

main().catch(console.error);
