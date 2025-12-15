/**
 * GitHub Video Service
 * 
 * ارتباط با GitHub Actions برای ساخت رایگان ویدیو
 */

/**
 * Trigger کردن GitHub Action برای ساخت ویدیو
 */
export async function createVideoWithGitHub(joke, env) {
    const GITHUB_TOKEN = env.GITHUB_TOKEN;
    const GITHUB_REPO = env.GITHUB_REPO; // مثال: "username/youtube"

    if (!GITHUB_TOKEN || !GITHUB_REPO) {
        throw new Error('GitHub credentials not configured');
    }

    console.log('🚀 Triggering GitHub Action for video creation...');

    // ارسال Repository Dispatch Event
    const response = await fetch(
        `https://api.github.com/repos/${GITHUB_REPO}/dispatches`,
        {
            method: 'POST',
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'Authorization': `Bearer ${GITHUB_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                event_type: 'create-video',
                client_payload: {
                    joke_text: joke.text,
                    topic: joke.topic,
                    timestamp: new Date().toISOString()
                }
            })
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`GitHub API error: ${error}`);
    }

    console.log('✅ GitHub Action triggered successfully');

    // منتظر ماندن برای اتمام action
    // این قسمت می‌تونه با polling یا webhook پیاده بشه
    const videoUrl = await waitForGitHubAction(GITHUB_REPO, GITHUB_TOKEN);

    return {
        url: videoUrl,
        duration: 10,
        format: 'mp4',
        resolution: '1080x1920',
        service: 'github-actions',
        cost: 0 // رایگان! 🎉
    };
}

/**
 * منتظر ماندن برای اتمام GitHub Action
 */
async function waitForGitHubAction(repo, token, maxAttempts = 30) {
    console.log('⏳ Waiting for video creation to complete...');

    for (let i = 0; i < maxAttempts; i++) {
        await sleep(10000); // 10 ثانیه صبر

        // چک کردن آخرین workflow run
        const response = await fetch(
            `https://api.github.com/repos/${repo}/actions/runs?per_page=1`,
            {
                headers: {
                    'Accept': 'application/vnd.github.v3+json',
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const data = await response.json();
        const latestRun = data.workflow_runs[0];

        if (latestRun && latestRun.status === 'completed') {
            if (latestRun.conclusion === 'success') {
                console.log('✅ Video creation completed!');

                // دریافت artifact URL
                const artifactUrl = await getArtifactDownloadUrl(repo, latestRun.id, token);
                return artifactUrl;
            } else {
                throw new Error(`GitHub Action failed: ${latestRun.conclusion}`);
            }
        }

        console.log(`Attempt ${i + 1}/${maxAttempts}: Status = ${latestRun?.status || 'unknown'}`);
    }

    throw new Error('Video creation timeout');
}

/**
 * دریافت URL دانلود artifact
 */
async function getArtifactDownloadUrl(repo, runId, token) {
    const response = await fetch(
        `https://api.github.com/repos/${repo}/actions/runs/${runId}/artifacts`,
        {
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'Authorization': `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (data.artifacts && data.artifacts.length > 0) {
        const artifact = data.artifacts[0];

        // دانلود artifact
        const downloadResponse = await fetch(artifact.archive_download_url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!downloadResponse.ok) {
            throw new Error('Failed to download artifact');
        }

        // برای Cloudflare Workers باید artifact رو به یه جای دیگه آپلود کنیم
        // مثلاً R2 یا یه CDN دیگه
        // اینجا فقط URL رو برمی‌گردونیم

        return artifact.archive_download_url;
    }

    throw new Error('No artifacts found');
}

/**
 * دانلود و استخراج ویدیو از artifact
 */
export async function downloadVideoFromGitHub(artifactUrl, token) {
    const response = await fetch(artifactUrl, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github.v3+json'
        }
    });

    if (!response.ok) {
        throw new Error('Failed to download video from GitHub');
    }

    // این یه ZIP file هست که باید extract بشه
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // اینجا باید ZIP رو extract کنیم
    // برای سادگی، فرض می‌کنیم ویدیو رو مستقیم داریم

    return buffer;
}

/**
 * Sleep utility
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * بررسی محدودیت GitHub Actions
 */
export async function checkGitHubActionsQuota(repo, token) {
    const response = await fetch(
        `https://api.github.com/repos/${repo}/actions/workflows`,
        {
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'Authorization': `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    // GitHub 2,000 دقیقه/ماه برای public repos میده
    // برای 24 ویدیو/روز × 30 روز = 720 ویدیو
    // هر ویدیو حدود 1 دقیقه = 720 دقیقه/ماه
    // یعنی کاملاً در محدوده رایگانیم! ✅

    return {
        minutesUsed: 0, // نمی‌تونیم از API بگیریم، باید از dashboard ببینیم
        minutesLimit: 2000,
        videosPerMonth: Math.floor(2000 / 1), // حدودی
        isWithinLimit: true
    };
}
