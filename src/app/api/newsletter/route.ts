import { NextResponse } from "next/server";
import { addNewsletterSubscriber } from "@/lib/db/local-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body?.email;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ message: "A valid email is required." }, { status: 400 });
    }

    const result = await addNewsletterSubscriber(email);
    const status = result.success ? 200 : 409;
    return NextResponse.json(result, { status });
  } catch {
    return NextResponse.json({ message: "Unable to process subscription." }, { status: 500 });
  }
}
