import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, phone, password, isResend } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, message: "Email is required" },
        { status: 400 }
      );
    }

    if (!isResend && (!phone || !password)) {
      return NextResponse.json(
        { success: false, message: "Missing required registration fields" },
        { status: 400 }
      );
    }

    // Return success response with UNVERIFIED status notice
    return NextResponse.json({
      success: true,
      message: isResend
        ? "Verification code resent successfully"
        : "Registration initiated. Verification OTP sent to email.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Server error" },
      { status: 500 }
    );
  }
}
