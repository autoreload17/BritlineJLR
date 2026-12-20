import { inquiryReasons, validVehicleId, vehicleIdHint } from "@/lib/consultation";
import { submitOrder } from "@/lib/order-submission";
import { translations } from "@/lib/translations";
import { NextResponse } from "next/server";

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  if (status !== "sent" && status !== "error" && status !== "vin" && status !== "chassis") {
    return new Response(null, { status: 307, headers: { ...headers, Location: "/#consultation" } });
  }

  const language = searchParams.get("lang") === "en" ? "en" : "ru";
  const title = language === "ru" ? "Оставить заявку" : "Request a consultation";
  const message = status === "sent"
    ? translations[language].requestSubmitted
    : status === "vin" || status === "chassis" ? vehicleIdHint(language === "ru", status === "chassis") : translations[language].failedToSubmitRequest;
  const back = language === "ru" ? "Вернуться к форме" : "Back to form";

  return new Response(
    `<!doctype html>
<html lang="${language}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} | Britline Centr</title>
    <style>
      :root { color-scheme: light dark; }
      body { font: 1rem/1.55 system-ui, sans-serif; margin: 12vh auto 0; max-width: 34rem; padding: 0 1rem; }
      a { display: inline-block; margin-top: 1rem; }
    </style>
  </head>
  <body>
    <main><h1>${title}</h1><p>${message}</p><a href="/#consultation">${back}</a></main>
  </body>
</html>`,
    { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function POST(request: Request) {
  const origin = request.headers.get("Origin");
  const requestUrl = new URL(request.url);
  const submittedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? requestUrl.host;
  const source = origin && URL.canParse(origin) ? new URL(origin) : null;
  if (request.headers.get("Sec-Fetch-Site") === "cross-site" || (origin && (!source || source.host !== submittedHost))) {
    return NextResponse.json({ error: "Invalid origin" }, { headers, status: 403 });
  }

  const fields = await request.formData().catch(() => null);
  const language = fields?.get("language") === "en" ? "en" : "ru";
  const isJson = request.headers.get("Accept")?.includes("application/json");

  const name = fields?.get("name");
  const vin = fields?.get("vin");
  const contact = fields?.get("contact");
  const chassis = fields?.get("chassis") === "on";
  const key = fields?.get("submissionId");
  const invalidId = typeof vin === "string" && !validVehicleId(vin, chassis);
  const reason = inquiryReasons.find(({ value }) => value === fields?.get("reason"));
  const description = fields?.get("description");
  const valid =
    typeof name === "string" && !!name.trim() && name.length <= 120
    && typeof vin === "string" && !!vin.trim() && vin.length <= 40
    && typeof contact === "string" && !!contact.trim() && contact.length <= 160
    && !!reason && typeof description === "string" && !!description.trim() && description.length <= 800;

  const result = valid
    ? await submitOrder({
        customerName: name.trim(),
        vehicleVIN: vin,
        chassis,
        contact: contact.trim(),
        comment: `${reason[language]}\n${description.trim()}`,
        items: [],
      }, request.headers.get("Idempotency-Key") ?? (typeof key === "string" ? key : undefined))
    : { status: 400, body: { error: "Invalid consultation fields" } };

  if (isJson) {
    return NextResponse.json(result.body, { headers, status: result.status });
  }

  const feedback = new URLSearchParams({ lang: language, status: result.status === 200 ? "sent" : invalidId ? (chassis ? "chassis" : "vin") : "error" });
  return new Response(null, { status: 303, headers: { ...headers, Location: `/consultation?${feedback}` } });
}
