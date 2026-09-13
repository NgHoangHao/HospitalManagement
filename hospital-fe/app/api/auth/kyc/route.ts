import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { fullName, identityCard, dob, gender, address } = body;

    if (!fullName || !identityCard || !dob || !gender || !address) {
      return NextResponse.json(
        { success: false, message: "Missing required KYC fields" },
        { status: 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "KYC verification completed successfully",
      user: {
        fullName,
        identityCard,
        status: "VERIFIED",
      },
    });

    // Update access token cookie to VERIFIED status
    response.cookies.set("access_token", "mock_jwt_token_verified", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "KYC submission failed" },
      { status: 500 }
    );
  }
}
