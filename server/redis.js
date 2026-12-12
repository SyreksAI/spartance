import { createClient } from "redis";

let client = null;
let connectPromise = null;
let disabled = false;

export async function getRedis() {
  if (disabled) return null;

  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;

  if (!client) {
    client = createClient({ url });
    client.on("error", (err) => {
      console.warn("[redis]", err.message);
    });
    connectPromise = client
      .connect()
      .then(() => client)
      .catch((err) => {
        console.warn("[redis] connect failed:", err.message);
        disabled = true;
        client = null;
        connectPromise = null;
        return null;
      });
  }

  const connected = await connectPromise;
  if (!connected?.isReady) return null;
  return connected;
}

export async function pingRedis() {
  const r = await getRedis();
  if (!r) return false;
  const pong = await r.ping();
  return pong === "PONG";
}