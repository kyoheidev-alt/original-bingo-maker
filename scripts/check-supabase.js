const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");

const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

(async () => {
  const { data, error } = await supabase.from("rooms").select("id").limit(1);
  console.log(
    JSON.stringify(
      {
        ok: !error,
        error: error?.message ?? null,
        code: error?.code ?? null,
        count: (data || []).length,
      },
      null,
      2,
    ),
  );
  process.exit(error ? 1 : 0);
})();
