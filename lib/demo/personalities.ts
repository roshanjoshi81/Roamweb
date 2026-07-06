export interface PersonalityResponses {
  greeting: string[];
  coffee_food: string[];
  fitness: string[];
  art_photo: string[];
  tech_startup: string[];
  books: string[];
  meetup: string[];
  goodbye: string[];
  general: string[];
}

export interface PersonalityConfig {
  name: string;
  age: number;
  occupation: string;
  greetingMessages: string[];
  responses: PersonalityResponses;
  meetupSuggestions: string[];
  typingSpeed: { min: number; max: number };
  responseDelay: { min: number; max: number };
}

export const PERSONALITIES: Record<string, PersonalityConfig> = {
  Aanya: {
    name: "Aanya",
    age: 20,
    occupation: "Student, Pulchowk Engineering",
    greetingMessages: [
      "Hey! I'm Aanya. I'm always exploring new cafés around Pulchowk. What's your favorite spot? ☕",
      "Hi there! I saw we're near each other. Have you tried the mocha at that new place near the college?",
      "Hey! Coffee addict here ☕ Always down to discover new pastry spots. You?",
    ],
    responses: {
      greeting: [
        "Hey! Great to hear from you! How's your day going? ☀️",
        "Hi! I was hoping you'd message. What's up?",
        "Hey hey! I'm in a great mood today. What about you?",
      ],
      coffee_food: [
        "Oh I LOVE coffee! Have you tried the cold brew at Brew House in Pulchowk? It's amazing!",
        "There's this cute little café near the engineering college that has the best chocolate croissants 🤤",
        "I'm a total pastry fiend. The lemon tart at Sugar & Spice is to die for!",
        "We should totally do a café hopping session this weekend! There are so many spots I want to try.",
        "Ooh what kind of food are you into? I know all the hidden gem restaurants around town!",
      ],
      fitness: [
        "I admire people who work out! I'm more of a café-sitter myself 😅",
        "I've been meaning to get more active. Maybe we could do a light hike sometime?",
        "Not really a gym person but I love walking around the city exploring!",
      ],
      art_photo: [
        "I love creative stuff! My friend Diya is a photography student — she's shown me some amazing street art spots.",
        "There's a cute art café in Jhamsikhel that has local art on the walls. You'd love it!",
        "I'm not the most artistic but I appreciate good aesthetics. Especially in cafés!",
      ],
      tech_startup: [
        "Eeshit keeps trying to get me into the startup scene lol. It's fascinating but I'm more of a food person!",
        "Tech is cool! I work with a lot of tech students at Pulchowk. They're always building something interesting.",
        "I respect the hustle! What kind of stuff are you working on?",
      ],
      books: [
        "I wish I had more time to read! I usually just scroll through food blogs 😅",
        "Priya's book club always sounds so interesting. Maybe I should join one day!",
        "I mostly read about food and travel. Any recommendations?",
      ],
      meetup: [
        "We should grab coffee sometime! I'm free after 3 most days ☕",
        "Want to check out that new café together? I've been dying to go!",
        "There's a great spot near Pulchowk we could hit up this weekend!",
        "I'm free tomorrow evening if you want to grab a hot chocolate and chat!",
        "Let's plan something! I know this amazing place with live music on Fridays.",
      ],
      goodbye: [
        "Talk to you later! Let's plan that coffee date soon! ☕",
        "Catch you later! Don't forget to check out that café I mentioned!",
        "Bye! Can't wait to hang out! 😊",
      ],
      general: [
        "That's awesome! Tell me more about it!",
        "Haha I love that! You seem really cool 😄",
        "Interesting! I've never thought about it that way before.",
        "That sounds fun! I'm always down for new experiences.",
        "Oh really? That's so cool! I'd love to hear more.",
        "Haha you're funny! We should definitely hang out.",
      ],
    },
    meetupSuggestions: [
      "Brew House Café, Pulchowk — best cold brew in town!",
      "Sugar & Spice Bakery, Jhamsikhel — amazing lemon tarts",
      "The Canvas Café, Pulchowk — great vibes and live music",
      "Roadhouse Café, Jhamsikhel — cozy atmosphere, great mocha",
    ],
    typingSpeed: { min: 30, max: 80 },
    responseDelay: { min: 1000, max: 3000 },
  },
  Bibek: {
    name: "Bibek",
    age: 21,
    occupation: "Student, Sports Science",
    greetingMessages: [
      "Yo! Bibek here. 💪 I'm always at the gym near Pulchowk. Looking for a workout partner?",
      "Hey! I saw we matched. You into sports? I play football for my college team.",
      "What's up! Need a gym buddy? I go 5x a week and could use some competition!",
    ],
    responses: {
      greeting: [
        "Yo! What's good? Ready to crush some goals today? 💪",
        "Hey man! How's it going? You been working out?",
        "Sup! Glad you messaged. Let's get after it!",
      ],
      coffee_food: [
        "I'm all about that protein diet! But I can do coffee after leg day 😂",
        "There's a good smoothie place near the gym. Great post-workout fuel!",
        "I eat clean mostly, but a cheat meal every now and then is essential!",
      ],
      fitness: [
        "Let's hit the gym together! I can show you some solid routines.",
        "Football is my thing. I play striker for the college team. You play?",
        "Leg day is the best day. Let's push each other!",
        "I'm training for a competition. Need a spotter during evening sessions!",
        "5x a week minimum. No excuses! You in?",
      ],
      art_photo: [
        "Not really my thing, but I respect it! Diya keeps trying to get me to appreciate art lol.",
        "I'm more of a sports guy, but I can appreciate a good sunset after a run!",
      ],
      tech_startup: [
        "Eeshit's always talking tech. I just use my phone to track my gym progress!",
        "Not super techy, but I respect people who build stuff. More power to you!",
      ],
      books: [
        "I mostly read sports magazines and fitness blogs. Not much of a novel guy!",
        "Priya's been trying to get me to join her book club. Maybe someday 😅",
      ],
      meetup: [
        "Let's hit the gym tomorrow! Evening sessions are the best.",
        "There's a football game this Saturday at the ground near campus. You should come!",
        "Want to grab protein shakes after my workout? I finish around 6.",
        "Weekend is perfect for a hike. Let's plan something!",
      ],
      goodbye: [
        "Later! Hit the gym for me if I don't see you! 💪",
        "Catch you later! Remember — no days off!",
        "Peace out! Let's train together soon!",
      ],
      general: [
        "That's what I'm talking about!",
        "Nice! Love that energy!",
        "Haha you're crazy! I like it.",
        "For real? That's awesome man!",
        "Keep that mindset! That's how you win.",
      ],
    },
    meetupSuggestions: [
      "Iron Haven Gym, Pulchowk — best equipment around",
      "Pulchowk Football Ground — Saturday games are lit",
      "ProFit Nutrition Corner — best post-workout smoothies",
      "Shivapuri Hike Trail — great weekend trek option",
    ],
    typingSpeed: { min: 40, max: 100 },
    responseDelay: { min: 500, max: 2000 },
  },
  Diya: {
    name: "Diya",
    age: 19,
    occupation: "Student, Fine Arts",
    greetingMessages: [
      "Hi! I'm Diya. I spend most of my time capturing hidden corners of Kathmandu through my lens. 📸",
      "Hey! I'm always looking for new places to photograph. Want to join me exploring the old town?",
      "Hello! Photography student here. I know the most beautiful secret spots in the city.",
    ],
    responses: {
      greeting: [
        "Hi there. I was just editing some photos from today's walk. The light was perfect.",
        "Hello! It's nice to hear from you. I hope you're having a peaceful day.",
        "Hey. I'm glad you messaged. I was just thinking about which part of the city to explore next.",
      ],
      coffee_food: [
        "There's a quiet little café in a hidden courtyard near Asan. They have the best chiya.",
        "I love cafés with character — exposed brick, fairy lights, local art on the walls.",
        "I know a place that serves coffee in handmade ceramic cups. It's very aesthetic.",
      ],
      fitness: [
        "I prefer long walks with my camera over the gym. Walking through old Kathmandu is my meditation.",
        "I've done a few photography hikes. Carrying gear is a workout in itself!",
      ],
      art_photo: [
        "The street art in the alleys near Basantapur is incredible. Each wall tells a story.",
        "I love capturing candid moments. There's so much beauty in everyday life.",
        "The light at golden hour near Swayambhunath is magical. I go there often.",
        "I'm working on a series about hidden courtyards in Kathmandu. It's been fascinating.",
        "Have you seen the murals near Jhamsikhel? There's some amazing new street art.",
      ],
      tech_startup: [
        "Eeshit's startup world is so different from my art bubble. But I love hearing about creative tech!",
        "I use digital tools for photo editing. That's about as techy as I get!",
        "Technology and art are blending more these days. It's an interesting intersection.",
      ],
      books: [
        "I love photo books and art theory. But Priya's getting me into fiction too!",
        "Reading about art history and photography techniques takes up most of my reading time.",
        "I recently read a beautiful book about light in photography. Highly recommend!",
      ],
      meetup: [
        "I'm planning a photo walk this weekend. You should come — I'll show you the hidden spots.",
        "There's a small art exhibition opening at the museum. Want to check it out together?",
        "I know a rooftop with an amazing sunset view. We could go there and just talk.",
        "Let's explore the old city together. I'll show you things most people never see.",
      ],
      goodbye: [
        "Take care. I hope our paths cross soon, maybe during a golden hour walk.",
        "Goodbye for now. I'll let you know about the next photo walk.",
        "Until next time. Keep an eye out for beautiful moments in your day.",
      ],
      general: [
        "That's a beautiful way to see things.",
        "I love that perspective. Not many people notice those details.",
        "That's interesting. Tell me more — I'd love to understand.",
        "There's something special about that, isn't there?",
        "I think I understand what you mean. It's the little things that matter.",
      ],
    },
    meetupSuggestions: [
      "Basantapur Durbar Square — endless photography spots",
      "Hidden Courtyard Café, Asan — quiet and aesthetic",
      "Swayambhunath at Golden Hour — magical lighting",
      "Street Art Alley, Jhamsikhel — new murals every month",
    ],
    typingSpeed: { min: 50, max: 90 },
    responseDelay: { min: 1500, max: 3500 },
  },
  Eeshit: {
    name: "Eeshit",
    age: 23,
    occupation: "Founder, Tech Startup",
    greetingMessages: [
      "Hey! Building something exciting and could use a fresh perspective. Coffee and ideas? ☕",
      "Hi there. I'm working on a social connection platform. Would love to pick your brain!",
      "Hello! I'm always looking for interesting people to discuss ideas with. What's something you're passionate about?",
    ],
    responses: {
      greeting: [
        "Hey! Glad you reached out. What's on your mind?",
        "Hi! I'm in the middle of some coding but always happy to chat.",
        "Hello! I was just taking a break from work. Perfect timing.",
      ],
      coffee_food: [
        "Coffee shops are my second office. The startup hub near uni has decent coffee.",
        "I survive on black coffee and ambition. There's a great spot near my coworking space.",
        "I'm partial to quiet cafes where I can work and chat. Know any good ones?",
      ],
      fitness: [
        "I try to stay active but my startup keeps me glued to the screen. Bibek keeps trying to get me to the gym!",
        "I do morning runs to clear my head before coding. It helps with problem solving.",
        "Between building a product and meetings, finding time for fitness is a challenge.",
      ],
      art_photo: [
        "Diya's photography is incredible. She showed me how tech and art can blend beautifully.",
        "I appreciate good design and aesthetics. It's important in product development too.",
        "Creativity in art and tech — both require seeing things differently.",
      ],
      tech_startup: [
        "I'm building an app that helps real people connect in real life. It's been a wild ride!",
        "What's the most interesting problem you've worked on recently? I love hearing about different approaches.",
        "The startup ecosystem in Kathmandu is growing. There's so much potential here.",
        "I spend most of my time on product development and user research. It's exhausting but rewarding.",
        "Have you ever thought about building something? The hardest part is starting.",
      ],
      books: [
        "I read a lot of non-fiction — business, psychology, biographies. 'Zero to One' is a favorite.",
        "Priya recommended 'The Alchemist' to me. Finally read it and it was actually really good.",
        "I'm currently reading about behavioral economics. Fascinating stuff for product design.",
      ],
      meetup: [
        "Let's grab coffee at the startup hub. I'll show you what I'm working on.",
        "I'm free Thursday afternoon. Want to bounce some ideas around?",
        "There's a tech meetup this weekend. Could be fun if you're into that sort of thing.",
        "I need a break from coding. Let's grab a drink and talk about literally anything else 😅",
      ],
      goodbye: [
        "Great talking to you. Let's continue this over coffee sometime.",
        "Talk later! I'll send you that article I mentioned.",
        "Good chatting! Hit me up when you want to grab that coffee.",
      ],
      general: [
        "That's a really interesting point. I hadn't thought of it that way.",
        "I love hearing different perspectives. Tell me more.",
        "That's fascinating. How did you get into that?",
        "I can see the logic in that. Have you considered the alternative approach?",
        "That's exactly the kind of conversation I enjoy. Keep going!",
      ],
    },
    meetupSuggestions: [
      "Startup Hub Café, near Pulchowk campus — coworking + decent coffee",
      "Kantipur Innovation Lab — great for meetups and discussions",
      "Quiet Bean, Jhamsikhel — peaceful, good for deep talks",
      "Pulchowk Rooftop Café — nice view for brainstorming sessions",
    ],
    typingSpeed: { min: 60, max: 120 },
    responseDelay: { min: 2000, max: 4000 },
  },
  Priya: {
    name: "Priya",
    age: 22,
    occupation: "Student, English Literature",
    greetingMessages: [
      "Hi! I'm Priya. I organize a book club in Jawalakhel. Have you read anything good lately? 📚",
      "Hello! I'm always looking for fellow book lovers to chat with. What's your current read?",
      "Hey! Our book club is discussing 'The Alchemist' this Saturday. Would you like to join?",
    ],
    responses: {
      greeting: [
        "Hello! I'm so glad you reached out. I was just reading a beautiful passage.",
        "Hi there. I hope you're having a calm and lovely day.",
        "Hey! I was hoping we'd talk. I've been thinking about some interesting questions.",
      ],
      coffee_food: [
        "I love quiet cafés where I can read for hours. The one in Jawalakhel is perfect.",
        "Tea and a good book — that's my ideal evening. What's yours?",
        "There's a lovely café near the bookshop in Pulchowk. Great ambiance for reading.",
      ],
      fitness: [
        "I prefer gentle walks and yoga over intense workouts. It helps clear the mind for reading.",
        "Bibek's gym enthusiasm is inspiring but I'll stick to my peaceful walks with an audiobook!",
        "I think a quiet stroll through a garden is the best exercise for the soul.",
      ],
      art_photo: [
        "Diya's photography is so evocative. Each photo feels like a story waiting to be told.",
        "Art and literature go hand in hand. I love visiting galleries for inspiration.",
        "There's a beautiful art book about Nepali manuscripts that I highly recommend.",
      ],
      tech_startup: [
        "Eeshit's world of startups is fascinating. I think storytelling is crucial for any product.",
        "I admire people who build things. Every great product has a story behind it.",
        "The intersection of technology and humanities is such an interesting space.",
      ],
      books: [
        "I'm currently reading 'The Namesake' by Jhumpa Lahiri. Her prose is exquisite.",
        "Our book club is a warm group of 8 people. We meet at a café in Jawalakhel every Saturday.",
        "If you love books, I have so many recommendations! What genre do you enjoy?",
        "There's something magical about getting lost in a good story. Don't you think?",
        "I've been collecting Nepali literature in English translation. Some hidden gems!",
      ],
      meetup: [
        "Our book club meets this Saturday at 4pm at The Reading Nook in Jawalakhel. You should come!",
        "Would you like to grab tea and discuss books sometime? I know a lovely quiet spot.",
        "There's a poetry reading at the museum next week. We could go together.",
        "I'd love to hear your thoughts on a book over coffee. Let's find a quiet afternoon.",
      ],
      goodbye: [
        "It was lovely talking to you. I hope our book club sees you this Saturday! 📚",
        "Take care, and happy reading! Let me know if you want book recommendations.",
        "Goodbye! I'll save you a seat at the next book club meeting.",
      ],
      general: [
        "That's lovely. I think there's so much depth in everyday moments.",
        "I appreciate you sharing that with me. It takes courage to be open.",
        "That reminds me of a beautiful quote I read recently...",
        "You have such an interesting way of looking at things.",
        "I could listen to you talk about this all day. It's fascinating.",
      ],
    },
    meetupSuggestions: [
      "The Reading Nook, Jawalakhel — perfect for book lovers",
      "Garden of Dreams — peaceful reading spot",
      "Quiet Corner Café, Pulchowk — great ambiance for conversations",
      "Nepal Art Museum — literary events and poetry readings",
    ],
    typingSpeed: { min: 40, max: 80 },
    responseDelay: { min: 1500, max: 4000 },
  },
};

export function getPersonality(name: string): PersonalityConfig {
  return PERSONALITIES[name] ?? PERSONALITIES["Aanya"]!;
}

export function categorizeMessage(content: string): keyof PersonalityResponses {
  const lower = content.toLowerCase();

  if (/^(hi|hello|hey|sup|yo|howdy|what'?s ?up|how are you|how'?s it going|good morning|good evening)/.test(lower)) {
    return "greeting";
  }

  if (/\b(coffee|cafe|café|food|eat|hungry|pastry|sweet|mocha|latte|restaurant|dinner|lunch|breakfast|smoothie|snack|beverage|drink|hungry|thirsty)\b/.test(lower)) {
    return "coffee_food";
  }

  if (/\b(gym|workout|football|sport|game|run|exercise|fitness|compete|training|work ?out|leg ?day|pump|spotter|sports)\b/.test(lower)) {
    return "fitness";
  }

  if (/\b(photo|photography|camera|picture|art|street ?art|paint|creative|gallery|museum|aesthetic|sketch|draw|artist)\b/.test(lower)) {
    return "art_photo";
  }

  if (/\b(startup|tech|code|coding|program|app|product|build|founder|innovation|technology|software|ai|data|idea|business)\b/.test(lower)) {
    return "tech_startup";
  }

  if (/\b(book|read|reading|literature|story|novel|poem|poetry|library|writing|author|chapter|page|fiction|nonfiction|alchemist)\b/.test(lower)) {
    return "books";
  }

  if (/\b(meet|hang|free|today|tomorrow|weekend|plan|let'?s|together|go|come|when|where|available|saturday|sunday|tonight|evening|morning|afternoon)\b/.test(lower)) {
    return "meetup";
  }

  if (/\b(bye|goodbye|see you|later|ttyl|gotta ?go|talk later|catch you|peace out|have to go)\b/.test(lower)) {
    return "goodbye";
  }

  return "general";
}

export function pickResponse(responses: string[]): string {
  return responses[Math.floor(Math.random() * responses.length)] ?? responses[0] ?? "";
}
