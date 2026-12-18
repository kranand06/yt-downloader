const { getYtDlpPath } = require("./ytDlp");

async function runPostinstall() {
    try {
        await getYtDlpPath();
    } catch (error) {
        console.warn(
            `[yt-downloader] Could not pre-install yt-dlp (${error.message}). It will be downloaded on first run.`
        );
    }
}

runPostinstall();
