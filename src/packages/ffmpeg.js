const fs = require("fs");
const path = require("path");

/**
 * Checks if an executable exists on the system PATH.
 * @param {string} command
 * @returns {string | null}
 */
function findOnPath(command) {
    const pathEnv = process.env.PATH || "";
    const dirs = pathEnv.split(path.delimiter).filter(Boolean);
    const exts = process.platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];

    for (const dir of dirs) {
        for (const ext of exts) {
            const candidate = path.join(dir, `${command}${ext}`);
            try {
                fs.accessSync(candidate, fs.constants.X_OK);
                return candidate;
            } catch {
                // Not found or not executable in this directory.
            }
        }
    }

    return null;
}

/**
 * Resolves the ffmpeg binary path, preferring the bundled ffmpeg-static binary
 * and falling back to a system-installed ffmpeg on PATH.
 * @returns {string}
 */
function getFfmpegPath() {
    let ffmpegStatic = null;
    try {
        ffmpegStatic = require("ffmpeg-static");
    } catch {
        // ffmpeg-static may not be installed yet or may be unavailable.
    }

    if (ffmpegStatic && fs.existsSync(ffmpegStatic)) {
        return ffmpegStatic;
    }

    const systemFfmpeg = findOnPath("ffmpeg");
    if (systemFfmpeg) {
        return systemFfmpeg;
    }

    throw new Error(
        "ffmpeg binary not found. Reinstall dependencies or install ffmpeg manually."
    );
}

module.exports = {
    findOnPath,
    getFfmpegPath
};
