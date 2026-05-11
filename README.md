# Stocker

Flask web app that fetches tweets for a stock ticker, scores each tweet with a local Twitter RoBERTa sentiment model, and generates AI trading advice from the sentiment summary.

## Layout

- `app.py` - Flask entry point
- `templates/` - HTML templates
- `static/` - browser JavaScript and CSS
- `.twitter_api_key` - optional local secret file in the project root

## Setup

1. Install dependencies from `requirements.txt`.
2. Create a gitignored `.twitter_api_key` file in the project root containing only your TwitterAPI key.
3. Run `python app.py` from the project root.

Open `http://localhost:3000/` in your browser.

Supported query params on `GET /api/tweets/stock`:

- `code` required
- `queryType` `Latest` or `Top`
- `since_time`
- `until_time`
- `cursor`

The response includes `sentimentSummary` and a `sentiment` object on each tweet. Sentiment labels come from `cardiffnlp/twitter-roberta-base-sentiment-latest`.

## AI Trading Advice

After sentiment analysis, the app uses Qwen2.5-0.5B-Instruct to provide trading advice based on the summary.

**Endpoint:** `POST /api/advice`

**Request body:**

```json
{
  "code": "AAPL",
  "sentimentSummary": {
    "total": 50,
    "positive": 30,
    "negative": 10,
    "neutral": 10
  }
}
```

**Response:**

```json
{
  "code": "AAPL",
  "sentimentSummary": { "total": 50, "positive": 30, "negative": 10, "neutral": 10 },
  "advice": "Based on the strong positive sentiment (60%), this stock appears to have bullish momentum. Consider entering a long position."
}
```