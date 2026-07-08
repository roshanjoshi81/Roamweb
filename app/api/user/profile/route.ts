import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export async function PUT(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Authentication required" } }, { status: 401 });
    }

    const body = await request.json();
    const { bio, age, occupation, university, availability, first_name, username } = body;

    const adminClient = createAdminClient();

    const dbFields: Record<string, string | number | null> = {};

    if (typeof first_name === "string") {
      dbFields.first_name = first_name;
    }

    if (username !== undefined) {
      dbFields.username = username;
    }

    if (Object.keys(dbFields).length > 0) {
      const { error: updateError } = await adminClient
        .from("users")
        .update(dbFields as never)
        .eq("auth_user_id", user.id);

      if (updateError) {
        return NextResponse.json({ error: { code: "DB_ERROR", message: updateError.message } }, { status: 500 });
      }
    }

    const metadata: Record<string, unknown> = {};
    if (typeof bio === "string") metadata.bio = bio;
    if (typeof age === "number") metadata.age = age;
    if (typeof occupation === "string") metadata.occupation = occupation;
    if (typeof university === "string") metadata.university = university;
    if (typeof availability === "string") metadata.availability = availability;

    if (Object.keys(metadata).length > 0) {
      const { error: metaError } = await supabase.auth.updateUser({
        data: metadata,
      });
      if (metaError) {
        return NextResponse.json({ error: { code: "AUTH_ERROR", message: metaError.message } }, { status: 500 });
      }

      const dbUpdates: Record<string, string | number | null> = {};
      if (typeof bio === "string") dbUpdates.bio = bio;
      if (typeof age === "number") dbUpdates.age = age;
      if (typeof occupation === "string") dbUpdates.occupation = occupation;
      if (typeof university === "string") dbUpdates.university = university;
      if (typeof availability === "string") dbUpdates.availability = availability;

      if (Object.keys(dbUpdates).length > 0) {
        const adminClient = createAdminClient();
        const { error: dbError } = await adminClient.from("users").update(dbUpdates as never).eq("auth_user_id", user.id);
        if (dbError) {
          return NextResponse.json({ error: { code: "DB_ERROR", message: dbError.message } }, { status: 500 });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred" } }, { status: 500 });
  }
}
