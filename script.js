// ======================================================
// COSMIC TRANSLATOR — COMPLETE SCRIPT.JS
// ======================================================


// ------------------------------------------------------
// 1. GET ALL HTML ELEMENTS
// ------------------------------------------------------

const sourceLanguage =
    document.getElementById("sourceLanguage");

const targetLanguage =
    document.getElementById("targetLanguage");

const sourceText =
    document.getElementById("sourceText");

const translatedText =
    document.getElementById("translatedText");

const translateButton =
    document.getElementById("translateButton");

const swapButton =
    document.getElementById("swapButton");

const copyButton =
    document.getElementById("copyButton");

const clearButton =
    document.getElementById("clearButton");

const characterCount =
    document.getElementById("characterCount");

const statusMessage =
    document.getElementById("statusMessage");

const translatorCard =
    document.getElementById("translatorCard");

const cursorGlow =
    document.querySelector(".cursor-glow");


// ------------------------------------------------------
// 2. GEMINI API SETTINGS
// ------------------------------------------------------

// IMPORTANT:
// Delete the key you shared earlier.
// Create a NEW Gemini API key.
// Paste the complete new key between the quotation marks.
//
// Do not include dots such as "...".
// Do not add spaces before or after the key.
// Do not share the new key with anyone.

const GEMINI_API_KEY = "const GEMINI_API_KEY = "PASTE_YOUR_API_KEY_HERE";";


// The script will try these models one by one.
// This helps if one model is unavailable for your project.

const GEMINI_MODELS = [
    "gemini-3-flash-preview"
];


// ------------------------------------------------------
// 3. CHECK THAT ALL REQUIRED ELEMENTS EXIST
// ------------------------------------------------------

const requiredElements = {
    sourceLanguage,
    targetLanguage,
    sourceText,
    translatedText,
    translateButton,
    swapButton,
    copyButton,
    clearButton,
    characterCount,
    statusMessage
};

for (const [name, element] of Object.entries(requiredElements)) {
    if (!element) {
        console.error(
            `HTML element not found: ${name}`
        );
    }
}


// ------------------------------------------------------
// 4. CHARACTER COUNTER
// ------------------------------------------------------

sourceText.addEventListener("input", () => {
    const currentLength =
        sourceText.value.length;

    characterCount.textContent =
        `${currentLength} / 500`;
});


// ------------------------------------------------------
// 5. TRANSLATE BUTTON
// ------------------------------------------------------

translateButton.addEventListener(
    "click",
    translateText
);


// ------------------------------------------------------
// 6. COMPLETE TRANSLATION FUNCTION
// ------------------------------------------------------

async function translateText() {
    const text =
        sourceText.value.trim();

    const sourceCode =
        sourceLanguage.value;

    const targetCode =
        targetLanguage.value;

    const sourceName =
        sourceLanguage.options[
            sourceLanguage.selectedIndex
        ].text;

    const targetName =
        targetLanguage.options[
            targetLanguage.selectedIndex
        ].text;

    clearStatus();

    // Check input
    if (!text) {
        showStatus(
            "Please enter some text.",
            "error"
        );

        sourceText.focus();
        return;
    }

    // Check API key
    if (!GEMINI_API_KEY) {
    showStatus(
        "Please paste your Gemini API key in script.js.",
        "error"
    );

    return;
}
    // Check whether the full key was copied
    if (
        GEMINI_API_KEY.includes("...") ||
        GEMINI_API_KEY.length < 30
    ) {
        showStatus(
            "The API key appears incomplete. Copy the complete key using the Copy key button.",
            "error"
        );

        return;
    }

    // Same language
    if (sourceCode === targetCode) {
        translatedText.value = text;

        showStatus(
            "Both selected languages are the same.",
            "success"
        );

        return;
    }

    setLoadingState(true);

    translatedText.value = "";

    showStatus(
        "Connecting to Gemini...",
        "loading"
    );

    let translatedResult = "";
    let finalError = null;

    // Try the available models one by one
    for (const model of GEMINI_MODELS) {
        try {
            console.log(
                `Trying Gemini model: ${model}`
            );

            showStatus(
                `Translating with ${model}...`,
                "loading"
            );

            translatedResult =
                await requestGeminiTranslation({
                    model,
                    text,
                    sourceName,
                    targetName
                });

            if (translatedResult) {
                break;
            }
        } catch (error) {
            console.error(
                `${model} failed:`,
                error
            );

            finalError = error;

            // Do not try another model when the key itself is invalid
            if (
                error.message
                    .toLowerCase()
                    .includes("api key")
            ) {
                break;
            }
        }
    }

    if (translatedResult) {
        translatedText.value =
            translatedResult;

        applyTextDirection(
            translatedText,
            targetCode
        );

        showStatus(
            "Translation completed.",
            "success"
        );
    } else {
        translatedText.value = "";

        showStatus(
            createFriendlyErrorMessage(
                finalError
            ),
            "error"
        );
    }

    setLoadingState(false);
}


// ------------------------------------------------------
// 7. SEND REQUEST TO GEMINI
// ------------------------------------------------------

async function requestGeminiTranslation({
    model,
    text,
    sourceName,
    targetName
}) {
    const prompt = `
You are a professional language translator.

Translate the following text from ${sourceName} to ${targetName}.

Strict instructions:
1. Return only the translated text.
2. Do not explain the translation.
3. Do not add quotation marks.
4. Do not add headings.
5. Preserve the original meaning and tone.
6. Preserve names, numbers and paragraph breaks.
7. Use natural and grammatically correct ${targetName}.
8. Do not answer or respond to the content; only translate it.

Text:
${text}
    `.trim();

    const apiURL =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const response = await fetch(
        apiURL,
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/json",

                "x-goog-api-key":
                    GEMINI_API_KEY.trim()
            },

            body: JSON.stringify({
                contents: [
                    {
                        role: "user",

                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ],

                generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 1200
                }
            })
        }
    );

    const data =
        await response.json();

    console.log(
        `Gemini response from ${model}:`,
        data
    );

    if (!response.ok) {
        const apiError =
            data?.error?.message ||
            `Gemini API returned status ${response.status}.`;

        throw new Error(apiError);
    }

    const result =
        data?.candidates?.[0]
            ?.content?.parts
            ?.map(part => part.text || "")
            .join("")
            .trim();

    if (!result) {
        const blockReason =
            data?.promptFeedback?.blockReason;

        if (blockReason) {
            throw new Error(
                `The request was blocked: ${blockReason}`
            );
        }

        throw new Error(
            "Gemini returned an empty translation."
        );
    }

    return cleanTranslation(result);
}


// ------------------------------------------------------
// 8. CLEAN GEMINI OUTPUT
// ------------------------------------------------------

function cleanTranslation(result) {
    let cleaned =
        result.trim();

    // Remove Markdown code fences
    cleaned = cleaned.replace(
        /^```(?:text)?\s*/i,
        ""
    );

    cleaned = cleaned.replace(
        /\s*```$/i,
        ""
    );

    // Remove surrounding quotation marks
    if (
        cleaned.startsWith('"') &&
        cleaned.endsWith('"')
    ) {
        cleaned =
            cleaned.slice(1, -1);
    }

    return cleaned.trim();
}


// ------------------------------------------------------
// 9. FRIENDLY ERROR MESSAGES
// ------------------------------------------------------

function createFriendlyErrorMessage(error) {
    if (!error) {
        return (
            "Translation failed. Open the browser Console for more details."
        );
    }

    const message =
        error.message || String(error);

    const lowerMessage =
        message.toLowerCase();

    if (
        lowerMessage.includes(
            "api key not valid"
        ) ||
        lowerMessage.includes(
            "invalid api key"
        )
    ) {
        return (
            "Your API key is invalid or disabled. Delete the exposed key, create a new key in Google AI Studio, and paste the complete new key into script.js."
        );
    }

    if (
        lowerMessage.includes("leaked") ||
        lowerMessage.includes("compromised")
    ) {
        return (
            "Google has disabled this exposed key. Create a new Gemini API key and do not share it."
        );
    }

    if (
        lowerMessage.includes("quota") ||
        lowerMessage.includes("429") ||
        lowerMessage.includes(
            "resource_exhausted"
        )
    ) {
        return (
            "The free Gemini quota is currently exhausted. Wait and try again later."
        );
    }

    if (
        lowerMessage.includes("404") ||
        lowerMessage.includes(
            "not found"
        )
    ) {
        return (
            "The selected Gemini model is unavailable for this project."
        );
    }

    if (
        lowerMessage.includes(
            "failed to fetch"
        ) ||
        lowerMessage.includes("network")
    ) {
        return (
            "The browser could not connect to Gemini. Check your internet connection and run the page through Live Server."
        );
    }

    if (
        lowerMessage.includes("permission") ||
        lowerMessage.includes("403")
    ) {
        return (
            "This API key does not have permission to use the Gemini API."
        );
    }

    return message;
}


// ------------------------------------------------------
// 10. BUTTON LOADING STATE
// ------------------------------------------------------

function setLoadingState(isLoading) {
    translateButton.disabled =
        isLoading;

    setTranslateButtonText(
        isLoading
            ? "Translating..."
            : "Translate Message"
    );
}


function setTranslateButtonText(message) {
    const textElement =
        translateButton.querySelector(
            "span:first-child"
        );

    if (textElement) {
        textElement.textContent =
            message;
    } else {
        translateButton.textContent =
            message;
    }
}


// ------------------------------------------------------
// 11. STATUS MESSAGE
// ------------------------------------------------------

function showStatus(message, type) {
    statusMessage.textContent =
        message;

    statusMessage.dataset.status =
        type;
}


function clearStatus() {
    statusMessage.textContent = "";

    delete statusMessage.dataset.status;
}


// ------------------------------------------------------
// 12. LANGUAGE SWAP
// ------------------------------------------------------

swapButton.addEventListener(
    "click",
    () => {
        const previousSourceLanguage =
            sourceLanguage.value;

        sourceLanguage.value =
            targetLanguage.value;

        targetLanguage.value =
            previousSourceLanguage;

        const previousSourceText =
            sourceText.value;

        sourceText.value =
            translatedText.value;

        translatedText.value =
            previousSourceText;

        characterCount.textContent =
            `${sourceText.value.length} / 500`;

        applyTextDirection(
            sourceText,
            sourceLanguage.value
        );

        applyTextDirection(
            translatedText,
            targetLanguage.value
        );

        clearStatus();

        swapButton.classList.add(
            "swap-active"
        );

        window.setTimeout(() => {
            swapButton.classList.remove(
                "swap-active"
            );
        }, 500);
    }
);


// ------------------------------------------------------
// 13. CHANGE TEXT DIRECTION FOR ARABIC AND URDU
// ------------------------------------------------------

sourceLanguage.addEventListener(
    "change",
    () => {
        applyTextDirection(
            sourceText,
            sourceLanguage.value
        );
    }
);


targetLanguage.addEventListener(
    "change",
    () => {
        applyTextDirection(
            translatedText,
            targetLanguage.value
        );
    }
);


function applyTextDirection(
    element,
    languageCode
) {
    const rightToLeftLanguages = [
        "ar",
        "ur"
    ];

    if (
        rightToLeftLanguages.includes(
            languageCode
        )
    ) {
        element.dir = "rtl";
        element.style.textAlign = "right";
    } else {
        element.dir = "ltr";
        element.style.textAlign = "left";
    }
}


// ------------------------------------------------------
// 14. COPY TRANSLATION
// ------------------------------------------------------

copyButton.addEventListener(
    "click",
    async () => {
        const text =
            translatedText.value.trim();

        if (!text) {
            showStatus(
                "There is nothing to copy.",
                "error"
            );

            return;
        }

        try {
            await navigator.clipboard.writeText(
                text
            );

            showStatus(
                "Translation copied.",
                "success"
            );
        } catch (error) {
            console.error(
                "Clipboard error:",
                error
            );

            // Fallback for browsers where Clipboard API fails
            translatedText.select();

            document.execCommand("copy");

            showStatus(
                "Translation copied.",
                "success"
            );
        }
    }
);


// ------------------------------------------------------
// 15. CLEAR BUTTON
// ------------------------------------------------------

clearButton.addEventListener(
    "click",
    () => {
        sourceText.value = "";
        translatedText.value = "";

        characterCount.textContent =
            "0 / 500";

        clearStatus();

        sourceText.focus();
    }
);


// ------------------------------------------------------
// 16. CTRL + ENTER TO TRANSLATE
// ------------------------------------------------------

sourceText.addEventListener(
    "keydown",
    event => {
        if (
            event.ctrlKey &&
            event.key === "Enter"
        ) {
            event.preventDefault();

            translateText();
        }
    }
);


// ------------------------------------------------------
// 17. 3D CARD MOVEMENT
// ------------------------------------------------------

if (translatorCard) {
    translatorCard.addEventListener(
        "mousemove",
        event => {
            const cardRect =
                translatorCard
                    .getBoundingClientRect();

            const mouseX =
                event.clientX -
                cardRect.left;

            const mouseY =
                event.clientY -
                cardRect.top;

            const centerX =
                cardRect.width / 2;

            const centerY =
                cardRect.height / 2;

            const rotateY =
                (
                    (mouseX - centerX) /
                    centerX
                ) * 4;

            const rotateX =
                (
                    (centerY - mouseY) /
                    centerY
                ) * 4;

            translatorCard.style.transform =
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }
    );

    translatorCard.addEventListener(
        "mouseleave",
        () => {
            translatorCard.style.transform =
                "rotateX(0deg) rotateY(0deg)";
        }
    );
}


// ------------------------------------------------------
// 18. CURSOR GLOW
// ------------------------------------------------------

if (cursorGlow) {
    document.addEventListener(
        "mousemove",
        event => {
            cursorGlow.style.left =
                `${event.clientX}px`;

            cursorGlow.style.top =
                `${event.clientY}px`;
        }
    );
}


// ------------------------------------------------------
// 19. INITIAL PAGE SETTINGS
// ------------------------------------------------------

window.addEventListener(
    "DOMContentLoaded",
    () => {
        applyTextDirection(
            sourceText,
            sourceLanguage.value
        );

        applyTextDirection(
            translatedText,
            targetLanguage.value
        );

        sourceText.focus();

        console.log(
            "Cosmic Translator JavaScript loaded successfully."
        );
    }
);