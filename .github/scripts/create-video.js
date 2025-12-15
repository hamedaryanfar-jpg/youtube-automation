#!/usr/bin/env node

/**
 * ساخت ویدیو با FFmpeg در GitHub Actions
 * کاملاً رایگان! 🎉
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { createCanvas, registerFont } = require('canvas');

// دریافت متغیرها
const JOKE_TEXT = process.env.JOKE_TEXT || 'این یک جوک تستی است! 😄';
const TOPIC = process.env.TOPIC || 'funny';
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

const OUTPUT_DIR = 'output';
const VIDEO_FILE = path.join(OUTPUT_DIR, 'video.mp4');
const BACKGROUND_FILE = path.join(OUTPUT_DIR, 'background.jpg');
const OVERLAY_FILE = path.join(OUTPUT_DIR, 'text-overlay.png');

console.log('🎬 Starting video creation...');
console.log('━'.repeat(50));
console.log('Joke:', JOKE_TEXT);
console.log('Topic:', TOPIC);
console.log('━'.repeat(50));

// ایجاد پوشه output
if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function main() {
    try {
        // Step 1: دانلود تصویر پس‌زمینه
        console.log('\n📸 Step 1: Downloading background image...');
        await downloadBackgroundImage();

        // Step 2: ایجاد overlay متن
        console.log('\n✍️  Step 2: Creating text overlay...');
        await createTextOverlay();

        // Step 3: ساخت ویدیو با FFmpeg
        console.log('\n🎥 Step 3: Creating video with FFmpeg...');
        await createVideoWithFFmpeg();

        // Step 4: بررسی نتیجه
        console.log('\n✅ Step 4: Verifying output...');
        const stats = fs.statSync(VIDEO_FILE);
        console.log(`Video created successfully!`);
        console.log(`File size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
        console.log(`Location: ${VIDEO_FILE}`);

        console.log('\n━'.repeat(50));
        console.log('🎉 Video creation completed!');
        console.log('━'.repeat(50));

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

/**
 * دانلود تصویر پس‌زمینه از Unsplash
 */
async function downloadBackgroundImage() {
    try {
        let imageUrl;

        if (UNSPLASH_ACCESS_KEY) {
            // استفاده از Unsplash API
            const response = await axios.get('https://api.unsplash.com/photos/random', {
                params: {
                    query: `${TOPIC} colorful vibrant`,
                    orientation: 'portrait'
                },
                headers: {
                    'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`
                }
            });
            imageUrl = response.data.urls.regular;
        } else {
            // استفاده از Unsplash Source (بدون API key)
            imageUrl = `https://source.unsplash.com/1080x1920/?${TOPIC},colorful`;
        }

        console.log('Downloading from:', imageUrl);

        // دانلود تصویر
        const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
        fs.writeFileSync(BACKGROUND_FILE, imageResponse.data);

        console.log('✅ Background image downloaded');

    } catch (error) {
        console.warn('⚠️  Failed to download from Unsplash, using solid color background');

        // Fallback: ایجاد تصویر gradient با FFmpeg
        await execCommand(
            'ffmpeg',
            [
                '-f', 'lavfi',
                '-i', 'color=c=#667eea:s=1080x1920:d=1',
                '-vf', 'gradients=s=1080x1920:c0=#667eea:c1=#764ba2:x0=0:y0=0:x1=1080:y1=1920',
                '-frames:v', '1',
                BACKGROUND_FILE
            ]
        );
    }
}

/**
 * ایجاد overlay متن فارسی
 */
async function createTextOverlay() {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext('2d');

    // تنظیم فونت (اگر Vazirmatn موجود نباشد، از Noto Sans Arabic استفاده می‌کنه)
    try {
        const fontPath = '/usr/share/fonts/truetype/vazirmatn/Vazirmatn-Bold.ttf';
        if (fs.existsSync(fontPath)) {
            registerFont(fontPath, { family: 'Vazirmatn' });
            ctx.font = 'bold 72px Vazirmatn';
        } else {
            ctx.font = 'bold 72px "Noto Sans Arabic", Tahoma, sans-serif';
        }
    } catch (error) {
        ctx.font = 'bold 72px Tahoma, sans-serif';
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';

    // تقسیم متن به خطوط
    const lines = wrapText(ctx, JOKE_TEXT, 900);

    // محاسبه ارتفاع کل
    const lineHeight = 100;
    const totalHeight = lines.length * lineHeight;
    const startY = (1920 - totalHeight) / 2;

    // رسم سایه متن (برای خوانایی بهتر)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;

    // رسم متن
    ctx.fillStyle = 'white';
    lines.forEach((line, i) => {
        const y = startY + (i * lineHeight);
        ctx.fillText(line, 540, y);
    });

    // اضافه کردن emoji
    ctx.font = 'bold 120px sans-serif';
    ctx.fillText('😂', 540, startY + totalHeight + 100);

    // ذخیره به عنوان PNG
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(OVERLAY_FILE, buffer);

    console.log('✅ Text overlay created');
}

/**
 * تقسیم متن به خطوط براساس عرض
 */
function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + ' ' + word).width;

        if (width < maxWidth) {
            currentLine += ' ' + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);

    return lines;
}

/**
 * ساخت ویدیو با FFmpeg
 */
async function createVideoWithFFmpeg() {
    const ffmpegArgs = [
        // Input: تصویر پس‌زمینه (loop برای 10 ثانیه)
        '-loop', '1',
        '-i', BACKGROUND_FILE,

        // Input: overlay متن
        '-i', OVERLAY_FILE,

        // Filter: ترکیب background + overlay + zoom effect
        '-filter_complex',
        `[0:v]scale=1080:1920,zoompan=z='min(zoom+0.0015,1.2)':d=300:s=1080x1920[bg];
     [bg][1:v]overlay=(W-w)/2:(H-h)/2[out]`,

        '-map', '[out]',

        // تنظیمات خروجی
        '-t', '10',              // مدت زمان 10 ثانیه
        '-r', '30',              // 30 FPS
        '-c:v', 'libx264',       // Codec
        '-pix_fmt', 'yuv420p',   // Pixel format (compatible with YouTube)
        '-preset', 'medium',     // سرعت متوسط
        '-crf', '23',            // کیفیت (18-28, 23 خوبه)

        // Overwrite
        '-y',

        // Output
        VIDEO_FILE
    ];

    await execCommand('ffmpeg', ffmpegArgs);

    console.log('✅ Video created with FFmpeg');
}

/**
 * اجرای دستور command line
 */
function execCommand(command, args) {
    return new Promise((resolve, reject) => {
        const process = spawn(command, args);

        let stdout = '';
        let stderr = '';

        process.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        process.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        process.on('close', (code) => {
            if (code === 0) {
                resolve(stdout);
            } else {
                reject(new Error(`Command failed with code ${code}\n${stderr}`));
            }
        });

        process.on('error', (error) => {
            reject(error);
        });
    });
}

// اجرا
main();
