// Supabase Edge Function (Deno) - Create PayPal Order
// Endpoint: POST /create-order
// Body: { amount: number, currency?: string, items?: Array<{name:string, unit_amount:number, quantity:number}> }
// Returns: { id: string }

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const PAYPAL_CLIENT_ID = Deno.env.get("PAYPAL_CLIENT_ID") || "";
const PAYPAL_CLIENT_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET") || "";
const MODE = Deno.env.get("PAYPAL_MODE") || "sandbox"; // sandbox | live

const API_BASE = MODE === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

// CORS headers for browser access
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

async function getAccessToken() {
  const resp = await fetch(`${API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": "Basic " + btoa(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!resp.ok) throw new Error(`PayPal token error: ${resp.status}`);
  const data = await resp.json();
  return data.access_token as string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
  }
  try {
    // Validate secrets early to avoid opaque 500s
    if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
      console.error("Missing PayPal secrets", {
        hasClientId: Boolean(PAYPAL_CLIENT_ID),
        hasSecret: Boolean(PAYPAL_CLIENT_SECRET),
        mode: MODE,
      });
      return new Response(
        JSON.stringify({ error: "Missing PayPal configuration (client id/secret)" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const { amount, currency = "USD", items = [] } = await req.json();
    if (!amount || amount <= 0) return new Response(JSON.stringify({ error: "Invalid amount" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const token = await getAccessToken();

    const purchaseUnit: any = {
      amount: {
        currency_code: currency,
        value: Number(amount).toFixed(2),
      },
      description: `Embroprime Digital Products (${items.length} items)`
    };

    if (Array.isArray(items) && items.length > 0) {
      const normalized = items.map((it) => ({
        name: it.name,
        unit_amount: { currency_code: currency, value: Number(it.unit_amount).toFixed(2) },
        quantity: Number(it.quantity || 1),
        category: "DIGITAL_GOODS",
      }));
      const itemsTotal = normalized.reduce((s, it) => s + Number(it.unit_amount.value) * it.quantity, 0);
      const orderAmount = Number(amount);
      const discount = Math.max(0, itemsTotal - orderAmount);

      // Attach items and amount breakdown so totals match
      purchaseUnit.items = normalized.map(it => ({ ...it, quantity: String(it.quantity) }));
      purchaseUnit.amount = {
        currency_code: currency,
        value: orderAmount.toFixed(2),
        breakdown: {
          item_total: { currency_code: currency, value: itemsTotal.toFixed(2) },
          ...(discount > 0 ? { discount: { currency_code: currency, value: discount.toFixed(2) } } : {}),
        },
      };
    }

    const resp = await fetch(`${API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [purchaseUnit],
        application_context: { shipping_preference: "NO_SHIPPING" }
      }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      console.error("PayPal create order error:", data);
      return new Response(
        JSON.stringify({ error: "PayPal create error", details: data, debug: { mode: MODE, amount, currency } }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ id: data.id }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: String(e), hint: "Check PAYPAL_* secrets and PayPal dashboard app status" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
