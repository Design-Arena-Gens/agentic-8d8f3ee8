export type ToneOption = "friendly" | "professional" | "enthusiastic" | "empathetic";
export type LengthOption = "brief" | "standard" | "detailed";

export interface ScenarioPrompt {
  id: string;
  label: string;
  context: string;
  defaultHook: string;
}

export interface ScenarioConfig {
  id: string;
  label: string;
  description: string;
  prompts: ScenarioPrompt[];
}

export const TONES: Record<ToneOption, { label: string; guide: string; opening: string; closing: string }> = {
  friendly: {
    label: "Friendly",
    guide: "Warm, casual, and upbeat wording.",
    opening: "Hey",
    closing: "Talk soon!"
  },
  professional: {
    label: "Professional",
    guide: "Clear, confident, and respectful.",
    opening: "Hello",
    closing: "Thank you"
  },
  enthusiastic: {
    label: "Enthusiastic",
    guide: "High-energy language with feel-good cues.",
    opening: "Hi there",
    closing: "Can't wait!"
  },
  empathetic: {
    label: "Empathetic",
    guide: "Supportive and understanding language.",
    opening: "Hi",
    closing: "Here for you"
  }
};

export const LENGTHS: Record<LengthOption, { label: string; hint: string; sentences: number }> = {
  brief: { label: "Brief", hint: "1-2 sentences", sentences: 2 },
  standard: { label: "Standard", hint: "3 sentences", sentences: 3 },
  detailed: { label: "Detailed", hint: "4-5 sentences", sentences: 5 }
};

export const SCENARIOS: ScenarioConfig[] = [
  {
    id: "follow-up",
    label: "Follow Up",
    description: "Send a timely follow up or reminder after a previous chat.",
    prompts: [
      {
        id: "friendly-check-in",
        label: "Friendly check-in",
        context: "You want to check in on a previous conversation without sounding pushy.",
        defaultHook: "Just checking back in about"
      },
      {
        id: "resource-share",
        label: "Share a resource",
        context: "You promised to share a link, attachment, or next step.",
        defaultHook: "Wanted to send over"
      }
    ]
  },
  {
    id: "support",
    label: "Customer Support",
    description: "Respond quickly to support questions with clarity.",
    prompts: [
      {
        id: "issue-ack",
        label: "Acknowledge issue",
        context: "Customer reported an issue and needs reassurance.",
        defaultHook: "Thanks for flagging this"
      },
      {
        id: "provide-update",
        label: "Provide update",
        context: "Give status update on an open ticket or request.",
        defaultHook: "Quick update on your request"
      }
    ]
  },
  {
    id: "scheduling",
    label: "Scheduling",
    description: "Coordinate timing with a concise note.",
    prompts: [
      {
        id: "confirm",
        label: "Confirm a time",
        context: "You need to confirm a meeting or appointment.",
        defaultHook: "Looking forward to our"
      },
      {
        id: "reschedule",
        label: "Reschedule",
        context: "You have to move an existing commitment.",
        defaultHook: "Could we shift"
      }
    ]
  },
  {
    id: "thank-you",
    label: "Thank You",
    description: "Express gratitude with polish.",
    prompts: [
      {
        id: "quick-gratitude",
        label: "Quick gratitude",
        context: "Say thanks right after an interaction.",
        defaultHook: "Really appreciate"
      },
      {
        id: "gift-thanks",
        label: "Thank for gift",
        context: "Respond to a thoughtful gesture.",
        defaultHook: "That gift made my day"
      }
    ]
  }
];

export interface ReplyBuilderInput {
  scenarioId: string;
  promptId: string;
  tone: ToneOption;
  length: LengthOption;
  personName?: string;
  keyDetails?: string;
  callToAction?: string;
  customNote?: string;
}

const sentencePadding: Record<LengthOption, string[]> = {
  brief: [
    "Let me know what you think.",
    "Appreciate the update!",
    "Hope that works for you."
  ],
  standard: [
    "Let me know if you need anything else.",
    "Happy to answer any questions that pop up.",
    "Talk soon and thanks again!"
  ],
  detailed: [
    "If anything is unclear, just reply here and I’ll jump back in.",
    "I packed everything in so you have it handy.",
    "Appreciate you and excited to keep this moving."
  ]
};

const tonalityFlair: Record<ToneOption, string[]> = {
  friendly: ["😊", "👋"],
  professional: [""],
  enthusiastic: ["🔥", "✨"],
  empathetic: ["🤝", "💛"]
};

const cleanSentence = (value: string) => value.replace(/\s+/g, " ").trim();

export function generateReply(input: ReplyBuilderInput): string {
  const scenario = SCENARIOS.find((entry) => entry.id === input.scenarioId) ?? SCENARIOS[0];
  const prompt = scenario.prompts.find((entry) => entry.id === input.promptId) ?? scenario.prompts[0];
  const tone = TONES[input.tone];
  const length = LENGTHS[input.length];

  const nameSegment = input.personName ? ` ${input.personName}` : "";
  const hookBase = `${tone.opening}${nameSegment ? ` ${nameSegment}` : ""}! ${prompt.defaultHook}`;
  const hook = cleanSentence(`${hookBase} ${input.keyDetails ?? prompt.context.toLowerCase()}.`);

  const detailSegments: string[] = [];

  if (input.keyDetails) {
    detailSegments.push(cleanSentence(input.keyDetails));
  }

  if (input.customNote) {
    detailSegments.push(cleanSentence(input.customNote));
  }

  if (input.callToAction) {
    const cta = cleanSentence(input.callToAction);
    detailSegments.push(cta.endsWith("?") ? cta : `${cta}?`);
  }

  const baseTail = `${tone.closing}${nameSegment ? `, ${nameSegment.split(" ")[0]}` : ""}`;

  const filler = sentencePadding[input.length];

  const body: string[] = [hook];

  detailSegments.forEach((segment) => {
    if (segment) {
      const punctuation = /[.!?]$/.test(segment) ? "" : ".";
      body.push(`${segment}${punctuation}`);
    }
  });

  const needsPadding = body.length < length.sentences;
  if (needsPadding) {
    const remaining = length.sentences - body.length;
    for (let i = 0; i < remaining; i += 1) {
      body.push(filler[i % filler.length]);
    }
  }

  body.push(`${baseTail}${tonalityFlair[input.tone][0] ?? ""}`.trim());

  return body.join(" ");
}

export const defaultBuilderState: ReplyBuilderInput = {
  scenarioId: SCENARIOS[0].id,
  promptId: SCENARIOS[0].prompts[0].id,
  tone: "friendly",
  length: "standard",
  personName: "Alex",
  keyDetails: "about the plan we chatted through",
  callToAction: "Can you give me a quick thumbs up if that timing still works",
  customNote: "Happy to adjust if something changed on your end"
};
