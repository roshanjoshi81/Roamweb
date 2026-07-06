import { NextRequest, NextResponse } from "next/server";
import { getDemoUserById } from "@/lib/demo/users";
import { getPersonality, categorizeMessage, pickResponse, type PersonalityResponses } from "@/lib/demo/personalities";

const conversationContext = new Map<string, Array<{ role: string; content: string }>>();

const MAX_CONTEXT_MESSAGES = 20;

function findOtherUserId(matchId: string, senderId: string): string | null {
  const demoMatchPrefix = "demo-match-";
  if (!matchId.startsWith(demoMatchPrefix)) return null;
  const rest = matchId.slice(demoMatchPrefix.length);
  const ids = rest.split("-");
  const reconstructedIds: string[] = [];
  let current = "";
  for (const part of ids) {
    if (current) current += "-";
    current += part;
    if (current.startsWith("demo-user-")) {
      const match = current.match(/^demo-user-\d+$/);
      if (match) {
        reconstructedIds.push(current);
        current = "";
      }
    }
  }
  if (current) reconstructedIds.push(current);

  if (reconstructedIds.length < 2) return null;
  const id1 = reconstructedIds[0];
  const id2 = reconstructedIds[1];
  if (!id1 || !id2) return null;
  return senderId === id1 ? id2 : id1;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { matchId, senderId, content } = body as {
      matchId: string;
      senderId: string;
      content: string;
    };

    if (!matchId || !senderId || !content) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const otherUserId = findOtherUserId(matchId, senderId);
    if (!otherUserId) {
      return NextResponse.json({ error: "Invalid match" }, { status: 400 });
    }

    const otherUser = getDemoUserById(otherUserId);
    if (!otherUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const personality = getPersonality(otherUser.firstName);

    if (!conversationContext.has(matchId)) {
      conversationContext.set(matchId, []);
    }
    const context = conversationContext.get(matchId)!;

    context.push({ role: "user", content });
    if (context.length > MAX_CONTEXT_MESSAGES) {
      context.splice(0, context.length - MAX_CONTEXT_MESSAGES);
    }

    const category = categorizeMessage(content);

    const userMsgCount = context.filter((m) => m.role === "user").length;
    const totalMsgCount = context.length;

    let shouldSuggestMeetup = false;
    if (userMsgCount >= 2 && totalMsgCount >= 4 && userMsgCount % 2 === 0) {
      shouldSuggestMeetup = Math.random() < 0.4;
    }

    let responseText: string;
    if (shouldSuggestMeetup) {
      const suggestions = personality.meetupSuggestions;
      const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)] ?? "Let's hang out sometime!";
      const meetupResponses = personality.responses.meetup;
      const intro = meetupResponses[Math.floor(Math.random() * meetupResponses.length)] ?? "Let's hang out!";
      responseText = `${intro} I was thinking: ${suggestion}`;
    } else {
      const pool = personality.responses[category as keyof PersonalityResponses] ?? personality.responses.general;
      const usedResponses = context
        .filter((m) => m.role === "bot")
        .map((m) => m.content);

      const available = pool.filter((r) => !usedResponses.includes(r));
      const source = available.length > 0 ? available : pool;
      responseText = pickResponse(source);
    }

    context.push({ role: "bot", content: responseText });

    const typingDelay = Math.floor(
      Math.random() * (personality.responseDelay.max - personality.responseDelay.min) +
        personality.responseDelay.min
    );

    return NextResponse.json({
      reply: responseText,
      delay: typingDelay,
      otherUserId,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
