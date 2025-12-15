/**
 * Simple YouTube Joke Worker
 * فقط جوک‌ساز - بدون YouTube uploader (چون googleapis در Workers کار نمی‌کنه)
 */

import { generateJoke } from './joke-generator.js';

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);

        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Content-Type': 'application/json; charset=utf-8'
        };

        // Handle CORS preflight
        if (request.method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        try {
            // Route: /joke - دریافت جوک
            if (url.pathname === '/joke' || url.pathname === '/') {
                const joke = await generateJoke(env);

                return new Response(JSON.stringify({
                    success: true,
                    joke: joke
                }, null, 2), {
                    headers: corsHeaders
                });
            }

            // Route: /health - وضعیت سیستم
            if (url.pathname === '/health') {
                return new Response(JSON.stringify({
                    status: 'OK',
                    service: 'YouTube Joke Generator',
                    version: '1.0.0',
                    timestamp: new Date().toISOString()
                }, null, 2), {
                    headers: corsHeaders
                });
            }

            // Route: /history - تاریخچه جوک‌ها
            if (url.pathname === '/history') {
                const jokes = await env.STORAGE.list({ prefix: 'joke:' });
                const history = [];

                for (const key of jokes.keys.slice(0, 10)) {
                    const joke = await env.STORAGE.get(key.name, 'json');
                    if (joke) {
                        history.push(joke);
                    }
                }

                return new Response(JSON.stringify({
                    success: true,
                    count: history.length,
                    jokes: history
                }, null, 2), {
                    headers: corsHeaders
                });
            }

            // 404
            return new Response(JSON.stringify({
                error: 'Not found',
                availableEndpoints: [
                    'GET / - دریافت جوک جدید',
                    'GET /joke - دریافت جوک جدید',
                    'GET /health - وضعیت سیستم',
                    'GET /history - تاریخچه جوک‌ها'
                ]
            }, null, 2), {
                status: 404,
                headers: corsHeaders
            });

        } catch (error) {
            console.error('Error:', error);
            return new Response(JSON.stringify({
                success: false,
                error: error.message
            }, null, 2), {
                status: 500,
                headers: corsHeaders
            });
        }
    },

    // Cron trigger - هر ساعت یکبار
    async scheduled(event, env, ctx) {
        try {
            console.log('⏰ Cron job started at:', new Date().toISOString());

            // تولید جوک جدید
            const joke = await generateJoke(env);

            // ذخیره در KV
            const jokeKey = `joke:${Date.now()}`;
            await env.STORAGE.put(jokeKey, JSON.stringify(joke), {
                expirationTtl: 30 * 24 * 60 * 60 // 30 روز
            });

            console.log('✅ Joke generated and saved:', joke.text.substring(0, 50));

        } catch (error) {
            console.error('❌ Cron job failed:', error);
        }
    }
};
