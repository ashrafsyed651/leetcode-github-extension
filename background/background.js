const extensionMap = {
  'cpp': 'cpp',
  'java': 'java',
  'python': 'py',
  'python3': 'py',
  'c': 'c',
  'csharp': 'cs',
  'javascript': 'js',
  'typescript': 'ts',
  'php': 'php',
  'swift': 'swift',
  'kotlin': 'kt',
  'dart': 'dart',
  'golang': 'go',
  'ruby': 'rb',
  'scala': 'scala',
  'rust': 'rs',
  'racket': 'rkt',
  'erlang': 'erl',
  'elixir': 'ex'
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'LEETCODE_SUBMISSION') {
    handleSubmission(request.data)
      .then(() => sendResponse({ success: true }))
      .catch((error) => {
        console.error('Error handling submission:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep the message channel open for the async response
  }
});

async function handleSubmission(data) {
  const { title, titleSlug, code, language, difficulty } = data;
  
  // Get token and repo from storage
  const result = await chrome.storage.local.get(['githubToken', 'githubRepo']);
  const token = result.githubToken;
  const repo = result.githubRepo;

  if (!token || !repo) {
    throw new Error('GitHub token or repository not configured. Please set them in the extension popup.');
  }

  // Format the file path
  const ext = extensionMap[language] || 'txt';
  const folderName = titleSlug || title.replace(/\s+/g, '-').toLowerCase();
  const fileName = `Solution.${ext}`;
  const path = `${folderName}/${fileName}`;
  
  // Create readme content
  const readmeContent = `# ${title}\n\nDifficulty: ${difficulty || 'Unknown'}\n\n[LeetCode Link](https://leetcode.com/problems/${folderName}/)`;
  
  // Base64 encode contents
  const b64Code = btoa(unescape(encodeURIComponent(code)));
  const b64Readme = btoa(unescape(encodeURIComponent(readmeContent)));

  // Upload Code File
  await uploadToGitHub(token, repo, path, b64Code, `Add solution for ${title} [${language}]`);
  
  // Upload README File
  await uploadToGitHub(token, repo, `${folderName}/README.md`, b64Readme, `Add README for ${title}`);
}

async function uploadToGitHub(token, repo, path, content, message) {
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`;
  
  // 1. Check if the file already exists to get its SHA
  let sha = null;
  try {
    const getRes = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    if (getRes.ok) {
      const getJson = await getRes.json();
      sha = getJson.sha;
    }
  } catch (e) {
    console.warn(`File ${path} might not exist yet, creating new one.`, e);
  }

  // 2. Put the file
  const body = {
    message: message,
    content: content
  };
  if (sha) {
    body.sha = sha;
  }

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!putRes.ok) {
    const errorBody = await putRes.text();
    throw new Error(`GitHub API Error (${putRes.status}): ${errorBody}`);
  }
  
  return putRes.json();
}
