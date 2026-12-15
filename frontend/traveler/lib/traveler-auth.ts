import { NextResponse } from "next/server";

type AuthAction = "login" | "signup";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function jsonResponse(body: unknown, status: number) {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function forwardTravelerAuth(
  request: Request,
  action: AuthAction,
) {
  const apiUrl = process.env.TRAVELER_API_URL?.trim().replace(/\/+$/, "");

  if (!apiUrl) {
    return jsonResponse(
      { detail: "The traveler API is not configured on this deployment." },
      503,
    );
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return jsonResponse({ detail: "Request body must be valid JSON." }, 400);
  }

  if (!isRecord(requestBody)) {
    return jsonResponse({ detail: "Request body must be a JSON object." }, 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${apiUrl}/traveler/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Traveler authentication API request failed", error);
    return jsonResponse(
      { detail: "Could not reach the traveler service. Please try again." },
      502,
    );
  }

  const responseText = await upstream.text();
  let responseBody: unknown;

  try {
    responseBody = responseText ? JSON.parse(responseText) : null;
  } catch {
    console.error("Traveler authentication API returned invalid JSON");
    return jsonResponse(
      { detail: "The traveler service returned an invalid response." },
      502,
    );
  }

  if (!upstream.ok) {
    return jsonResponse(responseBody, upstream.status);
  }

  if (action === "signup") {
    return jsonResponse(responseBody, upstream.status);
  }

  if (!isRecord(responseBody) || typeof responseBody.access_token !== "string") {
    console.error("Traveler login response did not contain an access token");
    return jsonResponse(
      { detail: "The traveler service returned an invalid login response." },
      502,
    );
  }

  const { access_token: accessToken, token_type: _tokenType, ...traveler } =
    responseBody;
  const response = jsonResponse(traveler, upstream.status);
  response.cookies.set("visitour_session", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });

  return response;
}
