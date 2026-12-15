import { forwardTravelerAuth } from "@/lib/traveler-auth";

export async function POST(request: Request) {
  return forwardTravelerAuth(request, "signup");
}
