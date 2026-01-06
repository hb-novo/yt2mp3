// YouTube to MP3 Converter
// Uses public APIs for conversion

class YouTubeToMP3 {
    constructor() {
        // API endpoints - using multiple fallback options
        this.apis = [
            {
                name: 'cobalt',
                getInfo: async (videoId) => {
                    const response = await fetch(`https://api.cobalt.tools/api/json`, {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            url: `https://www.youtube.com/watch?v=${videoId}`,
                            vCodec: 'h264',
                            vQuality: '1080',
                            aFormat: 'mp3',
                            isAudioOnly: true
                        })
                    });
                    return response.json();
                },
                download: async (url, quality) => {
                    const response = await fetch(`https://api.cobalt.tools/api/json`, {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            url: url,
                            vCodec: 'h264',
                            vQuality: quality === '320' ? '1080' : quality === '256' ? '720' : '480',
                            aFormat: 'mp3',
                            isAudioOnly: true
                        })
                    });
                    return response.json();
                }
            },
            {
                name: 'y2mate',
                getInfo: async (videoId) => {
                    const response = await fetch(`https://www.yrns.org/api/v1/info?url=https://www.youtube.com/watch?v=${videoId}`);
                    return response.json();
                },
                download: async (url, quality) => {
                    const response = await fetch(`https://www.yrns.org/api/v1/download`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            url: url,
                            format: 'mp3',
                            quality: quality
                        })
                    });
                    return response.json();
                }
            }
        ];

        this.currentApiIndex = 0;
        this.init();
    }

    init() {
        this.form = document.getElementById('converter-form');
        this.urlInput = document.getElementById('youtube-url');
        this.convertBtn = document.getElementById('convert-btn');
        this.videoInfo = document.getElementById('video-info');
        this.videoThumbnail = document.getElementById('video-thumbnail');
        this.videoTitle = document.getElementById('video-title');
        this.videoChannel = document.getElementById('video-channel');
        this.videoDuration = document.getElementById('video-duration');
        this.qualityOptions = document.getElementById('quality-options');
        this.qualitySelect = document.getElementById('quality-select');
        this.downloadBtn = document.getElementById('download-btn');
        this.progressContainer = document.getElementById('progress-container');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        this.errorMessage = document.getElementById('error-message');
        this.errorText = document.getElementById('error-text');

        this.bindEvents();
    }

    bindEvents() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleConvert();
        });

        this.downloadBtn.addEventListener('click', () => {
            this.handleDownload();
        });

        // Auto-paste support
        this.urlInput.addEventListener('paste', async () => {
            setTimeout(() => {
                const url = this.urlInput.value.trim();
                if (this.isValidYouTubeURL(url)) {
                    this.handleConvert();
                }
            }, 100);
        });
    }

    isValidYouTubeURL(url) {
        const patterns = [
            /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=[\w-]{11}$/,
            /^(https?:\/\/)?(www\.)?youtube\.com\/embed\/[\w-]{11}$/,
            /^(https?:\/\/)?(www\.)?youtu\.be\/[\w-]{11}$/,
            /^(https?:\/\/)?(www\.)?youtube\.com\/shorts\/[\w-]{11}$/
        ];
        return patterns.some(pattern => pattern.test(url));
    }

    extractVideoId(url) {
        const patterns = [
            /youtube\.com\/watch\?v=([\w-]{11})/,
            /youtu\.be\/([\w-]{11})/,
            /youtube\.com\/embed\/([\w-]{11})/,
            /youtube\.com\/shorts\/([\w-]{11})/
        ];

        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) return match[1];
        }
        return null;
    }

    setLoading(loading) {
        this.convertBtn.disabled = loading;
        const btnText = this.convertBtn.querySelector('.btn-text');
        const btnLoader = this.convertBtn.querySelector('.btn-loader');

        if (loading) {
            btnText.classList.add('hidden');
            btnLoader.classList.remove('hidden');
        } else {
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
        }
    }

    showError(message) {
        this.errorText.textContent = message;
        this.errorMessage.classList.remove('hidden');
        this.videoInfo.classList.add('hidden');
        this.qualityOptions.classList.add('hidden');
        this.progressContainer.classList.add('hidden');
    }

    hideError() {
        this.errorMessage.classList.add('hidden');
    }

    async handleConvert() {
        const url = this.urlInput.value.trim();

        if (!url) {
            this.showError('Please enter a YouTube URL');
            return;
        }

        if (!this.isValidYouTubeURL(url)) {
            this.showError('Please enter a valid YouTube URL');
            return;
        }

        this.hideError();
        this.setLoading(true);
        this.videoInfo.classList.add('hidden');
        this.qualityOptions.classList.add('hidden');
        this.progressContainer.classList.add('hidden');

        try {
            const videoId = this.extractVideoId(url);
            
            // Get video info from YouTube oEmbed API
            const videoInfo = await this.getYouTubeInfo(videoId);
            
            if (videoInfo) {
                this.displayVideoInfo(videoInfo);
            }

            // Try conversion APIs
            let conversionResult = await this.tryConversionAPIs(url);

            if (conversionResult) {
                this.qualityOptions.classList.remove('hidden');
                this.currentDownloadUrl = conversionResult.url || conversionResult.downloadUrl;
                this.storeDownloadUrl(this.currentDownloadUrl);
            } else {
                // Fallback: Show direct download link approach
                this.showAlternativeMethods(url, videoId);
            }

        } catch (error) {
            console.error('Conversion error:', error);
            this.showError('Failed to convert video. Please try again.');
        } finally {
            this.setLoading(false);
        }
    }

    async getYouTubeInfo(videoId) {
        try {
            const response = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
            const data = await response.json();
            
            if (data.error) {
                // Fallback to alternative method
                return {
                    title: `YouTube Video ${videoId}`,
                    channel_name: 'Unknown',
                    thumbnail_url: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                    duration: ''
                };
            }

            return {
                title: data.title,
                channel_name: data.author_name,
                thumbnail_url: data.thumbnail_url,
                duration: data.duration || ''
            };
        } catch (error) {
            return {
                title: `YouTube Video ${videoId}`,
                channel_name: 'Unknown',
                thumbnail_url: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
                duration: ''
            };
        }
    }

    displayVideoInfo(info) {
        this.videoThumbnail.src = info.thumbnail_url;
        this.videoTitle.textContent = info.title;
        this.videoChannel.textContent = info.channel_name;
        this.videoDuration.textContent = info.duration || '0:00';
        
        this.videoInfo.classList.remove('hidden');
    }

    async tryConversionAPIs(url) {
        // Try multiple APIs in sequence
        for (let i = 0; i < this.apis.length; i++) {
            try {
                const api = this.apis[i];
                this.updateProgress(`Trying ${api.name} API...`);
                
                const result = await api.download(url, this.qualitySelect.value);
                
                if (result && (result.status === 'success' || result.status === 'stream' || result.url)) {
                    this.updateProgress('Conversion complete!');
                    return result;
                }
            } catch (error) {
                console.warn(`API ${this.apis[i].name} failed:`, error);
                continue;
            }
        }
        return null;
    }

    showAlternativeMethods(url, videoId) {
        this.showError('Automatic conversion is currently unavailable. Try these alternatives:\n\n' +
            '1. Use a desktop converter like 4K Video Downloader\n' +
            '2. Visit y2mate.com directly\n' +
            '3. Use browser extensions for YouTube downloads');
    }

    updateProgress(text) {
        this.progressContainer.classList.remove('hidden');
        this.progressText.textContent = text;
        this.progressFill.style.width = '50%';
    }

    storeDownloadUrl(url) {
        this.currentDownloadUrl = url;
        localStorage.setItem('yt2mp3_download_url', url);
        localStorage.setItem('yt2mp3_timestamp', Date.now().toString());
    }

    async handleDownload() {
        if (!this.currentDownloadUrl) {
            this.showError('No download URL available. Please convert a video first.');
            return;
        }

        try {
            this.downloadBtn.disabled = true;
            this.downloadBtn.innerHTML = `
                <svg class="btn-loader" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
                    <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"/>
                </svg>
                Downloading...
            `;

            // Open in new tab for download
            window.open(this.currentDownloadUrl, '_blank');

            this.downloadBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                Download Started!
            `;

            setTimeout(() => {
                this.downloadBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                        <polyline points="7 10 12 15 17 10"/>
                        <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Download MP3
                `;
                this.downloadBtn.disabled = false;
            }, 3000);

        } catch (error) {
            this.showError('Failed to start download. Please try again.');
            this.downloadBtn.disabled = false;
            this.downloadBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                Download MP3
            `;
        }
    }
}

// Alternative: Direct YouTube download approach using known methods
class AlternativeDownloader {
    constructor() {
        this.alternatives = [
            {
                name: 'SaveFrom',
                getUrl: (videoId) => `https://www.savefrom.net/download/${videoId}`
            },
            {
                name: 'Y2Mate',
                getUrl: (videoId) => `https://www.y2mate.com/youtube/${videoId}`
            },
            {
                name: 'SSYouTube',
                getUrl: (videoId) => `https://www.ssyoutube.com/watch?v=${videoId}`
            }
        ];
    }

    openAlternative(videoId) {
        const alternative = this.alternatives[0];
        window.open(alternative.getUrl(videoId), '_blank');
    }
}

// Initialize the converter when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const converter = new YouTubeToMP3();
    
    // Register service worker for offline support (optional)
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(() => {
            // Service worker registration failed, but that's okay
            console.log('Service worker not available');
        });
    }

    // Handle visibility change for progress updates
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            // Resume any paused operations
        }
    });
});

// PWA: Add to home screen prompt handling
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
});

window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
});
