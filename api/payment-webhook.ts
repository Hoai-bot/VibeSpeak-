// api/payment-webhook.ts (VipeSpeak-academy - SePay Webhook for Vercel Edge)
export const config = {
  runtime: 'edge',
};

const PLAN_DAYS: Record<string, number> = {
  PRO_MONTHLY: 30,
  PRO_SEMESTER: 120,
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const webhookApiKey = (process.env.SEPAY_WEBHOOK_API_KEY || '').trim();

    if (!supabaseUrl || !supabaseKey) {
      return new Response(JSON.stringify({ error: 'Missing Supabase env' }), { status: 500 });
    }

    // 1. Xác thực API Key từ SePay (nếu có cấu hình)
    if (webhookApiKey) {
      const authHeader = req.headers.get('authorization') || '';
      const expected = `Apikey ${webhookApiKey}`;
      if (authHeader.trim() !== expected) {
        return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), { status: 401 });
      }
    }

    const payload = await req.json();

    // Chỉ xử lý giao dịch tiền vào ('in')
    if (payload.transferType && payload.transferType !== 'in') {
      return new Response(JSON.stringify({ ok: true, ignored: 'outgoing_transfer' }), { status: 200 });
    }

    const transferAmount = Number(payload.transferAmount || 0);
    const rawContent = String(payload.content || payload.description || '').toUpperCase();

    // 2. Bóc tách mã đơn hàng định dạng VS + 9 chữ số
    const match = rawContent.match(/VS\d{9}/);
    if (!match) {
      return new Response(JSON.stringify({ ok: true, ignored: 'no_order_code_found' }), { status: 200 });
    }
    const orderCode = match[0];

    // 3. Tra cứu đơn hàng trong Supabase
    const orderRes = await fetch(
      `${supabaseUrl}/rest/v1/payment_orders?order_code=eq.${encodeURIComponent(orderCode)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );
    const orders = await orderRes.json();
    const order = Array.isArray(orders) ? orders[0] : null;

    if (!order) {
      return new Response(JSON.stringify({ ok: true, ignored: 'order_not_found' }), { status: 200 });
    }
    if (order.status === 'PAID') {
      return new Response(JSON.stringify({ ok: true, alreadyPaid: true }), { status: 200 });
    }
    if (transferAmount < Number(order.amount_vnd)) {
      return new Response(JSON.stringify({ ok: true, ignored: 'insufficient_amount' }), { status: 200 });
    }

    // 4. Đánh dấu đơn hàng PAID
    await fetch(`${supabaseUrl}/rest/v1/payment_orders?order_code=eq.${encodeURIComponent(orderCode)}`, {
      method: 'PATCH',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'PAID',
        paid_at: new Date().toISOString(),
      }),
    });

    // 5. Lấy hạn cũ của học viên (nếu đang còn hạn thì cộng dồn)
    const planRes = await fetch(
      `${supabaseUrl}/rest/v1/student_plans?student_code=eq.${encodeURIComponent(order.student_code)}&select=*`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );
    const existingPlans = await planRes.json();
    const currentPlan = Array.isArray(existingPlans) ? existingPlans[0] : null;

    const nowMs = Date.now();
    const currentExpiryMs = currentPlan?.expires_at ? new Date(currentPlan.expires_at).getTime() : 0;
    const baseMs = Math.max(nowMs, currentExpiryMs);
    const addDays = PLAN_DAYS[order.plan_type] ?? 30;
    const newExpiresAt = new Date(baseMs + addDays * 24 * 60 * 60 * 1000).toISOString();

    // 6. Upsert mở khóa gói Pro trong student_plans
    await fetch(`${supabaseUrl}/rest/v1/student_plans`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        student_code: order.student_code,
        plan_type: order.plan_type,
        expires_at: newExpiresAt,
        updated_at: new Date().toISOString(),
      }),
    });

    return new Response(
      JSON.stringify({
        success: true,
        orderCode,
        studentCode: order.student_code,
        newExpiresAt,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Webhook error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}