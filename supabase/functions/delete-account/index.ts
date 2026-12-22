declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Promise<Response>): void;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(status: number, body: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization?.match(/^Bearer\s+\S+$/i)) {
    return jsonResponse(401, { error: "Sign in before deleting your account." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Account deletion requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
    return jsonResponse(500, { error: "Account deletion is not configured." });
  }

  try {
    const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: serviceRoleKey, Authorization: authorization },
    });
    if (!userResponse.ok) {
      return jsonResponse(401, { error: "Your session is invalid or expired. Sign in again." });
    }

    const user: unknown = await userResponse.json();
    if (!user || typeof user !== "object" || !("id" in user) || typeof user.id !== "string") {
      console.error("Supabase returned an invalid user while processing account deletion.");
      return jsonResponse(502, { error: "Could not verify the account. Please try again." });
    }

    const deleteResponse = await fetch(
      `${supabaseUrl}/auth/v1/admin/users/${encodeURIComponent(user.id)}`,
      {
        method: "DELETE",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
        },
      },
    );
    if (!deleteResponse.ok) {
      console.error(`Supabase account deletion failed with status ${deleteResponse.status}.`);
      return jsonResponse(502, { error: "Could not delete the account. Please try again." });
    }

    return jsonResponse(200, { message: "Account deleted." });
  } catch (error) {
    console.error("Account deletion request failed.", error);
    return jsonResponse(502, { error: "Could not delete the account. Please try again." });
  }
});
