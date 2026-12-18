const { resolveBinary } = require("./binaryHelper");

const FFMPEG_TAG = "b6.1.1";

const ASSET_MAP = {
    "darwin:arm64": "ffmpeg-darwin-arm64",
    "darwin:x64": "ffmpeg-darwin-x64",
    "linux:x64": "ffmpeg-linux-x64",
    "linux:arm64": "ffmpeg-linux-arm64",
    "linux:arm": "ffmpeg-linux-arm",
    "linux:ia32": "ffmpeg-linux-ia32",
    "win32:x64": "ffmpeg-win32-x64"
};

/**
 * Resolves the ffmpeg binary path, downloading a static build if missing.
 * @param {{ quiet?: boolean }} [options]
 * @returns {Promise<string>}
 */
function getFfmpegPath(options = {}) {
    const key = `${process.platform}:${process.arch}`;
    const assetName = ASSET_MAP[key];
    const binName = process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg";
    const downloadUrl = assetName
        ? `https://github.com/eugeneware/ffmpeg-static/releases/download/${FFMPEG_TAG}/${assetName}`
        : "";

    return resolveBinary({
        command: "ffmpeg",
        binName,
        downloadUrl,
        quiet: options.quiet
    });
}

module.exports = {
    getFfmpegPath
};
