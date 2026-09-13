import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { image } = body;

    if (!image) {
      return NextResponse.json(
        { success: false, message: "No image payload received" },
        { status: 400 }
      );
    }

    // Mock OCR processing result matching the spec
    return NextResponse.json({
      success: true,
      extractedData: {
        fullName: "NGUYEN VAN A",
        identityCard: "012345678901",
        dob: "1995-10-24",
        gender: "MALE",
        address: "123 Ward 1, District 1, Ho Chi Minh City",
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "OCR service failed" },
      { status: 500 }
    );
  }
}
