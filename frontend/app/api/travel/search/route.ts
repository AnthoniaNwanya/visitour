import { NextRequest, NextResponse } from "next/server";

type SearchItem = {
  id: number;
  kind: "tour" | "visa";
  title: string;
  description: string;
  country: string;
  image: string;
  price?: number;
  processing_time?: string;
};

function jsonResponse(body: unknown, status: number) {
  const response = NextResponse.json(body, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

async function fetchCollection(
  url: string,
  token: string,
): Promise<Record<string, unknown>[]> {
  const upstream = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (upstream.status === 404) {
    return [];
  }
  if (!upstream.ok) {
    throw new Error(`Travel service returned ${upstream.status}.`);
  }

  const body = await upstream.json();
  return Array.isArray(body) ? body : [];
}

export async function GET(request: NextRequest) {
  const apiUrl = process.env.TRAVEL_API_URL?.trim().replace(/\/+$/, "");
  if (!apiUrl) {
    return jsonResponse(
      { detail: "The travel search API is not configured." },
      503,
    );
  }

  const token = request.cookies.get("visitour_agency_session")?.value;
  if (!token) {
    return jsonResponse({ detail: "Please sign in to search." }, 401);
  }

  try {
    const [tours, visas] = await Promise.all([
      fetchCollection(`${apiUrl}/travel/tours`, token),
      fetchCollection(`${apiUrl}/travel/visa-applications`, token),
    ]);

    const items: SearchItem[] = [
      ...tours.map((tour) => ({
        id: Number(tour.id),
        kind: "tour" as const,
        title: String(tour.tour_name || "Tour"),
        description: String(tour.description || ""),
        country: Array.isArray(tour.country)
          ? tour.country.join(", ")
          : String(tour.country || ""),
        image: String(
          tour.cover_image ||
            (Array.isArray(tour.images) ? tour.images[0] : "") ||
            "",
        ),
        price: typeof tour.price === "number" ? tour.price : undefined,
      })),
      ...visas.map((visa) => ({
        id: Number(visa.id),
        kind: "visa" as const,
        title: String(visa.visa_name || "Visa application"),
        description: "Visa application support from a verified travel agency.",
        country: String(visa.country || ""),
        image: String(
          visa.cover_image ||
            (Array.isArray(visa.images) ? visa.images[0] : "") ||
            "",
        ),
        processing_time:
          typeof visa.processing_time_value === "number"
            ? `${visa.processing_time_value} ${visa.processing_time_unit || "days"}`
            : undefined,
      })),
    ];

    return jsonResponse({ items }, 200);
  } catch (error) {
    console.error("Travel search request failed", error);
    return jsonResponse(
      { detail: "Could not reach the travel search service." },
      502,
    );
  }
}
