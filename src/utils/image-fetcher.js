/**
 * Image Fetcher
 * 
 * دریافت تصاویر پس‌زمینه از Unsplash
 */

import { createApi } from 'unsplash-js';

/**
 * دریافت تصویر پس‌زمینه براساس موضوع
 */
export async function fetchBackgroundImage(topic, env) {
    if (!env.UNSPLASH_ACCESS_KEY) {
        console.warn('⚠️ Unsplash API key not found, using fallback image');
        return getFallbackImage(topic);
    }

    try {
        const unsplash = createApi({
            accessKey: env.UNSPLASH_ACCESS_KEY,
            fetch: fetch
        });

        // جستجوی تصاویر مرتبط
        const result = await unsplash.search.getPhotos({
            query: `${topic} colorful vibrant`,
            page: 1,
            perPage: 10,
            orientation: 'portrait', // برای ویدیوهای vertical
            contentFilter: 'high' // فیلتر محتوای نامناسب
        });

        if (result.response && result.response.results.length > 0) {
            // انتخاب تصادفی از نتایج
            const randomIndex = Math.floor(Math.random() * result.response.results.length);
            const photo = result.response.results[randomIndex];

            return {
                url: photo.urls.regular,
                downloadUrl: photo.urls.full,
                photographer: photo.user.name,
                photographerUrl: photo.user.links.html,
                description: photo.description || photo.alt_description,
                color: photo.color
            };
        }

    } catch (error) {
        console.error('Error fetching image from Unsplash:', error);
    }

    // Fallback
    return getFallbackImage(topic);
}

/**
 * تصاویر پیش‌فرض
 */
function getFallbackImage(topic) {
    // استفاده از Unsplash Source API (بدون نیاز به API key)
    const dimensions = '1080x1920';

    const topics = {
        'funny': 'happy,smile,joy',
        'food': 'food,colorful',
        'city': 'city,urban,lights',
        'nature': 'nature,colorful,beautiful',
        'couple': 'love,romance,happy',
        'school': 'education,books,learning',
        'car': 'car,vehicle,road',
        'fruit': 'fruit,fresh,colorful',
        'sign': 'sign,street,urban',
        'default': 'abstract,colorful,gradient'
    };

    const query = topics[topic] || topics['default'];

    return {
        url: `https://source.unsplash.com/${dimensions}/?${query}`,
        isFallback: true,
        topic: topic
    };
}

/**
 * دانلود تصویر به صورت Buffer
 */
export async function downloadImage(imageUrl) {
    const response = await fetch(imageUrl);

    if (!response.ok) {
        throw new Error(`Failed to download image: ${response.statusText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
}

/**
 * تولید تصویر thumbnail برای YouTube
 */
export async function createThumbnail(jokeText, backgroundImageUrl) {
    // برای ساخت thumbnail می‌تونیم از canvas استفاده کنیم
    // ولی در Cloudflare Workers، canvas در دسترس نیست
    // پس از یک سرویس خارجی استفاده می‌کنیم

    // گزینه 1: استفاده از Cloudinary
    // گزینه 2: استفاده از imgix
    // گزینه 3: استفاده از API شخصی

    // برای الان، از خود تصویر background استفاده می‌کنیم
    return backgroundImageUrl;
}
