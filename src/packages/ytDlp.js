const { resolveBinary } = require("./binaryHelper");

/**
 * Returns the official yt-dlp release asset name and local executable name.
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
 * Resolves the yt-dlp binary path, downloading the latest release if missing.
 * @param {{ quiet?: boolean }} [options]
 * @returns {Promise<string>}
 */
function getYtDlpPath(options = {}) {
    const { assetName, binName } = getReleaseAssetInfo();
    const downloadUrl = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${assetName}`;

    return resolveBinary({
        command: "yt-dlp",
        binName,
        downloadUrl,
        quiet: options.quiet
    });
}

module.exports = {
    getReleaseAssetInfo,
    getYtDlpPath
};
