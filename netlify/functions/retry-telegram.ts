import { queuedNotifications } from "../../src/lib/order-store";
import { notifyOrder } from "../../src/lib/delivery";
import { notificationPublicKey } from "../../src/lib/site-signing";

export const config = { schedule: "*/5 * * * *" };

export default async function retryNotifications() {
  try {
    console.info("Britline site public signing key:", await notificationPublicKey());
  } catch {
    console.error("Could not initialize the site signing key");
  }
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
}
