#!/usr/bin/env node

const { spawn } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { ensurePackages } = require("./src/packages");

const VALID_RESOLUTIONS = ["360", "480", "720", "1080", "1440", "2160"];

async function main() {
    // Command arguments
    const url = process.argv[2];
    const type = (process.argv[3] || "mp4").toLowerCase();
    const resolution = process.argv[4] || "1080";

    // Download directory
    const downloadDir = path.join(os.homedir(), "Downloads");

    // Validate input
    if (!url) {
        console.error("Usage: yt <URL> [mp4/mp3] [resolution]");
        process.exit(1);
    }

    if (!["mp4", "mp3"].includes(type)) {
        console.error("Invalid type. Use mp4 or mp3.");
        process.exit(1);
    }

    if (type === "mp4" && !VALID_RESOLUTIONS.includes(resolution)) {
        console.error(`Invalid resolution. Choose from: ${VALID_RESOLUTIONS.join(", ")}.`);
        process.exit(1);
    }

    // Ensure yt-dlp and ffmpeg binaries are available
    let ytDlpPath;
    let ffmpegPath;
    try {
        ({ ytDlpPath, ffmpegPath } = await ensurePackages());
    } catch (error) {
        console.error("Failed to prepare required packages:", error.message);
        process.exit(1);
    }

    // Create download directory if missing
    fs.mkdirSync(downloadDir, { recursive: true });

    // Configure yt-dlp
    let args;

    if (type === "mp3") {
        args = [
            "-x",
            "--audio-format", "mp3",
            "--audio-quality", "0"
        ];
    } else {
        const format =
            `bestvideo[height<=${resolution}][ext=mp4]+bestaudio[ext=m4a]/` +
            `bestvideo[height<=${resolution}]+bestaudio/` +
            `best[height<=${resolution}]/best`;

        args = [
            "-f", format,
            "--merge-output-format", "mp4"
        ];
    }

    // Common arguments
    args.push(
        "--ffmpeg-location", ffmpegPath,
        "--no-playlist",
        "-o", path.join(downloadDir, "%(title)s.%(ext)s"),
        "--",
        url
    );

    console.log("\nStarting download...");
    console.log(`Type: ${type.toUpperCase()}`);

    if (type === "mp4") {
        console.log(`Maximum resolution: ${resolution}p`);
    }

    console.log(`Destination: ${downloadDir}`);
    console.log("-----------------------------------\n");

    // Start download
    const downloader = spawn(ytDlpPath, args, { stdio: "inherit" });

    downloader.on("error", error => {
        console.error("Unable to start yt-dlp:", error.message);
        process.exit(1);
    });

    downloader.on("close", code => {
        if (code === 0) {
            console.log("\nDownload completed successfully!");
            console.log(`Saved in: ${downloadDir}`);
        } else {
            console.error(`\nDownload failed. Exit code: ${code}`);
            process.exit(code || 1);
        }
    });
}

main();
