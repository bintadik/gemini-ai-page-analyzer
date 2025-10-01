// Configuration
const API_KEY = 'YOUR GEMINI API KEY';
const API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent';

const CONFIG = {
  maxTextLength: 25000,
  maxTokens: 8192,
  temperature: 0.7
};

// Add styles for the UI
const styles = `
  .controls {
    margin-bottom: 16px;
    display: flex;
    gap: 12px;
    align-items: center;
  }
  .checkbox-wrapper {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .checkbox-wrapper label {
    font-size: 13px;
    color: #1F2328;
  }
  .section {
    margin-bottom: 20px;
    padding: 16px;
    background: white;
    border-radius: 6px;
    border: 1px solid #d0d7de;
  }
  .section h3 {
    margin-top: 0;
    margin-bottom: 12px;
    color: #1F2328;
    font-size: 14px;
    font-weight: 600;
  }
  .prompt-preview {
    background: #f6f8fa;
    padding: 16px;
    border-radius: 6px;
    font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;
    font-size: 12px;
    overflow: auto;
    max-height: 200px;
    white-space: pre-wrap;
  }
  .html-content {
    background: #f6f8fa;
    padding: 16px;
    border-radius: 6px;
    font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace;
    font-size: 12px;
    max-height: 300px;
    overflow: auto;
  }
  .analysis-result {
    background: white;
    padding: 16px;
    border-radius: 6px;
    font-size: 14px;
    line-height: 1.6;
  }
  .error {
    color: #cf222e;
    padding: 12px;
    background: #ffebe9;
    border-radius: 6px;
    font-size: 13px;
  }
`;

class PageAnalyzer {
  constructor() {
    this.initializeUI();
    this.setupEventListeners();
    this.currentData = null;
  }

  initializeUI() {
    // Add styles
    const styleSheet = document.createElement('style');
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);

    // Get UI elements
    this.elements = {
      analyzeButton: document.getElementById('analyze'),
      exportTxtButton: document.getElementById('exportTxt'),
      exportCsvButton: document.getElementById('exportCsv'),
      promptInput: document.getElementById('prompt'),
      resultDiv: document.getElementById('result'),
      loadingDiv: document.getElementById('loading'),
      previewCheckbox: document.getElementById('previewPrompt'),
      htmlModeCheckbox: document.getElementById('htmlMode')
    };
  }

  setupEventListeners() {
    this.elements.analyzeButton.addEventListener('click', () => this.handleAnalyze());
    this.elements.exportTxtButton.addEventListener('click', () => this.handleExport('txt'));
    this.elements.exportCsvButton.addEventListener('click', () => this.handleExport('csv'));
    this.elements.previewCheckbox.addEventListener('change', () => {
      if (this.elements.previewCheckbox.checked) {
        this.updatePromptPreview();
      } else {
        const previewSection = document.querySelector('.prompt-preview')?.closest('.section');
        if (previewSection) previewSection.remove();
      }
    });
  }

  async getPageContent() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab) {
      throw new Error('No active tab found');
    }

    if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
      throw new Error('Cannot access this page. Please try on a regular website.');
    }

    const content = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        return {
          title: document.title,
          metaDescription: document.querySelector('meta[name="description"]')?.content || '',
          fullHTML: document.documentElement.outerHTML,
          textContent: document.body.innerText,
          url: window.location.href
        };
      }
    });

    if (!content?.[0]?.result) {
      throw new Error('Could not retrieve page content');
    }

    return content[0].result;
  }

  createSection(title, content, className = '') {
    const section = document.createElement('div');
    section.className = 'section';
    section.innerHTML = `
      <h3>${title}</h3>
      <div class="${className}">${content}</div>
    `;
    return section;
  }

  showError(message) {
    this.elements.resultDiv.innerHTML = '';
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    this.elements.resultDiv.appendChild(errorDiv);
  }

  truncateHTML(html, maxLength = CONFIG.maxTextLength) {
    if (html.length <= maxLength) return html;
    let truncated = html.slice(0, maxLength);
    const lastClosingTag = truncated.lastIndexOf('>');
    return lastClosingTag !== -1 ? truncated.slice(0, lastClosingTag + 1) : truncated;
  }

  async callGeminiAPI(prompt) {
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: CONFIG.temperature,
          maxOutputTokens: CONFIG.maxTokens
        }
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`API Error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();

    if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
      throw new Error('Unexpected API response format');
    }

    return data.candidates[0].content.parts[0].text;
  }

  formatMarkdown(text) {
    return text
      .replace(/^(#+)\s+(.+)$/gm, (_, hashes, content) =>
        `<h${hashes.length}>${content}</h${hashes.length}>`)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/```(\w+)?\n([\s\S]+?)```/g, (_, lang, code) =>
        `<pre><code class="language-${lang || ''}">${code.trim()}</code></pre>`)
      .replace(/(?:^|\n)((?:- .*(?:\n|$))+)/g, (_, list) =>
        `<ul>${list.replace(/^- (.*)$/gm, '<li>$1</li>')}</ul>`)
      .replace(/(?:^|\n)((?:\d+\. .*(?:\n|$))+)/g, (_, list) =>
        `<ol>${list.replace(/^\d+\. (.*)$/gm, '<li>$1</li>')}</ol>`)
      .replace(/(?:^|\n)(?:> (.*)(?:\n|$))+/gm, (match) =>
        `<blockquote>${match.replace(/^> (.*)$/gm, '$1')}</blockquote>`)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
      .replace(/(?:^|\n)([^<>\n].+)(?:\n|$)/g, '<p>$1</p>')
      .replace(/\n+/g, '\n')
      .trim();
  }

  createAnalysisPrompt(pageData, prompt) {
    const useHTML = this.elements.htmlModeCheckbox.checked;
    // const content = useHTML ? this.truncateHTML(pageData.fullHTML) : pageData.textContent;
    const content = useHTML ? pageData.fullHTML : pageData.textContent;


    return `
Page Title: ${pageData.title}
URL: ${pageData.url}
Description: ${pageData.metaDescription}

User Prompt: ${prompt}

${useHTML ? 'Raw HTML Content:' : 'Page Text Content:'}
${content}${content.length < (useHTML ? pageData.fullHTML.length : pageData.textContent.length) ? '\n\n[Content truncated due to length...]' : ''}`;
  }

  updatePromptPreview() {
    if (!this.currentData || !this.elements.promptInput.value) return;

    const prompt = this.elements.promptInput.value.trim();
    const analysisPrompt = this.createAnalysisPrompt(this.currentData, prompt);

    // Remove existing preview if any
    const existingPreview = document.querySelector('.prompt-preview')?.closest('.section');
    if (existingPreview) existingPreview.remove();

    // Add new preview
    this.elements.resultDiv.insertBefore(
      this.createSection('Analysis Prompt Preview',
        analysisPrompt.replace(/</g, '&lt;').replace(/>/g, '&gt;'),
        'prompt-preview'),
      this.elements.resultDiv.firstChild
    );
  }

  async handleAnalyze() {
    const prompt = this.elements.promptInput.value.trim();
    if (!prompt) {
      alert('Please enter a prompt');
      return;
    }

    this.elements.loadingDiv.style.display = 'block';
    this.elements.resultDiv.innerHTML = '';

    try {
      // Get page content
      const pageData = await this.getPageContent();
      this.currentData = pageData;

      // Create the prompt
      const analysisPrompt = this.createAnalysisPrompt(pageData, prompt);

      // Show prompt preview if enabled
      if (this.elements.previewCheckbox.checked) {
        this.elements.resultDiv.appendChild(
          this.createSection('Analysis Prompt Preview',
            analysisPrompt.replace(/</g, '&lt;').replace(/>/g, '&gt;'),
            'prompt-preview')
        );
      }

      // Call API
      const result = await this.callGeminiAPI(analysisPrompt);
      this.currentData.analysis = result;

      // Show formatted result
      this.elements.resultDiv.appendChild(
        this.createSection('Analysis Result',
          this.formatMarkdown(result),
          'analysis-result')
      );

    } catch (error) {
      console.error('Error:', error);
      this.showError(`Error: ${error.message}`);
    } finally {
      this.elements.loadingDiv.style.display = 'none';
    }
  }

  handleExport(type) {
    if (!this.currentData?.analysis) {
      alert('Please analyze the page first');
      return;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    let content, filename, mimeType;

    if (type === 'txt') {
      // content = `# Page Analysis\n${this.currentData.analysis}\n\n# Original HTML Content\n${this.currentData.fullHTML}`;
      content = `# Page Analysis\n${this.currentData.analysis}\n\n`;
      // # Original HTML Content\n${this.currentData.fullHTML};

      filename = `page-analysis-${timestamp}.txt`;
      mimeType = 'text/plain';
    } else {
      content = this.currentData.analysis.split('\n')
        .map(line => `"${line.replace(/"/g, '""')}"`)
        .join('\n');
      filename = `page-analysis-${timestamp}.csv`;
      mimeType = 'text/csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);

    chrome.downloads.download({
      url: url,
      filename: filename
    });

    // Clean up
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PageAnalyzer();
});
