import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: "File is required." }, { status: 400 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    console.warn("[api/upload] Cloudinary is not configured. Returning 501.");
    return NextResponse.json(
      {
        success: false,
        error: "Cloudinary is not configured.",
        hint: "Set CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET to enable uploads."
      },
      { status: 501 }
    );
  }

  const cloudinaryData = new FormData();
  cloudinaryData.set("file", file);
  cloudinaryData.set("upload_preset", uploadPreset);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: cloudinaryData
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error(`[api/upload] Cloudinary upload failed. status=${response.status} body=${detail}`);
    return NextResponse.json(
      { success: false, error: "Cloudinary upload failed." },
      { status: response.status }
    );
  }

  const data = (await response.json()) as { secure_url?: string; public_id?: string };
  return NextResponse.json({
    success: true,
    url: data.secure_url,
    publicId: data.public_id
  });
}
