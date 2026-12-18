# yt-downloader

A lightweight Node.js CLI wrapper around `yt-dlp` and `ffmpeg` to download YouTube videos as MP4 or audio as MP3 directly into your `~/Downloads` folder.

## Prerequisites

Make sure the following tools are installed on your system:

- [Node.js](https://nodejs.org/) (v18 or later)
- [yt-dlp](https://github.com/yt-dlp/yt-dlp)
- [ffmpeg](https://ffmpeg.org/)

On macOS with Homebrew:

```sh
brew install node yt-dlp ffmpeg
```

## Installation

Install directly from GitHub:

```sh
npm install -g github:kranand06/yt-downloader
```

Or clone the repository and link it locally:

```sh
git clone https://github.com/kranand06/yt-downloader.git
cd yt-downloader
npm link
```

## Usage

```sh
yt <URL> [mp4/mp3] [resolution]
```

### Examples

Download a video as MP4 (defaults to max `1080p`):

```sh
yt "https://www.youtube.com/watch?v=VIDEO_ID"
```

Download a video at a specific maximum resolution (`360`, `480`, `720`, `1080`, `1440`, or `2160`):

```sh
yt "https://www.youtube.com/watch?v=VIDEO_ID" mp4 720
```

Extract audio as MP3 (highest VBR quality):

```sh
yt "https://www.youtube.com/watch?v=VIDEO_ID" mp3
```

All downloaded files are saved to `~/Downloads` (`/Users/<username>/Downloads` on macOS).

## License

ISC
