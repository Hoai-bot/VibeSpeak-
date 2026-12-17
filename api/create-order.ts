// api/create-order.ts (VipeSpeak-academy - Vercel Edge Runtime)
export const config = {
  runtime: 'edge',
};

const PLAN_PRICES: Record<string, { amount: number; days: number; label: string }> = {
  PRO_MONTHLY: { amount: 49000, days: 30, label: 'Goi Pro 30 ngay' },
  PRO_SEMESTER: { amount: 129000, days: 120, label: 'Goi Pro Hoc Ky (4 thang)' },
};

export default async function handler(req: Request) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bankCode = process.env.SEPAY_BANK_CODE || 'STB'; // STB = Sacombank
    const accountNumber = process.env.SEPAY_ACCOUNT_NUMBER || 'SEP1000RASMART01';
    const accountName = process.env.SEPAY_ACCOUNT_NAME || '';

    if (!supabaseUrl || !supabaseKey || !accountNumber) {
      return new Response(
        JSON.stringify({ error: 'Thiếu cấu hình SUPABASE hoặc SEPAY trên Vercel.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const studentCode = String(body.studentCode || '').trim().toUpperCase();
    const planType = String(body.planType || 'PRO_MONTHLY').toUpperCase();
    const appSource = String(body.appSource || 'ACADEMY').toUpperCase(); // 'ACADEMY' | 'ARENA'

    if (!studentCode) {
      return new Response(
        JSON.stringify({ error: 'Thiếu mã học viên (studentCode).' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const plan = PLAN_PRICES[planType];
    if (!plan) {
      return new Response(
        JSON.stringify({ error: 'Gói cước không hợp lệ.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Tạo mã đơn hàng ngắn gọn, không dấu để ngân hàng giữ nguyên khi chuyển khoản
    const timestamp = Date.now().toString().slice(-6);
    const randomPart = Math.floor(100 + Math.random() * 900);
    const orderCode = `VS${timestamp}${randomPart}`;

    // Lưu đơn hàng trạng thái PENDING vào Supabase
    const insertRes = await fetch(`${supabaseUrl}/rest/v1/payment_orders`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        order_code: orderCode,
        student_code: studentCode,
        plan_type: planType,
        amount_vnd: plan.amount,
        status: 'PENDING',
        app_source: appSource,
      }),
    });

    if (!insertRes.ok) {
      const errText = await insertRes.text();
      return new Response(
        JSON.stringify({ error: `Không thể tạo đơn hàng: ${errText}` }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Sinh URL ảnh VietQR chuẩn (SePay QR miễn phí)
    const qrUrl =
      `https://qr.sepay.vn/img?acc=${encodeURIComponent(accountNumber)}` +
      `&bank=${encodeURIComponent(bankCode)}` +
      `&amount=${plan.amount}` +
      `&des=${encodeURIComponent(orderCode)}`;

    return new Response(
      JSON.stringify({
        orderCode,
        studentCode,
        planType,
        planLabel: plan.label,
        amountVnd: plan.amount,
        bankCode,
        accountNumber,
        accountName,
        transferContent: orderCode,
        qrUrl,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err?.message || 'Lỗi tạo đơn hàng' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}