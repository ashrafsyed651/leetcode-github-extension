document.addEventListener('DOMContentLoaded', () => {
  const tokenInput = document.getElementById('github-token');
  const repoInput = document.getElementById('github-repo');
  const saveBtn = document.getElementById('save-btn');
  const statusMsg = document.getElementById('status-message');

  // Load existing settings
  chrome.storage.local.get(['githubToken', 'githubRepo'], (result) => {
    if (result.githubToken) {
      tokenInput.value = result.githubToken;
    }
    if (result.githubRepo) {
      repoInput.value = result.githubRepo;
    }
  });

  // Save settings
  saveBtn.addEventListener('click', () => {
    const token = tokenInput.value.trim();
    const repo = repoInput.value.trim();

    if (!token || !repo) {
      showStatus('Please enter both token and repository.', 'error');
      return;
    }

    // Basic validation for repo format (username/repo)
    if (!repo.includes('/')) {
      showStatus('Repository must be in "username/repo" format.', 'error');
      return;
    }

    chrome.storage.local.set({
      githubToken: token,
      githubRepo: repo
    }, () => {
      showStatus('Settings saved successfully!', 'success');
      setTimeout(() => {
        statusMsg.classList.add('hidden');
      }, 3000);
    });
  });

  function showStatus(message, type) {
    statusMsg.textContent = message;
    statusMsg.className = `status ${type}`;
    statusMsg.classList.remove('hidden');
  }
});
