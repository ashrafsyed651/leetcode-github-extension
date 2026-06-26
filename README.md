# LeetCode to GitHub Auto-Push Extension 🚀

A Chrome/Edge extension that seamlessly and automatically pushes your accepted LeetCode solutions directly to your GitHub repository.

## Features ✨
- **Zero Config Polling**: It passively waits for an "Accepted" state on LeetCode without injecting fragile network interceptors.
- **Instant Sync**: Fetches your exact submission details securely using LeetCode's official GraphQL API.
- **Detailed Commits**: Automatically pushes your code into a neat folder structure (`Solution.ext`) along with a `README.md` containing the problem details and difficulty.
- **Privacy First**: Your GitHub Personal Access Token (PAT) is stored entirely locally on your browser. 

## How to Install 🛠️

1. **Clone this repository** (or download the ZIP file and extract it):
   ```bash
   git clone https://github.com/your-username/leetcode-github-extension.git
   ```
2. Open your Chromium-based browser (Google Chrome, Microsoft Edge, Brave, etc.).
3. Navigate to the extensions page:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
4. Toggle **Developer mode** ON (usually in the top right or bottom left corner).
5. Click **Load unpacked** and select the folder where you cloned/extracted this repository.

## Setup & Configuration ⚙️

1. Pin the extension to your toolbar and click its icon to open the configuration popup.
2. **Generate a GitHub Personal Access Token (PAT):**
   - Go to [GitHub Developer Settings](https://github.com/settings/tokens).
   - Click "Generate new token (classic)".
   - Give it a name (e.g., "LeetCode Sync") and select the **`repo`** scope (this is required to push code).
   - Generate and copy the token.
3. **Paste your token** into the extension popup.
4. **Enter your target repository** in the format `username/repository` (e.g., `torvalds/leetcode-solutions`).
   *(Note: Make sure this repository actually exists on your GitHub account!)*
5. Click **Save Settings**.

## Usage 🧑‍💻

Just solve problems on LeetCode as you normally do! 
- When you click "Submit" and your solution passes all test cases (shows the green **Accepted** result), you will see a small toast notification pop up saying "Accepted! Syncing to GitHub...".
- Moments later, it will say "Successfully pushed to GitHub! 🚀".
- Check your GitHub repository to see your newly pushed solution!

## Troubleshooting 🔍
- **No popup/Nothing happens:** Try reloading the extension from your browser's extension page and refreshing your LeetCode tab.
- **Error: Token/Repo not configured:** Make sure you clicked "Save Settings" in the popup.
- **GitHub API Error (409 Conflict):** If your target repository is completely brand new and empty (0 commits), GitHub's API won't let us push files. Go to your repo and click "Add a README" to initialize it first.

## Security 🔒
This extension does not track any data. Your GitHub token is saved strictly in your browser's `chrome.storage.local` and is only used to authenticate direct API requests to GitHub. No backend server is involved.

## License 📄
MIT License
