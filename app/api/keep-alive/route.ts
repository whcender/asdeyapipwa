import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const KEEP_ALIVE_TABLE = "customers";

const jsonHeaders = {
  "Cache-Control": "no-store, max-age=0",
};

function getSupabaseProjectUrl(url: string) {
  return url.replace(/\/rest\/v1\/?$/, "").replace(/\/+$/, "");
}

function getSupabaseRestUrl(url: string) {
  return `${getSupabaseProjectUrl(url)}/rest/v1/${KEEP_ALIVE_TABLE}?select=id&limit=1`;
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!cronSecret || authorization !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false }, { status: 401, headers: jsonHeaders });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("Keep-alive Supabase configuration is missing.");
    return NextResponse.json({ ok: false }, { status: 500, headers: jsonHeaders });
  }

  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetch(getSupabaseRestUrl(supabaseUrl), {
        method: "GET",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Supabase keep-alive request failed.");
    }

    return NextResponse.json({ ok: true, checkedAt: new Date().toISOString() }, { headers: jsonHeaders });
  } catch {
    console.error("Keep-alive Supabase query failed.");
    return NextResponse.json({ ok: false }, { status: 500, headers: jsonHeaders });
  }
}
