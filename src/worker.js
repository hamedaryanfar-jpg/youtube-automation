/**
 * YouTube Auto Video Generator - Main Worker
 * 
 * این worker هر ساعت یکبار اجرا میشه و:
 * 1. یه جوک فارسی با AI میسازه
 * 2. ویدیوی 10 ثانیه‌ای میسازه
 * 3. به یوتیوب آپلود می‌کنه
 */

import { generateJoke } from './joke-generator.js';
import { createVideo } from './video-creator.js';
import { uploadToYouTube } from './youtube-uploader.js';

export default {
  /**
   * Scheduled Event Handler - هر ساعت اجرا میشه
   */
  async scheduled(event, env, ctx) {
    console.log('🚀 Starting scheduled job at:', new Date().toISOString());
    
    try {
      // Step 1: تولید جوک با AI
      console.log('📝 Generating joke...');
      const joke = await generateJoke(env);
      console.log('✅ Joke generated:', joke.text.substring(0, 50) + '...');
      
      // Step 2: ساخت ویدیو
      console.log('🎬 Creating video...');
      const videoData = await createVideo(joke, env);
      console.log('✅ Video created:', videoData.url);
      
      // Step 3: آپلود به YouTube
      console.log('📤 Uploading to YouTube...');
      const uploadResult = await uploadToYouTube(videoData, env);
      console.log('✅ Uploaded to YouTube:', uploadResult.videoId);
      
      // ذخیره تاریخچه در KV
      await saveHistory(env, {
        timestamp: new Date().toISOString(),
        joke: joke.text,
        videoId: uploadResult.videoId,
        videoUrl: `https://youtube.com/watch?v=${uploadResult.videoId}`,
        status: 'success'
      });
      
      return {
        success: true,
        videoId: uploadResult.videoId,
        joke: joke.text
      };
      
    } catch (error) {
      console.error('❌ Error in scheduled job:', error);
      
      // ذخیره خطا در تاریخچه
      await saveHistory(env, {
        timestamp: new Date().toISOString(),
        error: error.message,
        status: 'failed'
      });
      
      // ارسال نوتیفیکیشن (اختیاری)
      // await sendErrorNotification(error, env);
      
      throw error;
    }
  },

  /**
   * HTTP Request Handler - برای تست دستی
   */
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ 
        status: 'OK',
        timestamp: new Date().toISOString(),
        worker: 'youtube-auto-uploader'
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // تست دستی
    if (url.pathname === '/test') {
      try {
        const result = await this.scheduled(null, env, ctx);
        return new Response(JSON.stringify(result, null, 2), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (error) {
        return new Response(JSON.stringify({
          error: error.message,
          stack: error.stack
        }, null, 2), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }
    
    // نمایش تاریخچه
    if (url.pathname === '/history') {
      const history = await getHistory(env);
      return new Response(JSON.stringify(history, null, 2), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // صفحه اصلی
    return new Response(`
      <!DOCTYPE html>
      <html dir="rtl" lang="fa">
      <head>
        <meta charset="UTF-8">
        <title>YouTube Auto Uploader</title>
        <style>
          body {
            font-family: 'Tahoma', sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          .container {
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
          }
          h1 { text-align: center; margin-bottom: 30px; }
          .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 30px 0;
          }
          .stat-card {
            background: rgba(255,255,255,0.2);
            padding: 20px;
            border-radius: 10px;
            text-align: center;
          }
          .stat-card h3 { margin: 0; font-size: 14px; opacity: 0.9; }
          .stat-card p { margin: 10px 0 0 0; font-size: 28px; font-weight: bold; }
          .btn {
            display: inline-block;
            background: white;
            color: #667eea;
            padding: 12px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: bold;
            margin: 10px;
            transition: transform 0.2s;
          }
          .btn:hover { transform: scale(1.05); }
          .endpoint {
            background: rgba(0,0,0,0.2);
            padding: 10px;
            border-radius: 5px;
            margin: 5px 0;
            font-family: monospace;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🎬 YouTube Auto Video Generator</h1>
          <p style="text-align: center; opacity: 0.9;">
            سیستم اتوماسیون ساخت و آپلود ویدیوهای جوک
          </p>
          
          <div class="stats">
            <div class="stat-card">
              <h3>⏱️ زمان اجرا</h3>
              <p>هر 1 ساعت</p>
            </div>
            <div class="stat-card">
              <h3>📹 مدت ویدیو</h3>
              <p>10 ثانیه</p>
            </div>
            <div class="stat-card">
              <h3>🤖 AI Engine</h3>
              <p>Gemini</p>
            </div>
          </div>
          
          <h2>📡 Endpoints:</h2>
          <div class="endpoint">GET /health - وضعیت سرویس</div>
          <div class="endpoint">GET /test - اجرای دستی</div>
          <div class="endpoint">GET /history - تاریخچه آپلودها</div>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="/test" class="btn">🧪 تست دستی</a>
            <a href="/history" class="btn">📊 تاریخچه</a>
          </div>
          
          <p style="text-align: center; margin-top: 30px; opacity: 0.7; font-size: 14px;">
            ساخته شده با ❤️ روی Cloudflare Workers
          </p>
        </div>
      </body>
      </html>
    `, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
};

/**
 * ذخیره تاریخچه در KV
 */
async function saveHistory(env, entry) {
  try {
    const key = `history:${Date.now()}`;
    await env.STORAGE.put(key, JSON.stringify(entry), {
      expirationTtl: 30 * 24 * 60 * 60 // نگه‌داری 30 روز
    });
  } catch (error) {
    console.error('Error saving history:', error);
  }
}

/**
 * دریافت تاریخچه از KV
 */
async function getHistory(env, limit = 50) {
  try {
    const list = await env.STORAGE.list({ prefix: 'history:', limit });
    const history = [];
    
    for (const key of list.keys) {
      const value = await env.STORAGE.get(key.name);
      if (value) {
        history.push(JSON.parse(value));
      }
    }
    
    return history.sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
}
