const { getFfmpegPath } = require("./ffmpeg");
const { getYtDlpPath } = require("./ytDlp");

/**
 * Ensures both yt-dlp and ffmpeg binaries are available and returns their paths.
 * @param {{ quiet?: boolean }} [options]
 * @returns {Promise<{ ytDlpPath: string, ffmpegPath: string }>}
 */
async function ensurePackages(options = {}) {
    const ffmpegPath = getFfmpegPath();
    const ytDlpPath = await getYtDlpPath(options);
    return { ytDlpPath, ffmpegPath };
}

module.exports = {
    ensurePackages,
    getFfmpegPath,
    getYtDlpPath
};
