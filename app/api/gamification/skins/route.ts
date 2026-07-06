import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const { data: currentUser } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .single();

    if (!currentUser) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Profile not found" } }, { status: 404 });
    }

    const { data: owned } = await supabase
      .from("skin_collections")
      .select("*, skins(name, rarity, image_url)")
      .eq("user_id", currentUser.id);

    const skins = (owned ?? []).map((sc: Record<string, unknown>) => ({
      id: sc.id,
      skin_id: sc.skin_id,
      name: (sc.skins as Record<string, unknown>)?.name ?? "Unknown Skin",
      rarity: (sc.skins as Record<string, unknown>)?.rarity ?? "common",
      level: sc.level,
      image_url: (sc.skins as Record<string, unknown>)?.image_url ?? null,
      discovered_at: sc.discovered_at,
      upgraded_at: sc.upgraded_at ?? null,
      mastered_at: sc.mastered_at ?? null,
    }));

    const totalDiscovered = skins.filter((s: Record<string, unknown>) => s.level === "discovered").length;
    const totalUpgraded = skins.filter((s: Record<string, unknown>) => s.level === "upgraded").length;
    const totalMastered = skins.filter((s: Record<string, unknown>) => s.level === "mastered").length;

    return NextResponse.json({
      skins,
      total_discovered: totalDiscovered,
      total_upgraded: totalUpgraded,
      total_mastered: totalMastered,
    });
  } catch (err) {
    logger.error("GET /api/gamification/skins error", { error: String(err) });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch skins" } }, { status: 500 });
  }
}
