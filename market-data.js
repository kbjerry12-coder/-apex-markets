const ALLOWED = new Set([
  "BTC/USD",
  "ETH/USD",
  "EUR/USD",
  "XAU/USD",
  "AAPL",
  "MSFT",
  "NVDA",
  "TSLA"
]);

exports.handler = async (event) => {
  const symbol = String(
    event.queryStringParameters?.symbol || ""
  ).toUpperCase();

  if (!ALLOWED.has(symbol)) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: "Unsupported symbol"
      })
    };
  }

  const apiKey = process.env.TWELVE_DATA_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: "Market data API key not configured"
      })
    };
  }

  try {
    const url = new URL(
      "https://api.twelvedata.com/quote"
    );

    url.searchParams.set("symbol", symbol);
    url.searchParams.set("apikey", apiKey);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (
      !response.ok ||
      data.status === "error" ||
      !data.close
    ) {
      return {
        statusCode: 502,
        body: JSON.stringify({
          error: data.message || "Quote unavailable"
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
        percent_change:
          data.percent_change == null
            ? null
            : Number(data.percent_change),
        timestamp: data.timestamp || new Date().toISOString(),
        source: "Twelve Data"
      })
    };

  } catch (error) {
    return {
      statusCode: 502,
      body: JSON.stringify({
        error: "Market data request failed"
      })
    };
  }
};
