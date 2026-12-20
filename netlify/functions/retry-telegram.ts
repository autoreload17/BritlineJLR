import { queuedNotifications } from "../../src/lib/order-store";
import { notifyOrder } from "../../src/lib/delivery";
import { checkNotificationRoute } from "../../src/lib/telegram";
import { getStore } from "@netlify/blobs";

export const config = { schedule: "*/5 * * * *" };

export default async function retryNotifications() {
  const deadline = Date.now() + 20000;
  const ids = await queuedNotifications();
  for (let offset = 0; offset < ids.length && Date.now() < deadline; offset += 4) {
    await Promise.all(ids.slice(offset, offset + 4).map(async id => {
      try {
        await notifyOrder(id);
      } catch {
        console.error("Could not process Telegram queue entry", id);
      }
    }));
  }
  // Verify a newly provisioned integration once, without sending a test message.
  if (ids.length === 0) {
    try {
      const store = getStore({ name: "britline-site-signing", consistency: "strong" });
      if (!await store.get("verified-v1", {type:"text"})) {
        const status = await checkNotificationRoute();
        console.info("Britline Core route:", status);
        if (status === "ready") await store.set("verified-v1", "ready");
      }
    } catch {
      console.error("Could not verify the Britline Core route");
    }
  }
}
