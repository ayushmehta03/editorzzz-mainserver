export async function uploadContestSubmission(file: File) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", "editorzzz_submissions");
  formData.append("folder", "contest_submissions");

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dborefq7z/auto/upload",
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();

  if (!res.ok) {
    console.error("Cloudinary Upload Error:", data);
    throw new Error(data?.error?.message || "Upload failed");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    type: data.resource_type, // image | video | raw
    format: data.format,
    width: data.width,
    height: data.height,
    duration: data.duration ?? null,
  };
}