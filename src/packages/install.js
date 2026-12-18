const { ensurePackages } = require("./index");

async function runPostinstall() {
    try {
        await ensurePackages();
    } catch (error) {
        console.warn(
            `[yt-downloader] Could not pre-install dependencies (${error.message}). They will be downloaded on first run.`
        );
    }
}

runPostinstall();
