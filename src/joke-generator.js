/**
 * Joke Generator با استفاده از Gemini AI
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * توليد جوک فارسی با AI
 */
export async function generateJoke(env) {
    const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    // استفاده از جدیدترین مدل Gemini (2025)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    // چک کردن جوک‌های قبلی برای جلوگیری از تکرار
    const previousJokes = await getPreviousJokes(env);

    const prompt = `
تو یک کمدین حرفه‌ای فارسی‌زبان هستی. یک جوک کوتاه و خنده‌دار به فارسی بنویس با این مشخصات:

✅ خیلی کوتاه (حداکثر 2-3 خط)
✅ مناسب برای ویدیوی 10 ثانیه‌ای
✅ خنده‌دار و سرگرم‌کننده
✅ مناسب برای همه سنین (بدون محتوای نامناسب)
✅ بدون استفاده از اسامی افراد واقعی
✅ طنز سالم و مثبت

${previousJokes.length > 0 ? `
⚠️ این جوک‌ها قبلا استفاده شدن، موضوع متفاوت انتخاب کن:
${previousJokes.slice(0, 10).join('\n')}
` : ''}

فقط متن جوک رو بنویس، بدون هیچ توضیح اضافه.
`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        let jokeText = response.text().trim();

        // پاکسازی
        jokeText = jokeText
            .replace(/["«»]/g, '')
            .replace(/\n\n+/g, '\n')
            .trim();

        // استخراج موضوع برای تصویر
        const topic = await extractTopic(jokeText, model);

        return {
            text: jokeText,
            topic: topic,
            timestamp: new Date().toISOString(),
            language: 'fa'
        };

    } catch (error) {
        console.error('Error generating joke:', error);

        // fallback جوک‌های از پیش تعریف شده
        return getFallbackJoke();
    }
}

/**
 * استخراج موضوع جوک برای انتخاب تصویر مناسب
 */
async function extractTopic(jokeText, model) {
    try {
        const prompt = `
از این جوک فارسی، یک کلمه کلیدی انگلیسی برای جستجوی تصویر پس‌زمینه بده:

جوک: "${jokeText}"

فقط یک کلمه انگلیسی بنویس (مثل: funny, happy, colorful, food, city، etc.)
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const topic = response.text().trim().toLowerCase();

        return topic || 'funny';
    } catch (error) {
        return 'colorful';
    }
}

/**
 * دریافت جوک‌های قبلی از KV
 */
async function getPreviousJokes(env) {
    try {
        const list = await env.STORAGE.list({ prefix: 'history:', limit: 20 });
        const jokes = [];

        for (const key of list.keys) {
            const value = await env.STORAGE.get(key.name);
            if (value) {
                const entry = JSON.parse(value);
                if (entry.joke) {
                    jokes.push(entry.joke);
                }
            }
        }

        return jokes;
    } catch (error) {
        console.error('Error getting previous jokes:', error);
        return [];
    }
}

/**
 * جوک‌های پیش‌فرض در صورت خطای API
 */
function getFallbackJoke() {
    const fallbackJokes = [
        {
            text: 'پسره به دوست دخترش گفت: دوستت دارم ۳۶۰ درجه!\nدختره گفت: یعنی چی؟\nپسره: یعنی دورت بزنم! 😄',
            topic: 'couple'
        },
        {
            text: 'معلم: چرا دیر کردی؟\nدانش‌آموز: ساعتم کار نمی‌کرد.\nمعلم: پس چطور فهمیدی دیر کردی؟! 🤔😂',
            topic: 'school'
        },
        {
            text: 'همسایه: ماشینت رو جلوی در من پارک نکن!\nمن: چشم، پس خودت جلوی در خودت پارک کن! 🚗😅',
            topic: 'car'
        },
        {
            text: 'مامان: میوه بخور سالم میشی!\nمن: پس چرا سیب باعث شد آدم از بهشت اخراج بشه؟! 🍎😂',
            topic: 'fruit'
        },
        {
            text: 'روی تابلو نوشته بود: گم شده!\nیکی پایین نوشته بود: خودت گم شدی یا تابلو؟! 😄',
            topic: 'sign'
        }
    ];

    const randomJoke = fallbackJokes[Math.floor(Math.random() * fallbackJokes.length)];

    return {
        ...randomJoke,
        timestamp: new Date().toISOString(),
        language: 'fa',
        isFallback: true
    };
}

/**
 * تست جنریتور جوک
 */
export async function testJokeGenerator(apiKey) {
    const mockEnv = {
        GEMINI_API_KEY: apiKey,
        STORAGE: {
            list: async () => ({ keys: [] }),
            get: async () => null
        }
    };

    console.log('Testing joke generator...');
    const joke = await generateJoke(mockEnv);
    console.log('\nGenerated Joke:');
    console.log('━'.repeat(50));
    console.log(joke.text);
    console.log('━'.repeat(50));
    console.log('Topic:', joke.topic);
    console.log('Language:', joke.language);

    return joke;
}
