// Passively check for "Accepted" every 1.5 seconds.
// This is robust against keyboard shortcuts and UI changes.
setInterval(async () => {
  if (!window.location.pathname.startsWith('/problems/')) return;
  
  // Look for "Accepted" in the results pane
  const acceptedNode = Array.from(document.querySelectorAll('*')).find(el => {
     if (el.getAttribute('data-e2e-locator') === 'submission-result' && el.textContent.includes('Accepted')) return true;
     // Fallback check for new dynamic UI text
     if (el.tagName === 'SPAN' && el.textContent === 'Accepted' && el.className.includes('text-success')) return true;
     return false;
  });

  if (acceptedNode) {
    // Prevent pushing the same result multiple times
    if (acceptedNode.dataset.lc2ghPushed === 'true') return;
    
    // Mark this specific DOM node as processed
    acceptedNode.dataset.lc2ghPushed = 'true';
    console.log("LeetCode to GitHub: Accepted result found in DOM! Fetching submission details...");
    
    // Show a loading toast
    showToast('Accepted! Syncing to GitHub...', false, 2000);
    
    await handleAcceptedSubmission();
  }
}, 1500);

async function handleAcceptedSubmission() {
  const problemSlug = window.location.pathname.split('/')[2];
  
  try {
    // We add a small 1-second delay to ensure backend is fully updated
    await new Promise(r => setTimeout(r, 1000));
    
    let targetSubmission = null;
    let retries = 5;
    
    while (retries > 0 && !targetSubmission) {
      // 1. Get recent submissions for THIS specific problem
      const recentRes = await fetchGraphQL(`
        query submissionList($offset: Int!, $limit: Int!, $questionSlug: String!) {
          questionSubmissionList(offset: $offset, limit: $limit, questionSlug: $questionSlug) {
            submissions {
              id
              statusDisplay
            }
          }
        }
      `, { offset: 0, limit: 10, questionSlug: problemSlug });
      
      const recentSubmissions = recentRes.data?.questionSubmissionList?.submissions || [];
      
      // Find the most recent "Accepted" one
      targetSubmission = recentSubmissions.find(sub => sub.statusDisplay === 'Accepted');
      
      if (!targetSubmission) {
        console.log(`LeetCode to GitHub: Submission not in list yet. Retries left: ${retries - 1}`);
        await new Promise(r => setTimeout(r, 2000));
        retries--;
      }
    }
    
    if (!targetSubmission) {
      throw new Error(`Could not find recent accepted submission for problem: ${problemSlug}`);
    }

    // 3. Fetch exact submission details
    const detailsRes = await fetchGraphQL(`
      query submissionDetails($submissionId: Int!) {
        submissionDetails(submissionId: $submissionId) {
          code
          lang {
            name
            verboseName
          }
          question {
            title
            titleSlug
            difficulty
          }
        }
      }
    `, { submissionId: parseInt(targetSubmission.id) });
    
    const details = detailsRes.data?.submissionDetails;
    
    if (details) {
      chrome.runtime.sendMessage({
        action: 'LEETCODE_SUBMISSION',
        data: {
          title: details.question.title,
          titleSlug: details.question.titleSlug,
          code: details.code,
          language: details.lang.name,
          difficulty: details.question.difficulty
        }
      }, (response) => {
        if (response && response.success) {
          showToast('Successfully pushed to GitHub! 🚀');
        } else {
          showToast(`Failed to push: ${response?.error}`, true);
        }
      });
    }
  } catch (error) {
    console.error('LeetCode to GitHub: Error processing submission:', error);
    showToast(`Extension Error: ${error.message}`, true);
  }
}

async function fetchGraphQL(query, variables) {
  const csrfToken = getCookie('csrftoken');
  const response = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-csrftoken': csrfToken
    },
    body: JSON.stringify({ query, variables })
  });
  return response.json();
}

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
  return '';
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.textContent = message;
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.right = '20px';
  toast.style.backgroundColor = isError ? '#e74c3c' : '#2ecc71';
  toast.style.color = 'white';
  toast.style.padding = '12px 20px';
  toast.style.borderRadius = '4px';
  toast.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
  toast.style.zIndex = '10000';
  toast.style.fontFamily = 'sans-serif';
  toast.style.fontSize = '14px';
  toast.style.transition = 'opacity 0.3s';
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 4000);
}
