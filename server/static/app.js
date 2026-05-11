const codeInput = document.getElementById('code');
const searchBtn = document.getElementById('searchBtn');
const statusEl = document.getElementById('status');
const summaryStatsEl = document.getElementById('summaryStats');
const tweetsEl = document.getElementById('tweets');
const adviceEl = document.getElementById('advice');

function setStatus(text, mode = 'idle') {
  statusEl.textContent = text;
  statusEl.dataset.mode = mode;
}

function renderSummary(summary = { total: 0, positive: 0, negative: 0, neutral: 0 }) {
  summaryStatsEl.innerHTML = `
    <div><span>Total</span><strong>${summary.total ?? 0}</strong></div>
    <div><span>Positive</span><strong>${summary.positive ?? 0}</strong></div>
    <div><span>Negative</span><strong>${summary.negative ?? 0}</strong></div>
    <div><span>Neutral</span><strong>${summary.neutral ?? 0}</strong></div>
  `;
}

function renderTweets(tweets = []) {
  if (!tweets.length) {
    tweetsEl.className = 'tweets empty';
    tweetsEl.textContent = 'No tweets returned for that ticker.';
    return;
  }

  tweetsEl.className = 'tweets';
  tweetsEl.innerHTML = tweets
    .map((tweet) => {
      const label = tweet.sentiment?.label || 'neutral';
      const score = typeof tweet.sentiment?.score === 'number' ? tweet.sentiment.score.toFixed(2) : '0.00';
      return `
        <article class="tweet">
          <div class="tweet-top">
            <span class="badge ${label}">${label}</span>
            <span class="score">${score}</span>
          </div>
          <p>${tweet.text || ''}</p>
        </article>
      `;
    })
    .join('');
}

async function runSearch() {
  const code = codeInput.value.trim();
  if (!code) {
    setStatus('Enter a stock code', 'error');
    return;
  }

  setStatus('Loading...', 'loading');
  tweetsEl.className = 'tweets empty';
  tweetsEl.textContent = 'Fetching tweets and running sentiment analysis...';
  adviceEl.textContent = '';

  try {
    const response = await fetch(`/api/tweets/stock?code=${encodeURIComponent(code)}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    renderSummary(data.sentimentSummary);
    renderTweets(data.tweets || []);
    
    // Generate advice
    try {
      setStatus('Generating advice...', 'loading');
      const adviceResponse = await fetch('/api/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code,
          sentimentSummary: data.sentimentSummary
        })
      });
      
      if (adviceResponse.ok) {
        const adviceData = await adviceResponse.json();
        adviceEl.textContent = adviceData.advice;
      }
    } catch (adviceError) {
      console.warn('Advice generation failed:', adviceError);
      adviceEl.textContent = 'Could not generate advice at this time.';
    }
    
    setStatus(`Loaded ${data.sentimentSummary?.total ?? 0} tweets`, 'success');
  } catch (error) {
    setStatus('Failed', 'error');
    tweetsEl.className = 'tweets empty';
    tweetsEl.textContent = error.message;
  }
}

searchBtn.addEventListener('click', runSearch);
codeInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    runSearch();
  }
});
