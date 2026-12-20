import { NextResponse } from "next/server";
import { changeOrderStatus, deleteOrder, listOrders, orderStatuses, type OrderStatus } from "@/lib/order-store";
import { notifyOrder } from "@/lib/delivery";
import { submitOrder } from "@/lib/order-submission";

export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "private, no-store" };
const validOrderId = /^[A-Za-z0-9_-]{1,160}$/;

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
    const status = params.get("status") || "all";
    if (status !== "all" && !orderStatuses.includes(status as OrderStatus)) {
      return NextResponse.json({ error: "Unknown status" }, { status: 400 });
    }
    return NextResponse.json(await listOrders(page, status), { headers: privateHeaders });
  } catch {
    console.error("[orders] Failed to load orders");
    return NextResponse.json({ error: "Failed to load orders" }, { status: 500, headers: privateHeaders });
  }
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "JSON body required" }, { status: 415, headers: privateHeaders });
  }

  const input: unknown = await request.json().catch(() => null);
  const idempotencyKey = request.headers.get("Idempotency-Key") ?? undefined;
  const { status, body } = await submitOrder(input, idempotencyKey);
  return NextResponse.json(body, { status, headers: privateHeaders });
}

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  const { id, status } = body ?? {};
  if (typeof id !== "string" || !validOrderId.test(id) || !orderStatuses.includes(status as OrderStatus)) {
    return NextResponse.json({ error: "A valid order ID and status are required" }, { status: 400 });
  }

  try {
    if (!await changeOrderStatus(id, status)) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch {
    console.error("[orders] Failed to update order", id);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !validOrderId.test(id)) {
    return NextResponse.json({ error: "A valid order ID is required" }, { status: 400 });
  }

  try {
    await deleteOrder(id);
    return NextResponse.json({ success: true });
  } catch {
    console.error("[orders] Failed to delete order", id);
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { id } = await request.json().catch(() => null) ?? {};
  if (typeof id !== "string" || !validOrderId.test(id)) {
    return NextResponse.json({ error: "Invalid order" }, { status: 400 });
  }
  try {
    const data = await notifyOrder(id, true);
    return NextResponse.json({ delivered: !!data?.telegramMessageId }, { headers: privateHeaders, status: data ? 200 : 404 });
  } catch {
    return NextResponse.json({ error: "Could not confirm delivery" }, { status: 503 });
  }
}
