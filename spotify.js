import fetch from "node-fetch";

let token = null;
let expiresAt = 0;

async function getToken() {
  if (token && Date.now() < expiresAt) return token;

  const auth = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();

  token = data.access_token;
  expiresAt = Date.now() + data.expires_in * 1000 - 30000;

  return token;
}

export default async function handler(req, res) {
  const { id } = req.query;

  if (!id) {
    return res.status(400).json({ error: "Missing album id" });
  }

  const t = await getToken();

  const albumRes = await fetch(
    `https://api.spotify.com/v1/albums/${id}`,
    {
      headers: { Authorization: `Bearer ${t}` },
    }
  );

  const album = await albumRes.json();
  res.status(200).json(album);
}
