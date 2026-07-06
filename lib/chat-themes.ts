export interface ChatTheme {
  id: string;
  name: string;
  myBubble: string;
  theirBubble: string;
  background: string;
}

export const CHAT_THEMES: ChatTheme[] = [
  {
    id: "default",
    name: "Default",
    myBubble: "bg-brand-500 text-white",
    theirBubble: "bg-bg-secondary text-text-primary",
    background: "bg-bg-primary",
  },
  {
    id: "ocean",
    name: "Ocean",
    myBubble: "bg-blue-500 text-white",
    theirBubble: "bg-blue-50 text-blue-900",
    background: "bg-gradient-to-br from-blue-50 via-cyan-50 to-white",
  },
  {
    id: "sunset",
    name: "Sunset",
    myBubble: "bg-orange-500 text-white",
    theirBubble: "bg-orange-50 text-orange-900",
    background: "bg-gradient-to-br from-rose-50 via-orange-50 to-yellow-50",
  },
  {
    id: "forest",
    name: "Forest",
    myBubble: "bg-emerald-500 text-white",
    theirBubble: "bg-emerald-50 text-emerald-900",
    background: "bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50",
  },
  {
    id: "midnight",
    name: "Midnight",
    myBubble: "bg-indigo-600 text-white",
    theirBubble: "bg-indigo-50 text-indigo-900",
    background: "bg-slate-900",
  },
  {
    id: "lavender",
    name: "Lavender",
    myBubble: "bg-purple-500 text-white",
    theirBubble: "bg-purple-50 text-purple-900",
    background: "bg-gradient-to-br from-purple-50 via-pink-50 to-violet-50",
  },
  {
    id: "candy",
    name: "Candy",
    myBubble: "bg-pink-500 text-white",
    theirBubble: "bg-pink-50 text-pink-900",
    background: "bg-gradient-to-br from-pink-50 via-rose-50 to-fuchsia-50",
  },
];

export function getTheme(themeId: string): ChatTheme {
  return CHAT_THEMES.find((t) => t.id === themeId) ?? CHAT_THEMES[0]!;
}
