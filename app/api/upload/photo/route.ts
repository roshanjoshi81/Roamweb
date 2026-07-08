import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: { code: "UNAUTHORIZED" } }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "No file provided" } }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "File too large. Maximum 10MB." } }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Only image files are allowed." } }, { status: 400 });
    }

    const ext = file.name.split(".").pop() ?? "jpg";
    const fileName = `${user.id}/${crypto.randomUUID()}.${ext}`;

    const bytes = await file.arrayBuffer();
    const buffer = new Uint8Array(bytes);

    const { error: uploadError } = await supabase.storage
      .from("photos")
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: { code: "UPLOAD_ERROR", message: uploadError.message } }, { status: 500 });
    }

    const { data: publicUrl } = supabase.storage.from("photos").getPublicUrl(fileName);
    const photoUrl = publicUrl?.publicUrl;

    const { data: profile } = await supabase
      .from("users")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (profile) {
      await supabase.from("user_photos").insert({
        user_id: profile.id,
        photo_url: photoUrl,
        is_primary: true,
        sort_order: 0,
      });
    }

    return NextResponse.json({ url: photoUrl });
  } catch {
    return NextResponse.json({ error: { code: "INTERNAL_ERROR" } }, { status: 500 });
  }
}
