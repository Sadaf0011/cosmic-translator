# cosmic-translator

Cosmic Translator is a multilingual translation webpage with a space-inspired interactive interface.

The project uses HTML, CSS, JavaScript, and the Gemini API to translate text between selected languages.

## Features

- Text translation using Gemini API
- English, Hindi, French, Spanish, German, Arabic, and Urdu support
- Source and target language selection
- Language swap button
- Copy translated text
- Clear input text
- Character counter
- Right-to-left text support for Arabic and Urdu
- `Ctrl + Enter` keyboard shortcut
- Interactive 3D card movement
- Cursor glow effect
- Responsive webpage layout

## Technologies Used

- HTML
- CSS
- JavaScript
- Gemini API
- Git
- GitHub

## Project Files

```text
cosmic-translator/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How It Works

1. The user enters text.
2. The user selects the source and target languages.
3. JavaScript sends the translation request to the Gemini API.
4. The translated result appears in the output box.
5. The user can copy the translation or swap the selected languages.

## Run Locally

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/cosmic-translator.git
```

Open the project folder:

```bash
cd cosmic-translator
```

Open the folder in Visual Studio Code.

Add your Gemini API key in `script.js`:

```javascript
const GEMINI_API_KEY = "YOUR_API_KEY";
```

Then open `index.html` using the Live Server extension.

## API Key Security

The API key should not be committed to a public GitHub repository.

Before uploading the project, replace the real key with:

```javascript
const GEMINI_API_KEY = "YOUR_API_KEY";
```

For a public live version, the API key should be stored securely using a serverless function or backend environment variable.

## Current Language Support

- English
- Hindi
- French
- Spanish
- German
- Arabic
- Urdu

## Author

Sadaf

## Project Status

The core translation webpage and interface are complete. Public deployment requires secure handling of the Gemini API key.
