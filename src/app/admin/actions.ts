"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/content";
import { club } from "@/content/club";
import type { Innings, MatchStatus, PlayerRole, TournamentStatus } from "@/content/types";
import { requireAdmin, requireStaff } from "@/lib/admin/auth";
import {
  buildInnings,
  optInt,
  optText,
  parseStats,
  slugify,
  text,
  uniqueSlug,
  zonedLocalToUtcIso,
  type FormState,
} from "@/lib/admin/form";
import { isStaffRole } from "@/lib/admin/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { createSessionClient } from "@/lib/supabase/server";

const fail = (message: string): FormState => ({ status: "error", message });

/** Refreshes every public page that shows dashboard content. */
function publish() {
  updateTag(CONTENT_TAG);
}

async function removeFiles(paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => Boolean(p));
  if (!list.length) return;
  const supabase = await createSessionClient();
  await supabase.storage.from(MEDIA_BUCKET).remove(list);
}

/* ---------------- Sign in, sign out, first admin ---------------- */

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return fail("Enter your email and password.");
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return fail("That email and password don't match a dashboard account.");
  const { data: staff } = await supabase.from("staff").select("role").eq("user_id", data.user.id).maybeSingle();
  if (!staff) {
    await supabase.auth.signOut();
    return fail("This account doesn't have dashboard access. Ask an Admin to add you.");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function createFirstAdmin(_: FormState, fd: FormData): Promise<FormState> {
  const admin = createAdminClient();
  if (!admin) return fail("The server is missing SUPABASE_SECRET_KEY, so accounts can't be created yet.");
  const { count } = await admin.from("staff").select("*", { count: "exact", head: true });
  if ((count ?? 0) > 0) return fail("An Admin account already exists. Sign in instead.");
  const name = text(fd, "name");
  const email = text(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !email) return fail("Enter your name and email.");
  if (password.length < 8) return fail("Use a password of at least 8 characters.");
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) return fail(error?.message ?? "Could not create the account.");
  const { error: insertError } = await admin.from("staff").insert({ user_id: data.user.id, email, full_name: name, role: "admin" });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return fail("Could not save the Admin role. Try again.");
  }
  const supabase = await createSessionClient();
  await supabase.auth.signInWithPassword({ email, password });
  redirect("/admin");
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff();
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8) return fail("Use a password of at least 8 characters.");
  if (password !== confirm) return fail("The two passwords don't match.");
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail(error.message);
  return { status: "ok", message: "Password changed." };
}

/* ---------------- Photos ---------------- */

type UploadedPhoto = { path: string; width: number; height: number };

export async function savePhotos(_: FormState, fd: FormData): Promise<FormState> {
  const staff = await requireStaff();
  const kind = text(fd, "kind") === "story" ? "story" : "match";
  const title = text(fd, "title");
  const caption = optText(fd, "caption");
  const takenOn = optText(fd, "taken_on");
  let photos: UploadedPhoto[] = [];
  try {
    photos = JSON.parse(String(fd.get("photos") ?? "[]"));
  } catch {
    photos = [];
  }
  photos = photos.filter((p) => typeof p.path === "string" && p.width > 0 && p.height > 0);
  if (!title) return fail("Add a title, for example \"Match day v Northfield CC\".");
  if (!photos.length) return fail("Choose at least one photo and wait for it to upload.");
  const alt = text(fd, "alt") || title;
  const supabase = await createSessionClient();
  const { error } = await supabase.from("media").insert(
    photos.map((p, i) => ({
      kind,
      title: photos.length > 1 ? `${title} (${i + 1})` : title,
      caption,
      taken_on: takenOn,
      path: p.path,
      width: Math.round(p.width),
      height: Math.round(p.height),
      alt: photos.length > 1 ? `${alt}, photo ${i + 1}` : alt,
      created_by: staff.id,
    })),
  );
  if (error) return fail(`Could not save the photos: ${error.message}`);
  publish();
  return { status: "ok", message: photos.length === 1 ? "Photo published." : `${photos.length} photos published.` };
}

export async function deletePhoto(id: string) {
  await requireStaff();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("media").delete().eq("id", id).select("path").maybeSingle();
  await removeFiles([data?.path]);
  publish();
}

/* ---------------- Matches: fixtures and results ---------------- */

const MATCH_STATUSES: MatchStatus[] = ["scheduled", "completed", "postponed", "cancelled", "abandoned"];

export async function saveMatch(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff();
  const id = text(fd, "id");
  const opponent = text(fd, "opponent_name");
  const date = text(fd, "date");
  const time = text(fd, "time");
  const status = text(fd, "status") as MatchStatus;
  const ballsPerOver = optInt(fd, "balls_per_over") ?? 6;
  if (!opponent) return fail("Add the opponent's name.");
  const startsAt = zonedLocalToUtcIso(date, time, club.timeZone);
  if (!startsAt) return fail("Add the match date and start time.");
  if (!MATCH_STATUSES.includes(status)) return fail("Pick a match status.");
  if (!Number.isInteger(ballsPerOver) || ballsPerOver < 4 || ballsPerOver > 8) return fail("Balls per over must be between 4 and 8.");

  const supabase = await createSessionClient();
  let existing: Innings[] = [];
  if (id) {
    const { data } = await supabase.from("matches").select("innings").eq("id", id).maybeSingle();
    existing = (data?.innings as Innings[] | null) ?? [];
  }
  const built = buildInnings(
    [1, 2].map((n) => ({
      side: text(fd, `inn${n}_side`),
      runs: text(fd, `inn${n}_runs`),
      wickets: text(fd, `inn${n}_wickets`),
      overs: text(fd, `inn${n}_overs`),
    })),
    ballsPerOver,
    existing,
  );
  if ("error" in built) return fail(built.error);
  const result = optText(fd, "result");
  if (status === "completed" && !result) return fail("A completed match needs the official result wording, for example \"Ayan Tech won by 6 runs\".");

  const row = {
    opponent_name: opponent,
    opponent_abbr: optText(fd, "opponent_abbr")?.toUpperCase().slice(0, 3) ?? null,
    starts_at: startsAt,
    status,
    format: optText(fd, "format"),
    competition: optText(fd, "competition"),
    venue: optText(fd, "venue"),
    status_note: optText(fd, "status_note"),
    balls_per_over: ballsPerOver,
    summary: optText(fd, "summary"),
    result,
    innings: built.innings,
  };

  if (id) {
    const { error } = await supabase.from("matches").update(row).eq("id", id);
    if (error) return fail(`Could not save: ${error.message}`);
  } else {
    const base = `${date}-${slugify(opponent)}`;
    const { data: taken } = await supabase.from("matches").select("slug").like("slug", `${base}%`);
    const slug = uniqueSlug(base, (taken ?? []).map((t) => t.slug));
    const { error } = await supabase.from("matches").insert({ ...row, slug });
    if (error) return fail(`Could not save: ${error.message}`);
  }
  publish();
  redirect(`/admin/matches?saved=${status === "completed" ? "result" : "fixture"}`);
}

export async function deleteMatch(id: string) {
  await requireStaff();
  const supabase = await createSessionClient();
  await supabase.from("matches").delete().eq("id", id);
  publish();
  redirect("/admin/matches?saved=deleted");
}

/* ---------------- Tournaments ---------------- */

const TOURNAMENT_STATUSES: TournamentStatus[] = ["upcoming", "ongoing", "completed"];

export async function saveTournament(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff();
  const id = text(fd, "id");
  const name = text(fd, "name");
  const status = text(fd, "status") as TournamentStatus;
  const startsOn = optText(fd, "starts_on");
  const endsOn = optText(fd, "ends_on");
  if (!name) return fail("Add the tournament name.");
  if (!TOURNAMENT_STATUSES.includes(status)) return fail("Pick a status.");
  if (startsOn && endsOn && endsOn < startsOn) return fail("The end date is before the start date.");
  const row = {
    name,
    season: text(fd, "season"),
    status,
    starts_on: startsOn,
    ends_on: endsOn,
    venue: optText(fd, "venue"),
    details: optText(fd, "details"),
    finish: status === "completed" ? optText(fd, "finish") : null,
  };
  const supabase = await createSessionClient();
  const { error } = id
    ? await supabase.from("tournaments").update(row).eq("id", id)
    : await supabase.from("tournaments").insert(row);
  if (error) return fail(`Could not save: ${error.message}`);
  publish();
  redirect("/admin/tournaments?saved=1");
}

export async function deleteTournament(id: string) {
  await requireStaff();
  const supabase = await createSessionClient();
  await supabase.from("tournaments").delete().eq("id", id);
  publish();
  redirect("/admin/tournaments?saved=deleted");
}

/* ---------------- Players ---------------- */

const PLAYER_ROLES: PlayerRole[] = ["Batter", "Bowler", "All-rounder", "Wicketkeeper"];

export async function savePlayer(_: FormState, fd: FormData): Promise<FormState> {
  await requireStaff();
  const id = text(fd, "id");
  const name = text(fd, "name");
  const role = text(fd, "role") as PlayerRole;
  const jersey = optInt(fd, "jersey_number");
  const sortOrder = optInt(fd, "sort_order") ?? 0;
  if (!name) return fail("Add the player's name.");
  if (!PLAYER_ROLES.includes(role)) return fail("Pick a playing role.");
  if (Number.isNaN(jersey) || (jersey !== null && (jersey < 0 || jersey > 999))) return fail("Shirt number must be a whole number from 0 to 999.");
  if (!Number.isInteger(sortOrder)) return fail("Order must be a whole number.");

  const photoPath = optText(fd, "photo_path");
  const row = {
    name,
    role,
    jersey_number: jersey,
    batting_style: optText(fd, "batting_style"),
    bowling_style: optText(fd, "bowling_style"),
    bio: optText(fd, "bio"),
    stats: parseStats(text(fd, "stats")),
    stats_label: optText(fd, "stats_label"),
    sort_order: sortOrder,
    photo_path: photoPath,
    photo_width: photoPath ? optInt(fd, "photo_width") : null,
    photo_height: photoPath ? optInt(fd, "photo_height") : null,
  };

  const supabase = await createSessionClient();
  if (id) {
    const { data: before } = await supabase.from("players").select("photo_path").eq("id", id).maybeSingle();
    const { error } = await supabase.from("players").update(row).eq("id", id);
    if (error) return fail(`Could not save: ${error.message}`);
    if (before?.photo_path && before.photo_path !== photoPath) await removeFiles([before.photo_path]);
  } else {
    const base = slugify(name);
    const { data: taken } = await supabase.from("players").select("slug").like("slug", `${base}%`);
    const slug = uniqueSlug(base, (taken ?? []).map((t) => t.slug));
    const { error } = await supabase.from("players").insert({ ...row, slug });
    if (error) return fail(`Could not save: ${error.message}`);
  }
  publish();
  redirect("/admin/players?saved=1");
}

export async function deletePlayer(id: string) {
  await requireStaff();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("players").delete().eq("id", id).select("photo_path").maybeSingle();
  await removeFiles([data?.photo_path]);
  publish();
  redirect("/admin/players?saved=deleted");
}

/* ---------------- Dashboard accounts (Admin only) ---------------- */

export async function addStaff(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return fail("The server is missing SUPABASE_SECRET_KEY, so accounts can't be created yet.");
  const name = text(fd, "name");
  const email = text(fd, "email").toLowerCase();
  const role = text(fd, "role");
  const password = String(fd.get("password") ?? "");
  if (!name || !email) return fail("Add their name and email.");
  if (!isStaffRole(role)) return fail("Pick a role.");
  if (password.length < 8) return fail("The temporary password needs at least 8 characters.");
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) {
    return fail(error?.message.includes("already") ? "An account with that email already exists." : error?.message ?? "Could not create the account.");
  }
  const { error: insertError } = await admin.from("staff").insert({ user_id: data.user.id, email, full_name: name, role });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return fail("Could not save their role. Try again.");
  }
  refresh();
  return { status: "ok", message: `${name} can now sign in at /admin with the temporary password. Ask them to change it under Account.` };
}

async function adminCount(admin: NonNullable<ReturnType<typeof createAdminClient>>) {
  const { count } = await admin.from("staff").select("*", { count: "exact", head: true }).eq("role", "admin");
  return count ?? 0;
}

export async function changeStaffRole(userId: string, role: string): Promise<FormState> {
  const me = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return fail("The server is missing SUPABASE_SECRET_KEY.");
  if (!isStaffRole(role)) return fail("Pick a role.");
  if (userId === me.id && role !== "admin" && (await adminCount(admin)) <= 1) {
    return fail("You're the only Admin. Make someone else an Admin first.");
  }
  const { error } = await admin.from("staff").update({ role }).eq("user_id", userId);
  if (error) return fail(error.message);
  refresh();
  return { status: "ok", message: "Role updated." };
}

export async function removeStaff(userId: string): Promise<FormState> {
  const me = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return fail("The server is missing SUPABASE_SECRET_KEY.");
  if (userId === me.id) return fail("You can't remove your own account.");
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return fail(error.message);
  refresh();
  return { status: "ok", message: "Account removed." };
}
