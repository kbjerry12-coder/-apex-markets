exports.handler = async (event) => {
  const API_KEY = process.env.TWELVE_DATA_API_KEY;

  const allowedSymbols = [
    "BTC/USD",
    "ETH/USD",
    "EUR/USD",
    "XAU/USD",
    "AAPL",
    "MSFT",
    "NVDA",
    "TSLA"
  ];

  const symbol = event.queryStringParameters?.symbol;

  if (!API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Twelve Data API key is missing"
      })
    };
  }

  if (!allowedSymbols.includes(symbol)) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: "Unsupported symbol"
      })
    };
  }

  try {
    const url =
      `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbol)}&apikey=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.status === "error" || !data.close) {
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: data.message || "Market quote unavailable",
          symbol
        })
      };
    }

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=15"
      },
      body: JSON.stringify({
        symbol,
        price: Number(data.close),
        percent_change: Number(data.percent_change || 0),
        timestamp: data.datetime || new Date().toISOString(),
        source: "Twelve Data"
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Market data request failed",
        details: error.message
      })
    };
  }
};
