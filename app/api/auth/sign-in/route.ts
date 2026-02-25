import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
    if (!API_URL) {
      return NextResponse.json(
        { message: "NEXT_PUBLIC_API_URL topilmadi" },
        { status: 500 },
      );
    }

    const body = await req.json();

    const backendRes = await fetch(`${API_URL}/api/auth/sign-in`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const result = await backendRes.json().catch(() => ({}));

    if (!backendRes.ok) {
      return NextResponse.json(
        { message: result?.message || "Login xato" },
        { status: backendRes.status },
      );
    }

    const userData = result?.data;
    const token = userData?.token;

    if (!token) {
      return NextResponse.json({ message: "Token topilmadi" }, { status: 401 });
    }

    const res = NextResponse.json({ success: true });

    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    const miniUser = {
      _id: userData?._id,
      role: userData?.role,
      first_name: userData?.first_name,
      last_name: userData?.last_name,
      email: userData?.email,
      image: userData?.image,
    };

    res.cookies.set("user", JSON.stringify(miniUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (e) {
    console.error("sign-in route error:", e);
    return NextResponse.json({ message: "Server xatosi" }, { status: 500 });
  }
}
