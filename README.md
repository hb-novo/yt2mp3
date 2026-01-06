# YouTube to MP3 Converter

A modern, responsive web application to convert YouTube videos to MP3 audio files. Built with vanilla HTML, CSS, and JavaScript, designed to be hosted on GitHub Pages.

![YouTube to MP3 Converter](https://img.shields.io/badge/YouTube-MP3%20Converter-blue)
![GitHub Pages](https://img.shields.io/badge/GitHub-Pages-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

- 🎵 **Fast Conversion** - Convert videos to MP3 in seconds
- 🎧 **High Quality** - Up to 320kbps audio quality
- 📱 **Responsive Design** - Works on all devices
- 🔒 **Privacy Focused** - No server-side data storage
- ⚡ **PWA Support** - Install as an app on your device
- 🌙 **Dark Mode** - Easy on the eyes

## 🚀 Quick Start

### Option 1: Use as-is (Recommended)

This converter uses public APIs for conversion. Simply paste a YouTube URL and the app will attempt to convert it.

### Option 2: Self-hosted API

For more reliable conversions, you can run your own backend:

```bash
# Example using cobalt API
git clone https://github.com/imputrescent/cobalt
cd cobalt
docker-compose up -d
```

Then update `script.js` to point to your local API.

## 📦 Installation

### Deploy to GitHub Pages

1. **Fork this repository**
   - Click the "Fork" button at the top right of this page
   - Or use GitHub CLI: `gh repo fork your-username/your-repo`

2. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Under "Source", select "main" branch (or "gh-pages")
   - Click Save

3. **Access your converter**
   - Your app will be available at: `https://yourusername.github.io/repository-name/`

### Deploy to Netlify (Alternative)

1. Drag and drop the project folder to Netlify
2. Your app will be deployed instantly

### Deploy to Vercel (Alternative)

```bash
npm i -g vercel
vercel
```

## 🛠️ Development

### Local Development

```bash
# Clone the repository
git clone https://github.com/your-username/youtube-to-mp3.git
cd youtube-to-mp3

# Serve locally (using Python)
python -m http.server 8000

# Or using Node.js
npx serve .

# Or using PHP
php -S localhost:8000
```

### Project Structure

```
youtube-to-mp3/
├── index.html      # Main HTML file
├── style.css       # Stylesheet
├── script.js       # Main JavaScript file
├── manifest.json   # PWA manifest
├── sw.js           # Service worker
├── .nojekyll       # GitHub Pages config
└── README.md       # This file
```

## 🔧 Configuration

### Changing API Endpoints

Edit `script.js` to use different conversion APIs:

```javascript
this.apis = [
    {
        name: 'your-api',
        download: async (url, quality) => {
            // Your custom API integration
        }
    }
];
```

### Adding Custom Styles

Edit `style.css` to customize colors and appearance:

```css
:root {
    --primary: #your-color;
    --bg: #your-background;
}
```

## 📱 PWA Features

This app supports Progressive Web App features:

- **Installable** - Add to home screen on mobile
- **Offline Support** - Works without internet (basic UI)
- **Fast Loading** - Cached assets for quick access

## ⚠️ Limitations & Notes

1. **API Dependencies** - This client-side app relies on external APIs for conversion
2. **Rate Limiting** - Public APIs may have usage limits
3. **CORS Issues** - Some APIs may block cross-origin requests
4. **Legal Notice** - Use only for personal, non-commercial purposes
5. **YouTube Terms** - Respect YouTube's Terms of Service

## 🔒 Privacy

- No user data is stored or tracked
- No analytics or cookies
- All processing is done client-side or via trusted APIs

## 🐛 Troubleshooting

### Conversion Fails

1. Check if the YouTube URL is valid
2. Try a different video
3. Ensure internet connectivity
4. Clear browser cache

### API Errors

If you see API errors:
- The public API may be temporarily unavailable
- Consider self-hosting the cobalt API
- Try again later

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Cobalt API](https://github.com/imputrescent/cobalt) - Powerful media downloader
- [YouTube oEmbed](https://oembed.com/) - Video metadata
- [Noembed](https://noembed.com/) - Simple oEmbed proxy

---

**⭐ Star this repo if you found it useful!**
