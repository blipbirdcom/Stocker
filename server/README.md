# Stocker

Python Flask service exposing endpoints that search tweets for a stock code using twitterapi.io advanced search, scores each tweet with Twitter RoBERTa sentiment analysis, and generates AI-powered trading advice using Qwen2.5 text generation.

Usage

1. Install dependencies

2. Create a gitignored file named `.twitter_api_key` in the `server/` folder containing only the key.

3. Start the server

To use the web page, open `http://localhost:3000/` in your browser.

Query params supported: `code` (required), `queryType` (Latest|Top), `since_time`, `until_time`, `cursor`.

The response includes `sentimentSummary` and a `sentiment` object on each tweet. Sentiment labels are based on `cardiffnlp/twitter-roberta-base-sentiment-latest` running locally through `transformers`.

## AI Trading Advice

After sentiment analysis, the app uses Qwen2.5-0.5B-Instruct text generation to provide trading advice based on sentiment breakdown.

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
  "sentimentSummary": { ... },
  "advice": "Based on the strong positive sentiment (60%), this stock appears to have bullish momentum. Consider entering a long position."
}
```
