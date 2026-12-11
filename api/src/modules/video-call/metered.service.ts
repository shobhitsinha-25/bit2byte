
interface MeteredIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export const getMeteredIceServers = async (): Promise<
  MeteredIceServer[]
> => {
  const domain = process.env.METERED_DOMAIN;
  const apiKey = process.env.METERED_TURN_API_KEY;

  if (!domain || !apiKey) {
    throw new Error("Metered TURN configuration is missing");
  }

  // Accept either "myapp.metered.live" or a full HTTPS URL.
  const normalizedDomain = domain
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "");

  const url = new URL(
    `https://${normalizedDomain}/api/v1/turn/credentials`
  );

  url.searchParams.set("apiKey", apiKey);

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    // Do not log the URL or API key.
    throw new Error(
      `Metered API request failed with status ${response.status}`
    );
  }

  const data: unknown = await response.json();

  if (
    !Array.isArray(data) ||
    data.length === 0 ||
    !data.every(
      (server) =>
        typeof server === "object" &&
        server !== null &&
        "urls" in server
    )
  ) {
    throw new Error("Metered returned an invalid ICE server response");
  }

  return data as MeteredIceServer[];
};
