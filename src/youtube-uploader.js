/**
 * YouTube Uploader
 * 
 * آپلود ویدیو به YouTube با استفاده از YouTube Data API v3
 */

import { google } from 'googleapis';

const youtube = google.youtube('v3');

/**
 * آپلود ویدیو به YouTube
 */
export async function uploadToYouTube(videoData, env) {
    console.log('Uploading video to YouTube...');

    // دریافت OAuth2 client
    const auth = await getAuthClient(env);

    // دانلود ویدیو از URL
    const videoBuffer = await downloadVideo(videoData.url);

    // تولید عنوان و توضیحات
    const metadata = generateVideoMetadata(videoData);

    try {
        // آپلود ویدیو
        const response = await youtube.videos.insert({
            auth: auth,
            part: ['snippet', 'status'],
            requestBody: {
                snippet: {
                    title: metadata.title,
                    description: metadata.description,
                    tags: metadata.tags,
                    categoryId: '23', // Comedy
                    defaultLanguage: 'fa',
                    defaultAudioLanguage: 'fa'
                },
                status: {
                    privacyStatus: 'public', // یا 'unlisted' یا 'private'
                    selfDeclaredMadeForKids: false,
                    // YouTube Shorts باید این مشخصه رو داشته باشه
                    madeForKids: false
                }
            },
            media: {
                body: videoBuffer
            }
        });

        const videoId = response.data.id;
        const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

        console.log('✅ Video uploaded successfully:', videoUrl);

        // اضافه کردن به Shorts (اختیاری)
        // YouTube به صورت خودکار ویدیوهای vertical زیر 60 ثانیه رو به عنوان Shorts شناسایی می‌کنه

        return {
            success: true,
            videoId: videoId,
            videoUrl: videoUrl,
            title: metadata.title
        };

    } catch (error) {
        console.error('Error uploading video:', error);
        throw new Error(`YouTube upload failed: ${error.message}`);
    }
}

/**
 * دریافت OAuth2 Client
 */
async function getAuthClient(env) {
    const oauth2Client = new google.auth.OAuth2(
        env.YOUTUBE_CLIENT_ID,
        env.YOUTUBE_CLIENT_SECRET,
        env.YOUTUBE_REDIRECT_URI
    );

    // تنظیم refresh token
    oauth2Client.setCredentials({
        refresh_token: env.YOUTUBE_REFRESH_TOKEN
    });

    return oauth2Client;
}

/**
 * دانلود ویدیو از URL
 */
async function downloadVideo(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Failed to download video: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
}

/**
 * تولید متادیتای ویدیو
 */
function generateVideoMetadata(videoData) {
    const joke = videoData.joke || 'جوک خنده‌دار';
    const jokePreview = joke.substring(0, 100);

    // تولید عنوان جذاب
    const titles = [
        `جوک خنده‌دار روز 😂 | ${jokePreview}`,
        `بخند با این جوک! 🤣 | ${jokePreview}`,
        `جوک کوتاه و خنده‌دار 😄 | ${jokePreview}`,
        `یه دقیقه بخند! 😆 | ${jokePreview}`,
        `جوک طنز فارسی 🎭 | ${jokePreview}`
    ];

    const title = titles[Math.floor(Math.random() * titles.length)].substring(0, 100);

    // توضیحات
    const description = `
${joke}

━━━━━━━━━━━━━━━━━━━━━

🎭 جوک‌های خنده‌دار فارسی
😂 هر روز یک جوک تازه
🔔 فراموش نکن سابسکرایب کنی!

━━━━━━━━━━━━━━━━━━━━━

#جوک #خنده #فارسی #کمدی #طنز #shorts #persian #joke #funny #comedy

━━━━━━━━━━━━━━━━━━━━━

این ویدیو به صورت خودکار با هوش مصنوعی ساخته شده است.
این محتوا جنبه سرگرم‌کننده دارد و هیچ قصد توهینی ندارد.

تاریخ: ${new Date().toLocaleDateString('fa-IR')}
`.trim();

    // تگ‌ها
    const tags = [
        'جوک',
        'جوک فارسی',
        'خنده',
        'کمدی',
        'طنز',
        'فان',
        'سرگرمی',
        'persian joke',
        'funny',
        'comedy',
        'farsi',
        'persian',
        'shorts',
        'viral',
        'خنده دار'
    ];

    return {
        title,
        description,
        tags
    };
}

/**
 * ایجاد OAuth2 Token (فقط یکبار اولیه)
 * این تابع در worker استفاده نمیشه، فقط برای setup اولیه
 */
export async function getAuthorizationUrl(clientId, clientSecret, redirectUri) {
    const oauth2Client = new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
    );

    const scopes = [
        'https://www.googleapis.com/auth/youtube.upload',
        'https://www.googleapis.com/auth/youtube',
        'https://www.googleapis.com/auth/youtube.force-ssl'
    ];

    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: scopes,
        prompt: 'consent' // برای گرفتن refresh token
    });

    return url;
}

/**
 * تبدیل Authorization Code به Refresh Token
 */
export async function getRefreshToken(code, clientId, clientSecret, redirectUri) {
    const oauth2Client = new google.auth.OAuth2(
        clientId,
        clientSecret,
        redirectUri
    );

    const { tokens } = await oauth2Client.getToken(code);

    return tokens.refresh_token;
}

/**
 * چک کردن کوتا (Quota) YouTube API
 */
export async function checkQuota(env) {
    // YouTube API هر روز 10,000 واحد کوتا میده
    // آپلود هر ویدیو حدود 1600 واحد مصرف می‌کنه
    // پس می‌تونیم روزی 6 ویدیو آپلود کنیم

    // برای چک کردن کوتا، باید از Google Cloud Console استفاده کنیم
    // اینجا فقط یه تخمین می‌زنیم براساس تعداد آپلودهای امروز

    const today = new Date().toISOString().split('T')[0];
    const todayUploads = await getTodayUploads(env, today);

    const maxUploadsPerDay = 6;
    const remaining = maxUploadsPerDay - todayUploads;

    return {
        used: todayUploads,
        remaining: Math.max(0, remaining),
        max: maxUploadsPerDay,
        canUpload: remaining > 0
    };
}

async function getTodayUploads(env, today) {
    try {
        const list = await env.STORAGE.list({ prefix: 'history:' });
        let count = 0;

        for (const key of list.keys) {
            const value = await env.STORAGE.get(key.name);
            if (value) {
                const entry = JSON.parse(value);
                if (entry.timestamp && entry.timestamp.startsWith(today) && entry.status === 'success') {
                    count++;
                }
            }
        }

        return count;
    } catch (error) {
        return 0;
    }
}
