/**
 * Video Creator
 * 
 * ساخت ویدیو 10 ثانیه‌ای با متن جوک و تصویر پس‌زمینه
 * 
 * توجه:  Cloudflare Workers محدودیت CPU داره، برای video encoding
 * باید از یک سرویس خارجی استفاده کنیم
 */

import { fetchBackgroundImage } from './utils/image-fetcher.js';

/**
 * ساخت ویدیو از جوک
 */
export async function createVideo(joke, env) {
  console.log('Creating video for joke:', joke.text.substring(0, 30) + '...');

  // Step 1: دریافت تصویر پس‌زمینه
  const backgroundImage = await fetchBackgroundImage(joke.topic, env);

  // Step 2: ایجاد ویدیو
  // برای ساخت رایگان، از GitHub Actions استفاده می‌کنیم! 🎉
  const videoData = await renderVideoWithAPI(joke, backgroundImage, env);

  return videoData;
}

/**
 * رندر ویدیو با استفاده از API خارجی
 * 
 * گزینه‌ها:
 * 1. Remotion (پیشنهادی) - https://www.remotion.dev/
 * 2. Shotstack - https://shotstack.io/
 * 3. Creatomate - https://creatomate.com/
 * 4. سرویس شخصی با FFmpeg
 */
async function renderVideoWithAPI(joke, backgroundImage, env) {
  // اینجا از یک template ساده SVG + HTML استفاده می‌کنیم
  // که به ویدیو تبدیل میشه

  const videoSpec = createVideoSpecification(joke, backgroundImage);

  // 🎉 گزینه 1: GitHub Actions (کاملاً رایگان!)
  // 2,000 دقیقه/ماه رایگان - کافی برای 2,000+ ویدیو!
  if (env.GITHUB_TOKEN && env.GITHUB_REPO) {
    console.log('Using GitHub Actions (FREE) for video creation! 🎉');
    const { createVideoWithGitHub } = await import('./github-video-service.js');
    return await createVideoWithGitHub(joke, env);
  }

  // گزینه 2: Shotstack API (پولی)
  if (env.VIDEO_PROCESSING_API && env.VIDEO_PROCESSING_API_KEY) {
    console.log('Using Shotstack API (paid)');
    return await renderWithShotstack(videoSpec, env);
  }

  // گزینه 3: Remotion Lambda (پولی)
  if (env.REMOTION_API_KEY) {
    console.log('Using Remotion (paid)');
    return await renderWithRemotion(videoSpec, env);
  }

  // Fallback: ایجاد placeholder ویدیو
  console.warn('⚠️  No video service configured - using placeholder');
  return createPlaceholderVideo(joke, backgroundImage);
}

/**
 * ایجاد مشخصات ویدیو
 */
function createVideoSpecification(joke, backgroundImage) {
  return {
    timeline: {
      background: '#000000',
      tracks: [
        // Track 1: Background Image
        {
          clips: [
            {
              asset: {
                type: 'image',
                src: backgroundImage.url
              },
              start: 0,
              length: 10,
              fit: 'cover',
              scale: 1.1,
              effect: 'zoomIn' // Ken Burns effect
            }
          ]
        },

        // Track 2: Dark Overlay
        {
          clips: [
            {
              asset: {
                type: 'html',
                html: '<div style="width:100%;height:100%;background:rgba(0,0,0,0.4)"></div>'
              },
              start: 0,
              length: 10
            }
          ]
        },

        // Track 3: Animated Text
        {
          clips: [
            {
              asset: {
                type: 'html',
                html: createTextHTML(joke.text)
              },
              start: 0.5,
              length: 9,
              transition: {
                in: 'fade',
                out: 'fade'
              },
              effect: 'slideUp'
            }
          ]
        }
      ]
    },
    output: {
      format: 'mp4',
      resolution: 'hd', // 1080x1920 for YouTube Shorts
      fps: 30,
      quality: 'high',
      aspectRatio: '9:16' // Vertical
    }
  };
}

/**
 * ایجاد HTML برای متن جوک
 */
function createTextHTML(jokeText) {
  // تقسیم جوک به خطوط
  const lines = jokeText.split('\n').filter(line => line.trim());

  return `
    <!DOCTYPE html>
    <html dir="rtl" lang="fa">
    <head>
      <meta charset="UTF-8">
      <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@700;900&display=swap" rel="stylesheet">
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          width: 1080px;
          height: 1920px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 100px;
          font-family: 'Vazirmatn', Tahoma, sans-serif;
        }
        
        .joke-container {
          text-align: center;
          animation: slideUp 1s ease-out;
        }
        
        .joke-text {
          font-size: 72px;
          font-weight: 900;
          color: white;
          text-shadow: 
            0 0 20px rgba(0,0,0,0.8),
            0 0 40px rgba(0,0,0,0.6),
            4px 4px 8px rgba(0,0,0,0.9);
          line-height: 1.4;
          margin-bottom: 40px;
        }
        
        .emoji {
          font-size: 120px;
          animation: bounce 2s infinite;
        }
        
        @keyframes slideUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        
        .line {
          display: block;
          margin: 20px 0;
          animation: fadeIn 0.5s ease-out forwards;
          opacity: 0;
        }
        
        ${lines.map((_, i) => `
          .line:nth-child(${i + 1}) {
            animation-delay: ${i * 0.3}s;
          }
        `).join('')}
        
        @keyframes fadeIn {
          to { opacity: 1; }
        }
      </style>
    </head>
    <body>
      <div class="joke-container">
        <div class="joke-text">
          ${lines.map(line => `<span class="line">${escapeHtml(line)}</span>`).join('')}
        </div>
        <div class="emoji">😂</div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * رندر با Shotstack API
 */
async function renderWithShotstack(videoSpec, env) {
  const response = await fetch('https://api.shotstack.io/v1/render', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.VIDEO_PROCESSING_API_KEY
    },
    body: JSON.stringify(videoSpec)
  });

  const data = await response.json();

  // منتظر اتمام رندر
  const videoUrl = await pollRenderStatus(data.response.id, env);

  return {
    url: videoUrl,
    duration: 10,
    format: 'mp4',
    resolution: '1080x1920'
  };
}

/**
 * چک کردن وضعیت رندر
 */
async function pollRenderStatus(renderId, env, maxAttempts = 60) {
  for (let i = 0; i < maxAttempts; i++) {
    await sleep(5000); // 5 ثانیه صبر

    const response = await fetch(`https://api.shotstack.io/v1/render/${renderId}`, {
      headers: {
        'x-api-key': env.VIDEO_PROCESSING_API_KEY
      }
    });

    const data = await response.json();

    if (data.response.status === 'done') {
      return data.response.url;
    }

    if (data.response.status === 'failed') {
      throw new Error('Video rendering failed');
    }

    console.log(`Render progress: ${data.response.status}...`);
  }

  throw new Error('Video rendering timeout');
}

/**
 * Placeholder video (برای تست)
 */
function createPlaceholderVideo(joke, backgroundImage) {
  console.warn('⚠️ Using placeholder video - Configure VIDEO_PROCESSING_API for actual rendering');

  return {
    url: 'https://example.com/placeholder-video.mp4',
    duration: 10,
    format: 'mp4',
    resolution: '1080x1920',
    isPlaceholder: true,
    joke: joke.text,
    background: backgroundImage.url
  };
}

/**
 * Sleep utility
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * رندر با Remotion (توصیه می‌شه)
 */
async function renderWithRemotion(videoSpec, env) {
  // Implementation با Remotion Lambda
  // https://www.remotion.dev/docs/lambda/api

  throw new Error('Remotion rendering not implemented yet');
}
