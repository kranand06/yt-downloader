const fs = require("fs");
const os = require("os");
const path = require("path");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const { findOnPath } = require("./ffmpeg");

const BIN_DIR = path.join(os.homedir(), ".yt-downloader", "bin");

/**
 * Returns the official yt-dlp release asset name and local executable name
 * for the current platform and architecture.
 * @returns {{ assetName: string, binName: string }}
 */
function getReleaseAssetInfo() {
    const { platform, arch } = process;

    if (platform === "win32") {
        return { assetName: "yt-dlp.exe", binName: "yt-dlp.exe" };
    }

    if (platform === "darwin") {
        return { assetName: "yt-dlp_macos", binName: "yt-dlp" };
    }

    if (platform === "linux") {
        const assetName = arch === "arm64" ? "yt-dlp_linux_aarch64" : "yt-dlp_linux";
        return { assetName, binName: "yt-dlp" };
    }

    throw new Error(`Unsupported platform for auto-installing yt-dlp: ${platform} (${arch})`);
}

/**
 * Downloads the latest official yt-dlp binary into ~/.yt-downloader/bin.
 * @param {string} destPath
 * @param {string} assetName
 */
async function downloadYtDlp(destPath, assetName) {
    const url = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${assetName}`;
    const tmpPath = `${destPath}.tmp`;

    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok || !response.body) {
        throw new Error(`Failed to download yt-dlp (${response.status} ${response.statusText})`);
    }

    try {
        await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(tmpPath));
        if (process.platform !== "win32") {
            fs.chmodSync(tmpPath, 0o755);
        }
        fs.renameSync(tmpPath, destPath);
    } catch (error) {
        fs.rmSync(tmpPath, { force: true });
        throw error;
    }
}

/**
 * Resolves the yt-dlp binary path from cache or system PATH, downloading it
 * automatically if missing.
 * @param {{ quiet?: boolean }} [options]
 * @returns {Promise<string>}
 */
async function getYtDlpPath(options = {}) {
    const { assetName, binName } = getReleaseAssetInfo();
    const cachedPath = path.join(BIN_DIR, binName);

    if (fs.existsSync(cachedPath)) {
        return cachedPath;
    }

    const systemYtDlp = findOnPath("yt-dlp");
    if (systemYtDlp) {
        return systemYtDlp;
    }

    if (!options.quiet) {
        console.log("yt-dlp not found. Downloading latest official binary...");
    }

    await downloadYtDlp(cachedPath, assetName);

    if (!options.quiet) {
        console.log(`yt-dlp installed at: ${cachedPath}`);
    }

    return cachedPath;
}

module.exports = {
    BIN_DIR,
    getReleaseAssetInfo,
    getYtDlpPath
};
