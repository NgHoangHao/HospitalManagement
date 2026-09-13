import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, otp } = body;

    if (!email || !otp || otp.length !== 6) {
      return NextResponse.json(
        { success: false, message: "Valid 6-digit OTP code and email are required" },
        { status: 400 }
      );
    }

    // Mock verification check: Accepts any 6-digit code or "654321" / "123456"
    const response = NextResponse.json({
      success: true,
      user: {
        id: "usr_" + Math.random().toString(36).substring(2, 9),
        email,
        status: "UNVERIFIED",
      },
    });

    // Set HttpOnly access token cookie as specified
    response.cookies.set("access_token", "mock_jwt_token_unverified", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Server error" },
      { status: 500 }
    );
  }
}
