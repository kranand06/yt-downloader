const fs = require("fs");
const os = require("os");
const path = require("path");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");

/**
 * Returns the directory used to cache downloaded CLI binaries.
 * @returns {string}
 */
function getBinDir() {
    return path.join(os.homedir(), ".yt-downloader", "bin");
}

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
 * Streams a binary file from a URL to disk atomically and marks it executable.
 * @param {string} url
 * @param {string} destPath
 */
async function downloadBinary(url, destPath) {
    const tmpPath = `${destPath}.tmp`;
    fs.mkdirSync(path.dirname(destPath), { recursive: true });

    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok || !response.body) {
        throw new Error(`Failed to download ${path.basename(destPath)} (${response.status} ${response.statusText})`);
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
 * Resolves a required binary from local cache, system PATH, or downloads it.
 * @param {{ command: string, binName: string, downloadUrl: string, quiet?: boolean }} config
 * @returns {Promise<string>}
 */
async function resolveBinary({ command, binName, downloadUrl, quiet = false }) {
    const cachedPath = path.join(getBinDir(), binName);
    if (fs.existsSync(cachedPath)) {
        return cachedPath;
    }

    const systemPath = findOnPath(command);
    if (systemPath) {
        return systemPath;
    }

    if (!downloadUrl) {
        throw new Error(
            `${command} not found and auto-install is unsupported on ${process.platform} (${process.arch}).`
        );
    }

    if (!quiet) {
        console.log(`${command} not found. Downloading official binary...`);
    }

    await downloadBinary(downloadUrl, cachedPath);

    if (!quiet) {
        console.log(`${command} installed at: ${cachedPath}`);
    }

    return cachedPath;
}

module.exports = {
    downloadBinary,
    findOnPath,
    getBinDir,
    resolveBinary
};
