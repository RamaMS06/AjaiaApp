import { NextResponse } from "next/server";
import { IMPORT_MAX_BYTES } from "@/lib/contracts";
import { handle } from "@/server/api";
import { requireUser } from "@/server/auth/session";
import { PayloadTooLargeError, ValidationError } from "@/server/errors";
import { importDocument } from "@/server/services/documents";

// Multipart framing adds a little on top of the file itself.
const MAX_REQUEST_BYTES = IMPORT_MAX_BYTES + 64 * 1024;

export function POST(request: Request) {
  return handle(async () => {
    const user = await requireUser();
    // Cheap early rejection so an oversized upload is never read into memory. A body with no
    // declared length (chunked) would skip this check, so it is refused too.
    const declared = request.headers.get("content-length");
    if (declared === null) throw new ValidationError("The upload must declare its size");
    if (Number(declared) > MAX_REQUEST_BYTES) {
      throw new PayloadTooLargeError("File is larger than 1 MB");
    }
    const form = await request.formData().catch(() => {
      throw new ValidationError("Send the file as multipart form data");
    });
    const file = form.get("file");
    if (!(file instanceof File)) throw new ValidationError("Choose a file to import");
    const document = await importDocument(user.id, file);
    return NextResponse.json({ document }, { status: 201 });
  });
}
