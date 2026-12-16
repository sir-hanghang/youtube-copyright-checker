import { recordEvent } from "./events.mjs";
// The paid cloud scan: forward the visitor's <=20s clip to the AudD recognition
// service with the site owner's key, record the result, count the usage, and
// clear the raw submission after the retention window. The audio itself is
// never written to storage — it passes through this route to AudD only.
// Contract (backend-contract.md, POST /api/scan): call AudD with multipart
// api_token, file, return=apple_music,spotify; answer a flat
// {matched, title, artist, album, song_link, scans_remaining}; a no-match is a
// 200 with matched:false. api.mjs has already checked the session, the token
// and the tier quota before this runs.
const AUDD_ENDPOINT = "https://api.audd.io/";
const RAW_RETENTION_DAYS = 7;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function evaluateAndRecord(request, env, db, userId, plan, ctx) {
  let incoming;
  try {
    incoming = await request.formData();
  } catch {
    return json({ error: "invalid_body" }, 400);
  }
  const file = incoming.get("audio");
  if (!(file && typeof file === "object" && "arrayBuffer" in file)) {
    return json({ error: "invalid_clip" }, 400);
  }
  const submittedTitle = typeof incoming.get("title") === "string" ? incoming.get("title") : "";

  const forward = new FormData();
  forward.set("api_token", env.AUDD_API_TOKEN);
  forward.set("return", "apple_music,spotify");
  forward.set("audio", file, file.name || "clip.webm");

  let payload;
  try {
    await recordEvent(db, request, "scan_start", {}).catch(() => {});
    const auddResponse = await fetch(AUDD_ENDPOINT, { method: "POST", body: forward });
    payload = await auddResponse.json();
  } catch {
    return json({ error: "provider_error" }, 502);
  }
  // AudD answers {status:"success", result:{artist,title,album,song_link,apple_music,spotify}|null};
  // result null means the clip was not recognised — that is a no-match, not an error.
  const result = payload?.status === "success" ? payload.result ?? null : null;
  const spotifyLink =
    typeof result?.spotify?.external_urls?.spotify === "string" ? result.spotify.external_urls.spotify : null;
  const appleUrl = typeof result?.apple_music?.url === "string" ? result.apple_music.url : null;
  const fallbackLink = typeof result?.song_link === "string" ? result.song_link : null;
  const songLink = spotifyLink || appleUrl || fallbackLink;
  const matched = Boolean(result);
  const title = matched ? result.title ?? null : null;
  const artist = matched ? result.artist ?? null : null;
  const album = matched ? result.album ?? null : null;

  await db
    .prepare(
      `INSERT INTO scan_history (user_id, submitted_title, matched, title, artist, album, song_link)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`,
    )
    .bind(userId, submittedTitle, matched ? 1 : 0, title, artist, album, songLink)
    .run();
  await db
    .prepare(
      `INSERT INTO usage_counters (user_id, period_start, scans_used) VALUES (?1, strftime('%Y-%m', 'now'), 1)
       ON CONFLICT(user_id, period_start) DO UPDATE SET scans_used = scans_used + 1`,
    )
    .bind(userId)
    .run();
  // The raw submission text is cleared after the retention window; the result
  // row (what matched) stays for the plan owner's history. The audio was never
  // stored — it passed through to AudD and was dropped with the request.
  await db
    .prepare(
      `UPDATE scan_history SET submitted_title = NULL
       WHERE user_id = ?1 AND submitted_title IS NOT NULL AND created_at < datetime('now', ?2)`,
    )
    .bind(userId, `-${RAW_RETENTION_DAYS} days`)
    .run();

  // One scan = one count: report what is left after this one.
  const remaining =
    plan && typeof plan.scan_allowance === "number"
      ? Math.max(0, plan.scan_allowance - ((plan.scans_used ?? 0) + 1))
      : 0;

  if (payload?.status === "success") await recordEvent(db, request, "scan_complete", { matched: Boolean(result) }).catch(() => {});
  return json({
    matched,
    title,
    artist,
    album,
    song_link: songLink,
    scans_remaining: remaining,
  });
}
