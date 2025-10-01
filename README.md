# Gemini AI Page Analyzer Chrome Extension

A powerful Chrome extension that leverages Google's Gemini AI to analyze the content of any web page. Users can provide custom prompts to get summaries, key insights, data extraction, or any other analysis directly within their browser, with options to export the results.

## ✨ Features

*   **AI-Powered Page Analysis:** Utilize the Gemini AI model to process web page content based on your specific prompts.
*   **Custom Prompts:** Enter any prompt to guide the AI's analysis, from summarization to detailed data extraction.
*   **Content Options:** Choose to analyze the raw HTML content or just the visible text content of a page.
*   **Formatted Results:** View AI-generated analysis presented in a clean, Markdown-like format directly in the extension popup.
*   **Export Functionality:** Easily export the analysis results to a `.txt` or `.csv` file.
*   **Prompt Preview:** See the full prompt (including page content) that will be sent to the Gemini API before analysis.
*   **User-Friendly Interface:** An intuitive popup UI designed for ease of use.

## 🚀 Installation

To install this extension:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/bintadik/gemini-ai-page-analyzer.git
    ```
2.  **Open Chrome Extensions:**
    *   Navigate to `chrome://extensions` in your Chrome browser.
    *   Alternatively, click the three dots menu -> More Tools -> Extensions.
3.  **Enable Developer Mode:** Toggle on "Developer mode" in the top-right corner.
4.  **Load Unpacked:** Click the "Load unpacked" button.
5.  **Select the folder:** Browse to the cloned `gemini-ai-page-analyzer` directory and select it.
6.  The "Gemini AI Page Analyzer" extension should now appear in your extensions list and as an icon in your browser toolbar.

## 🔑 Configuration

Before using the extension, you must provide your Google Gemini API Key:

1.  Open the `popup.js` file located in the extension's directory.
2.  Locate the line:
    ```javascript
    const API_KEY = 'YOUR GEMINI API KEY';
    ```
3.  Replace `'YOUR GEMINI API KEY'` with your actual Gemini API key.
    *   You can obtain a Gemini API key from the Google AI Studio: [https://aistudio.google.com/](https://aistudio.google.com/)

## 💡 Usage

1.  **Navigate to a Web Page:** Go to any web page you wish to analyze.
2.  **Open the Extension:** Click on the "Gemini AI Page Analyzer" icon in your Chrome toolbar.
3.  **Enter Your Prompt:** In the textarea, type your analysis request (e.g., "Summarize this article," "Extract all product names," "Identify key takeaways").
4.  **Choose Options:**
    *   **"Show prompt preview"**: Toggle this checkbox to see the exact text (your prompt + page content) that will be sent to the Gemini API.
    *   **"Include HTML"**: Check this to send the page's full HTML structure to the AI. Uncheck it to send only the visible text content.
5.  **Analyze:** Click the "Analyze Page" button.
6.  **View Results:** The AI-generated analysis will appear in the result area below the buttons. A loading indicator will show while the AI is processing.
7.  **Export Results (Optional):**
    *   Click "Export TXT" to download the analysis as a plain text file.
    *   Click "Export CSV" to download the analysis in CSV format.

## ⚙️ How It Works (Flow)

The following diagram illustrates the workflow of the Gemini AI Page Analyzer extension:

```mermaid
graph TD
    A[User opens Extension Popup] --> B[User inputs Prompt & Options]
    B --> C[User clicks Analyze Page]
    C --> D[Extension gets Active Tab Content]
    D --> E[Injects script to retrieve HTML/Text]
    E --> F[Extension constructs Gemini API Prompt]
    F --> G[Combines user prompt + page content]
    G --> H[Call Gemini API]
    H --> I[Requires API_KEY from popup.js]
    I --> J[Gemini API processes & returns Analysis]
    J --> K[Extension displays Formatted Result in Popup]
    K --> L{User can Export Result?}
    L -->|Yes - TXT or CSV| M[Download File via chrome.downloads]
    L -->|No| N[End]
```

## 📂 Project Structure

*   `manifest.json`: Defines the extension's metadata, permissions, background script, and popup.
*   `background.js`: A service worker that handles background tasks, such as listening for installation events.
*   `popup.html`: The user interface of the extension, containing input fields, buttons, and the display area for results.
*   `popup.js`: The core logic of the extension, responsible for:
    *   Fetching content from the active tab using `chrome.scripting`.
    *   Constructing the prompt for the Gemini AI.
    *   Making API calls to the Google Gemini service.
    *   Displaying and formatting the AI's response in the popup.
    *   Handling export functionalities (TXT, CSV).

## 🛠️ Technologies Used

*   **HTML5**
*   **CSS3**
*   **JavaScript (ES6+)**
*   **Chrome Extension APIs** (`chrome.tabs`, `chrome.scripting`, `chrome.downloads`, `chrome.storage`)
*   **Google Gemini API** (using the `gemini-2.0-flash` model)

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).