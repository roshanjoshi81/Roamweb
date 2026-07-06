export interface ConversationThread {
  botName: string;
  topic: string;
  messages: Array<{ sender: "bot" | "user"; content: string }>;
}

export const DEMO_CONVERSATIONS: ConversationThread[] = [
  {
    botName: "Aanya",
    topic: "Coffee & Cafés",
    messages: [
      { sender: "bot", content: "Hey! I saw we both love coffee. Have you tried the new café near the college?" },
      { sender: "user", content: "Not yet! Is it good?" },
      { sender: "bot", content: "It's amazing! Their mocha is incredible. We should go sometime!" },
      { sender: "user", content: "I'd love that! When are you free?" },
      { sender: "bot", content: "I'm free after 3 today. Want to check it out?" },
    ],
  },
  {
    botName: "Aanya",
    topic: "Food Exploration",
    messages: [
      { sender: "bot", content: "I'm always looking for food buddies! What's your favorite cuisine?" },
      { sender: "user", content: "I love trying new foods! Any recommendations?" },
      { sender: "bot", content: "There's this hidden place near Pulchowk that has the best momos 🤤" },
      { sender: "user", content: "You had me at momos! Let's go!" },
    ],
  },
  {
    botName: "Bibek",
    topic: "Gym & Fitness",
    messages: [
      { sender: "bot", content: "Yo! Need a gym partner? I go to the one near Pulchowk every evening." },
      { sender: "user", content: "I've been looking for a gym buddy! What's your routine?" },
      { sender: "bot", content: "Nice, we can push each other. I'm training for a competition." },
      { sender: "user", content: "That's intense! I'm in. When's your next session?" },
      { sender: "bot", content: "Leg day tomorrow at 5pm. You in?" },
    ],
  },
  {
    botName: "Bibek",
    topic: "Football",
    messages: [
      { sender: "bot", content: "You play football? We need more players for Saturday's game!" },
      { sender: "user", content: "I play! What position do you need?" },
      { sender: "bot", content: "We could use a solid defender. Game's at 4pm near the campus ground." },
      { sender: "user", content: "Count me in! I'll be there." },
    ],
  },
  {
    botName: "Diya",
    topic: "Photography Walk",
    messages: [
      { sender: "bot", content: "Hey! I'm exploring old town for photography this weekend. Want to come?" },
      { sender: "user", content: "I'd love to! I'm not a photographer but I enjoy walking around the city." },
      { sender: "bot", content: "That's perfect! There are some hidden courtyards with amazing street art." },
      { sender: "user", content: "Sounds magical. What time?" },
      { sender: "bot", content: "I usually go Saturday mornings. Less crowd, better light." },
    ],
  },
  {
    botName: "Diya",
    topic: "Street Art",
    messages: [
      { sender: "bot", content: "Have you seen the new murals near Jhamsikhel? They're stunning." },
      { sender: "user", content: "Not yet! I'd love to see them. Are they recent?" },
      { sender: "bot", content: "Yes! A local artist collective painted them last month. Each one tells a story." },
      { sender: "user", content: "I'd love to go see them with you!" },
    ],
  },
  {
    botName: "Eeshit",
    topic: "Startup Ideas",
    messages: [
      { sender: "bot", content: "Hey! Working on my startup and could use a fresh perspective. Coffee?" },
      { sender: "user", content: "Sure! What's your startup about?" },
      { sender: "bot", content: "It's a social connection app actually — would love your thoughts." },
      { sender: "user", content: "That sounds really interesting! I'd love to hear more." },
      { sender: "bot", content: "I'm at the startup hub near the university most afternoons." },
    ],
  },
  {
    botName: "Eeshit",
    topic: "Deep Conversations",
    messages: [
      { sender: "bot", content: "What's the most interesting thing you've learned this week?" },
      { sender: "user", content: "That's a deep question! Let me think..." },
      { sender: "bot", content: "I love conversations that make you think. That's why I'm here." },
      { sender: "user", content: "Same! It's refreshing to meet someone who wants real talk." },
    ],
  },
  {
    botName: "Priya",
    topic: "Book Club",
    messages: [
      { sender: "bot", content: "Hi! Our book club is meeting this Saturday. We're discussing 'The Alchemist'." },
      { sender: "user", content: "I love that book! When and where?" },
      { sender: "bot", content: "It's a really warm group, about 8 of us. We meet at a café in Jawalakhel." },
      { sender: "user", content: "Sounds wonderful! I'd love to join." },
      { sender: "bot", content: "We start at 4pm. Would love to have you!" },
    ],
  },
  {
    botName: "Priya",
    topic: "Poetry & Literature",
    messages: [
      { sender: "bot", content: "Do you enjoy poetry? There's a reading at the museum next week." },
      { sender: "user", content: "I do! I haven't been to a poetry reading in ages." },
      { sender: "bot", content: "It should be lovely. Local poets reading about Kathmandu and life." },
      { sender: "user", content: "Count me in! It'll be nice to experience that." },
    ],
  },
];

export function getConversationStarter(botName: string): ConversationThread | undefined {
  const matches = DEMO_CONVERSATIONS.filter((c) => c.botName === botName);
  if (matches.length === 0) return undefined;
  return matches[Math.floor(Math.random() * matches.length)];
}

export function getConversationStartersForUser(botName: string): ConversationThread[] {
  return DEMO_CONVERSATIONS.filter((c) => c.botName === botName);
}
