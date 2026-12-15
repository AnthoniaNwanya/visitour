import { forwardAgencyAuth } from "@/lib/agency-auth";

export async function POST(request: Request) {
  return forwardAgencyAuth(request, "signup");
}
