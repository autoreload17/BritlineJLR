export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getStorageData, saveStorageData } from "@/lib/storage";
import { sendTelegramNotification, formatOrderMessage } from "@/lib/telegram";

const STORAGE_KEY = "orders";
const FALLBACK_PATH = "src/data/orders.json";

function limitText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

async function getOrders() {
  try {
    const data = await getStorageData(STORAGE_KEY, FALLBACK_PATH);
    if (data && Array.isArray(data)) {
      return data;
    }
    return [];
  } catch {
    return [];
  }
}

export async function GET() {
  const orders = await getOrders();
  return NextResponse.json(orders, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "JSON body required" }, { status: 415 });
  }

  const order = await request.json().catch(() => null);
  const customerName = limitText(order?.customerName, 120);
  const contact = limitText(order?.contact, 160);
  if (!customerName || !contact || !Array.isArray(order?.items)) {
    return NextResponse.json({ error: "Name, contact and items are required" }, { status: 400 });
  }

  try {
    const orders = await getOrders();
    const items = order.items.map((item: Record<string, unknown> | null) => {
      const image = limitText(item?.image, 600);
      return {
        id: limitText(item?.id, 400),
        title: limitText(item?.title, 250),
        price: limitText(item?.price, 60),
        brand: limitText(item?.brand, 80),
        model: limitText(item?.model, 120),
        year: limitText(item?.year, 40),
        image: /^\/(?![\/\\])/.test(image) ? image : "",
      };
    });
    const newOrder = {
      customerName,
      contact,
      vehicleVIN: limitText(order.vehicleVIN, 40),
      vehicleModel: limitText(order.vehicleModel, 160),
      comment: limitText(order.comment, 1000),
      vehicle: {
        brand: limitText(order.vehicle?.brand, 80),
        model: limitText(order.vehicle?.model, 120),
        year: limitText(order.vehicle?.year, 40),
      },
      items,
      total: limitText(order.total, 60),
      type: items.length === 0 ? "general-inquiry" : undefined,
      id: `order-${crypto.randomUUID()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    
    orders.push(newOrder);
    
    console.log("[POST /api/admin/orders] Saving to storage...");
    await saveStorageData(STORAGE_KEY, FALLBACK_PATH, orders);
    console.log("[POST /api/admin/orders] ✅ Order saved successfully");
    
    // Send Telegram notification
    try {
      const message = formatOrderMessage(newOrder);
      if (await sendTelegramNotification(message)) {
        console.log("[POST /api/admin/orders] Telegram notification sent");
      }
    } catch (error) {
      console.error("[POST /api/admin/orders] ⚠️ Failed to send Telegram notification:", error);
      // Don't fail the request if Telegram fails
    }
    
    return NextResponse.json({ success: true, orderId: newOrder.id });
  } catch (error) {
    console.error("[POST /api/admin/orders] ❌ Error:", error);
    return NextResponse.json({ error: "Failed to save order" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, status } = await request.json();
    
    if (!id || !status) {
      return NextResponse.json({ error: "Order ID and status are required" }, { status: 400 });
    }
    
    const orders = await getOrders();
    const orderIndex = orders.findIndex((order: any) => order.id === id);
    
    if (orderIndex === -1) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    
    orders[orderIndex] = {
      ...orders[orderIndex],
      status,
      updatedAt: new Date().toISOString(),
    };
    
    await saveStorageData(STORAGE_KEY, FALLBACK_PATH, orders);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("id");
    
    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }
    
    const orders = await getOrders();
    const filteredOrders = orders.filter((order: any) => order.id !== orderId);
    
    await saveStorageData(STORAGE_KEY, FALLBACK_PATH, filteredOrders);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
  }
}

