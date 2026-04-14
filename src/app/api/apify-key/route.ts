import { NextResponse } from "next/server";
import { z } from "zod";

import { encrypt } from "@/lib/crypto";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const bodySchema = z.object({
  apifyKey: z.string().min(10).max(200),
});

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "apifyKey required (10-200 chars)" },
      { status: 400 }
    );
  }

  const { ciphertext, iv, tag } = encrypt(parsed.data.apifyKey.trim());

  const { error } = await supabase
    .from("profiles")
    .update({
      encrypted_apify_key: ciphertext,
      encrypted_apify_iv: iv,
      encrypted_apify_tag: tag,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return NextResponse.json(
      { error: `failed to save key: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not authenticated" }, { status: 401 });
  }
  const { data } = await supabase
    .from("profiles")
    .select("encrypted_apify_key")
    .eq("id", user.id)
    .maybeSingle();
  return NextResponse.json({ hasKey: !!data?.encrypted_apify_key });
}
