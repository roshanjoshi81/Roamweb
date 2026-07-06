import { DEMO_USERS } from "./users";

export interface DemoMessage {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageNum: number;
  createdAt: string;
}

export interface DemoMatch {
  id: string;
  initiatorId: string;
  recipientId: string;
  mode: string;
  status: string;
  createdAt: string;
  messages: DemoMessage[];
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600000).toISOString();
}

export function generateDemoMatches(currentUserId: string): DemoMatch[] {
  const others = DEMO_USERS.filter((u) => u.id !== currentUserId);
  const matchPairs: DemoMatch[] = [];

  others.forEach((other, i) => {
    const matchId = `demo-match-${currentUserId}-${other.id}`;
    const hoursOffset = (i + 1) * 4;

    const personalityResponses: Record<string, string[]> = {
      "Aanya": [
        "Hey! I saw we both love coffee. Have you tried the new café near the college?",
        "Their mocha is incredible. We should go sometime!",
        "I'm free after 3 today. Want to check it out?",
        "Perfect! Meet you at the main gate?",
      ],
      "Bibek": [
        "Yo! Need a gym partner? I go to the one near Pulchowk every evening.",
        "Nice, we can push each other. I'm training for a competition.",
        "Leg day tomorrow at 5pm. You in?",
        "Great! It's a deal. See you there.",
      ],
      "Diya": [
        "Hey! I'm exploring old town for photography this weekend. Want to come?",
        "There are some hidden courtyards with amazing street art.",
        "I usually go Saturday mornings. Less crowd, better light.",
        "Awesome! I'll message you the meeting point.",
      ],
      "Eeshit": [
        "Hey! Working on my startup and could use a fresh perspective. Coffee?",
        "It's a social connection app actually — would love your thoughts.",
        "I'm at the startup hub near the university most afternoons.",
        "Cool, see you then!",
      ],
      "Priya": [
        "Hi! Our book club is meeting this Saturday. We're discussing 'The Alchemist'.",
        "It's a really warm group, about 8 of us. We meet at a café in Jawalakhel.",
        "We start at 4pm. Would love to have you!",
        "Brilliant! I'll save you a seat.",
      ],
    };

    const responses = personalityResponses[other.firstName] ?? [
      "Hey! How's it going?",
      "I'm free this weekend if you want to hang out.",
      "Let me know when you're free!",
    ];

    const messages: DemoMessage[] = responses.map((text, j) => ({
      id: `demo-msg-${matchId}-${j}`,
      matchId,
      senderId: j % 2 === 0 ? other.id : currentUserId,
      content: text,
      messageNum: j + 1,
      createdAt: hoursAgo(hoursOffset - j * 0.5),
    }));

    const matchStatus = messages.length >= 4 ? "matched" : "pending";

    matchPairs.push({
      id: matchId,
      initiatorId: currentUserId,
      recipientId: other.id,
      mode: "targeted",
      status: matchStatus,
      createdAt: hoursAgo(hoursOffset),
      messages,
    });
  });

  return matchPairs;
}

export function getPersonalityPrompt(personality: string): string {
  const prompts: Record<string, string> = {
    "Friendly, talkative, adventurous with food": "Hey! What's your favorite café in town?",
    "Energetic, disciplined, competitive but friendly": "Want to hit the gym together? I need a spotter.",
    "Creative, observant, calm, great listener": "There's a new art exhibition at the museum. Interested?",
    "Ambitious, curious, loves deep conversations": "What's the most interesting thing you've learned this week?",
    "Introverted but warm, thoughtful, great conversationalist once comfortable": "Have you read any good books lately?",
  };
  return prompts[personality] ?? "Hey! How's your day going?";
}
