/**
 * ⚠️ IMPORTANT: راهنمای ساخت واقعی ویدیو
 * 
 * Cloudflare Workers محدودیت CPU داره و نمی‌تونه ویدیو رندر کنه.
 * برای ساخت واقعی ویدیو، یکی از این روش‌ها رو پیاده‌سازی کن:
 */

// ════════════════════════════════════════════════════════════════
// گزینه 1: استفاده از Remotion Lambda (پیشنهادی)
// ════════════════════════════════════════════════════════════════

/**
 * Remotion یه فریمورک React-based برای ساخت ویدیوست
 * که می‌تونی با Lambda اجرا کنی
 */

import { renderMediaOnLambda } from '@remotion/lambda';

export async function renderWithRemotion(joke, backgroundImage, env) {
    const { renderId, bucketName } = await renderMediaOnLambda({
        region: 'us-east-1',
        functionName: 'remotion-render',
        composition: 'JokeVideo',
        serveUrl: 'https://your-remotion-bundle.s3.amazonaws.com',
        codec: 'h264',
        inputProps: {
            joke: joke.text,
            background: backgroundImage.url,
            duration: 10
        },
        privacy: 'public',
    });

    // منتظر اتمام رندر
    const { outputUrl } = await waitForRender(renderId);

    return {
        url: outputUrl,
        duration: 10,
        format: 'mp4'
    };
}

// ════════════════════════════════════════════════════════════════
// گزینه 2: استفاده از Shotstack API (ساده‌تر)
// ════════════════════════════════════════════════════════════════

/**
 * Shotstack یه API ساده برای ساخت ویدیوست
 * هزینه: از $9/ماه شروع میشه
 */

export async function renderWithShotstack(joke, backgroundImage, env) {
    const response = await fetch('https://api.shotstack.io/v1/render', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': env.SHOTSTACK_API_KEY
        },
        body: JSON.stringify({
            timeline: {
                background: '#000000',
                tracks: [
                    {
                        clips: [
                            {
                                asset: { type: 'image', src: backgroundImage.url },
                                start: 0,
                                length: 10,
                                fit: 'cover',
                                scale: 1.1,
                                effect: 'zoomIn'
                            }
                        ]
                    },
                    {
                        clips: [
                            {
                                asset: {
                                    type: 'html',
                                    html: generateJokeHTML(joke.text),
                                    width: 1080,
                                    height: 1920
                                },
                                start: 0,
                                length: 10
                            }
                        ]
                    }
                ]
            },
            output: {
                format: 'mp4',
                resolution: 'hd'
            }
        })
    });

    const { response: { id } } = await response.json();

    // پول رندر
    return await pollShotstackRender(id, env);
}

// ════════════════════════════════════════════════════════════════
// گزینه 3: سرویس شخصی با FFmpeg
// ════════════════════════════════════════════════════════════════

/**
 * می‌تونی یه API ساده روی EC2 یا VPS بسازی که:
 * 1. تصویر و متن رو دریافت کنه
 * 2. با FFmpeg کامبش کنه
 * 3. ویدیو رو برگردونه
 */

export async function renderWithCustomService(joke, backgroundImage, env) {
    const response = await fetch(env.CUSTOM_VIDEO_API, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.CUSTOM_VIDEO_API_KEY}`
        },
        body: JSON.stringify({
            background: backgroundImage.url,
            text: joke.text,
            duration: 10,
            width: 1080,
            height: 1920,
            fps: 30
        })
    });

    const { videoUrl } = await response.json();

    return {
        url: videoUrl,
        duration: 10,
        format: 'mp4'
    };
}

// ════════════════════════════════════════════════════════════════
// نمونه سرور ساده FFmpeg (Python Flask)
// ════════════════════════════════════════════════════════════════

/**
 * app.py:
 * 
 * from flask import Flask, request, jsonify
 * import subprocess
 * import uuid
 * 
 * app = Flask(__name__)
 * 
 * @app.route('/render', methods=['POST'])
 * def render_video():
 *     data = request.json
 *     video_id = str(uuid.uuid4())
 *     
 *     # دانلود تصویر
 *     # ایجاد overlay متن با PIL
 *     # رندر با FFmpeg
 *     
 *     cmd = f'''
 *     ffmpeg -loop 1 -i background.jpg \
 *       -i text_overlay.png \
 *       -filter_complex "[0:v][1:v]overlay" \
 *       -t 10 -r 30 -c:v libx264 \
 *       -pix_fmt yuv420p output_{video_id}.mp4
 *     '''
 *     
 *     subprocess.run(cmd, shell=True)
 *     
 *     return jsonify({
 *         'videoUrl': f'https://cdn.example.com/{video_id}.mp4'
 *     })
 */

// ════════════════════════════════════════════════════════════════
// گزینه 4: استفاده از Cloudflare R2 + Durable Objects
// ════════════════════════════════════════════════════════════════

/**
 * می‌تونی از Durable Objects برای processing استفاده کنی
 * ولی باز هم محدودیت CPU داری
 * 
 * بهترین راه: ترکیب Worker + External Service
 */

// ════════════════════════════════════════════════════════════════
// پیشنهاد نهایی
// ════════════════════════════════════════════════════════════════

/**
 * برای شروع:
 * 1. از Shotstack استفاده کن (ساده‌ترین)
 * 2. بعداً اگر حجم بالا رفت، migrate کن به Remotion یا سرویس شخصی
 * 
 * هزینه تقریبی:
 * - Shotstack: $9/ماه برای 20 ویدیو
 * - Remotion Lambda: حدود $5-10/ماه بسته به استفاده
 * - EC2 t3.micro: $7/ماه (reserved instance)
 */

function generateJokeHTML(jokeText) {
    return `
    <!DOCTYPE html>
    <html dir="rtl" lang="fa">
    <head>
      <meta charset="UTF-8">
      <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@900&display=swap" rel="stylesheet">
      <style>
        body {
          width: 1080px;
          height: 1920px;
          margin: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Vazirmatn', Tahoma, sans-serif;
          background: transparent;
        }
        .joke {
          font-size: 72px;
          font-weight: 900;
          color: white;
          text-align: center;
          text-shadow: 0 0 20px rgba(0,0,0,0.8),
                       4px 4px 8px rgba(0,0,0,0.9);
          padding: 100px;
          line-height: 1.4;
        }
      </style>
    </head>
    <body>
      <div class="joke">${jokeText}</div>
    </body>
    </html>
  `;
}

async function pollShotstackRender(renderId, env) {
    for (let i = 0; i < 60; i++) {
        await new Promise(r => setTimeout(r, 5000));

        const response = await fetch(`https://api.shotstack.io/v1/render/${renderId}`, {
            headers: { 'x-api-key': env.SHOTSTACK_API_KEY }
        });

        const data = await response.json();

        if (data.response.status === 'done') {
            return {
                url: data.response.url,
                duration: 10,
                format: 'mp4'
            };
        }

        if (data.response.status === 'failed') {
            throw new Error('Render failed');
        }
    }

    throw new Error('Render timeout');
}

export default {
    renderWithRemotion,
    renderWithShotstack,
    renderWithCustomService
};
