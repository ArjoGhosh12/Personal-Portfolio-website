import { answer } from "@/server/knowledge/answer";
import { permit } from "@/server/knowledge/limit";
import { handle } from "@/server/knowledge/http";

export function POST(request: Request) {
  return handle(request, permit, answer);
}
