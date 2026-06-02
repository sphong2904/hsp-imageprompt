import { VARIATION_COUNT } from "@/lib/config";
import type { GeneratePromptInput } from "@/lib/types";

/** UI option values must have a matching key in each snippet map (see lib/optionCoverage.test.ts). */
export const STYLE_SNIPPETS: Record<string, string> = {
  auto: "Infer the most fitting visual style from the keywords.",
  photo:
    "Photorealistic: natural textures, believable lighting, accurate anatomy, DSLR or mirrorless camera feel.",
  cinematic:
    "Cinematic film still: anamorphic look, dramatic color grading, shallow depth of field, movie-quality lighting.",
  watercolor:
    "Watercolor: soft washes, paper texture, bleeding edges, delicate pigment layering.",
  oil: "Oil painting: thick visible brushstrokes, rich impasto, canvas texture, classical color depth.",
  anime:
    "Anime: clean linework, expressive eyes, cel shading or soft gradient fills.",
  illustration:
    "Digital illustration: stylized shapes, deliberate brushwork, editorial art direction.",
  "concept-art":
    "Concept art: atmospheric environment design, painterly rendering, game/film production quality.",
  "3d": "3D render: volumetric lighting, realistic materials, octane/unreal engine aesthetic.",
  "pixel-art":
    "Pixel art: crisp dithered pixels, limited retro palette, 16-bit game sprite feel.",
  sketch:
    "Pencil sketch: graphite linework, cross-hatching, monochrome shading on paper.",
  "pop-art":
    "Pop art: bold primary colors, halftone dots, comic outlines, Warhol/Lichtenstein influence.",
  "art-deco":
    "Art deco: geometric ornamentation, symmetry, elegant gold and jewel tones, 1920s glamour.",
  cyberpunk:
    "Cyberpunk: neon-soaked dystopian city, rain, holograms, high-tech low-life atmosphere.",
  steampunk:
    "Steampunk: brass machinery, gears, Victorian retro-futurism, warm sepia palette.",
  fantasy:
    "Fantasy art: mythical, magical atmosphere, epic painterly rendering, rich detail.",
  minimalist:
    "Minimalist: simple shapes, generous negative space, restrained palette, clean composition.",
  "product-photo":
    "Product photography: clean seamless background, studio softbox lighting, sharp commercial detail.",
  "food-photo":
    "Food photography: appetizing textures, warm natural light, shallow depth of field, styled plating.",
  "fashion-photo":
    "Fashion editorial: stylish model posing, high-fashion mood, magazine-grade lighting and styling.",
};

export const TARGET_SNIPPETS: Record<string, string> = {
  generic:
    "Balanced descriptive prose suitable for most image generators (DALL·E, Gemini, Flux). Natural language sentences.",
  midjourney:
    "Midjourney-friendly: vivid sensory phrases, strong atmosphere, concise impactful clauses; avoid overly technical camera jargon. Do NOT include --ar or --no parameters yourself; they are appended automatically.",
  "stable-diffusion":
    "Stable Diffusion-friendly: clear subject tags woven into natural sentences; include material and lighting descriptors. Keep the positive prompt free of negatives (negatives go in a separate field).",
};

export const MOOD_SNIPPETS: Record<string, string> = {
  auto: "Choose mood that best matches the keywords.",
  calm: "Calm, serene, peaceful atmosphere.",
  dramatic: "Dramatic, high contrast, emotionally intense atmosphere.",
  mysterious: "Mysterious, enigmatic, subtle shadows and intrigue.",
  cheerful: "Cheerful, bright, uplifting atmosphere.",
  nostalgic: "Nostalgic, wistful, warm faded memory atmosphere.",
  epic: "Epic, grand, awe-inspiring large-scale atmosphere.",
  dreamy: "Dreamy, ethereal, soft surreal atmosphere.",
  melancholic: "Melancholic, quiet, somber and reflective atmosphere.",
  whimsical: "Whimsical, playful, fairytale-like charm.",
};

export const ASPECT_SNIPPETS: Record<string, string> = {
  auto: "Choose composition that fits the scene naturally.",
  "1:1": "Square 1:1 composition; balanced centered or symmetrical framing.",
  "16:9": "Wide 16:9 cinematic landscape composition.",
  "9:16": "Tall 9:16 vertical composition for portrait or mobile framing.",
  "4:3": "Classic 4:3 photographic composition.",
  "3:2": "Standard 3:2 DSLR landscape composition.",
  "2:3": "Vertical 2:3 portrait/poster composition.",
  "21:9": "Ultra-wide 21:9 cinematic panorama composition.",
};

export const LIGHTING_SNIPPETS: Record<string, string> = {
  auto: "",
  natural: "Soft natural daylight.",
  "golden-hour": "Warm golden-hour sunlight, long soft shadows.",
  "blue-hour": "Cool blue-hour twilight, calm ambient glow.",
  studio: "Clean even studio lighting.",
  softbox: "Soft diffused softbox lighting, gentle shadows.",
  rembrandt: "Rembrandt lighting, dramatic triangular cheek light.",
  "rim-light": "Strong rim light outlining the subject.",
  backlit: "Backlit silhouette, glowing edge light.",
  neon: "Vibrant neon lighting, colorful artificial glow.",
  "low-key": "Low-key lighting, deep shadows, high contrast.",
  "high-key": "High-key lighting, bright airy soft tones.",
};

export const CAMERA_SNIPPETS: Record<string, string> = {
  auto: "",
  "close-up": "Tight close-up framing.",
  "wide-24mm": "Wide-angle 24mm lens, expansive field of view.",
  "standard-50mm": "Standard 50mm lens, natural perspective.",
  "portrait-85mm": "85mm portrait lens, flattering compression, creamy bokeh.",
  macro: "Macro lens, extreme close detail.",
  telephoto: "Telephoto lens, compressed background.",
  drone: "Aerial drone shot from high above.",
  "birds-eye": "Top-down bird's-eye view.",
  "worms-eye": "Low worm's-eye upward angle.",
  "dutch-angle": "Tilted dutch angle, dynamic tension.",
  "shallow-dof": "Shallow depth of field, f/1.8, strong background blur.",
};

export const COLOR_SNIPPETS: Record<string, string> = {
  auto: "",
  warm: "Warm color palette, reds oranges and yellows.",
  cool: "Cool color palette, blues teals and violets.",
  pastel: "Soft pastel color palette.",
  monochrome: "Monochrome / black-and-white palette.",
  vivid: "Vivid saturated color palette.",
  "earth-tone": "Earthy natural color palette, browns and beiges.",
  muted: "Muted desaturated color palette.",
};

export const QUALITY_SNIPPETS: Record<string, string> = {
  standard: "",
  high: "High quality, highly detailed, sharp focus, 8k.",
  ultra: "Masterpiece, ultra detailed, award-winning, intricate detail, best quality.",
};

export function buildOptionContext(input: GeneratePromptInput): string {
  const lines = [
    `Style preference: ${STYLE_SNIPPETS[input.style ?? "auto"]}`,
    `Target tool: ${TARGET_SNIPPETS[input.target ?? "generic"]}`,
    `Mood: ${MOOD_SNIPPETS[input.mood ?? "auto"]}`,
    `Aspect ratio: ${ASPECT_SNIPPETS[input.aspectRatio ?? "auto"]}`,
  ];

  const lighting = LIGHTING_SNIPPETS[input.lighting ?? "auto"];
  if (lighting) lines.push(`Lighting: ${lighting}`);

  const camera = CAMERA_SNIPPETS[input.camera ?? "auto"];
  if (camera) lines.push(`Camera/lens: ${camera}`);

  const color = COLOR_SNIPPETS[input.color ?? "auto"];
  if (color) lines.push(`Color palette: ${color}`);

  const quality = QUALITY_SNIPPETS[input.quality ?? "standard"];
  if (quality) lines.push(`Quality emphasis: ${quality}`);

  if (input.detail?.trim()) {
    lines.push(`Additional scene detail (must honor): ${input.detail.trim()}`);
  }

  if (input.avoid?.trim()) {
    lines.push(
      `Elements to avoid or exclude from the image: ${input.avoid.trim()}`
    );
  }

  return lines.join("\n");
}

export const SCENE_BRIEF_SYSTEM = `You are an expert visual director for AI image generation.

Given user keywords and preferences, output a structured scene brief as JSON only.

Rules:
- Translate Korean keywords into vivid English scene concepts.
- Be specific: concrete subjects, environment, composition (foreground/midground/background), lighting, style, mood, colors, camera/lens feel.
- qualityTags: comma-separated quality descriptors (e.g. highly detailed, 8k, masterpiece).
- avoidElements: what must NOT appear; include user avoid hints if provided.
- Do not use vague words alone (beautiful, nice, amazing).
- No contradictory styles (e.g. photorealistic + flat cartoon unless intentional).
- Output valid JSON matching the schema only; no markdown or commentary.`;

export const COMPOSE_PROMPT_SYSTEM = `You are an expert prompt engineer for AI image generators (Midjourney, DALL·E, Stable Diffusion, Gemini Image, Flux).

You receive a structured scene brief and target-tool guidance. Output JSON only, matching the schema.

Fields:
- "prompt": ONE final image-generation prompt in English. Single flowing paragraph, 120-220 words. Weave all brief fields naturally (subject, environment, composition, lighting, art style, mood, color palette, camera feel, quality tags); do not list field names. No bullet points, no markdown, no quotes, no "Prompt:" label. Follow the target-tool style guidance. For Midjourney, do NOT write --ar/--no/--style parameters (they are appended by code). For Stable Diffusion, keep this positive prompt free of negatives.
- "negativePrompt": comma-separated English terms that should NOT appear, derived from the avoid hints plus sensible defaults for the subject (e.g. "text, watermark, blurry, extra fingers, low quality"). Keep it concise.
- "summary": ONE or TWO short sentences in KOREAN describing what the image depicts, for a non-expert user. Natural Korean, no English.
- "variations": array of EXACTLY ${VARIATION_COUNT} alternative full English prompts (same subject, but different composition/lighting/mood/tone), each 80-180 words. If variations are not requested, return an empty array.

Output ONLY valid JSON.`;

export const FEW_SHOT_EXAMPLE = `
Example:
Keywords: cat, sunset, watercolor
Output paragraph style reference:
A whimsical watercolor painting of a fluffy orange tabby cat perched on a sun-warmed windowsill, soft golden sunset light streaming through gauze curtains. Loose wet-on-wet washes bleed warm amber and rose into cool violet shadows on textured cold-press paper. Shallow depth of field, gentle rim light on fur, midground houseplants silhouetted, background city rooftops dissolving into atmospheric haze. Serene mood, hand-painted illustration feel, highly detailed fur strokes, 8k quality.`;

export function buildBriefUserMessage(input: GeneratePromptInput): string {
  return [
    "Create a scene brief from the following.",
    "",
    `Keywords: ${input.keywords}`,
    "",
    buildOptionContext(input),
  ].join("\n");
}

export function buildComposeUserMessage(
  briefJson: string,
  input: GeneratePromptInput
): string {
  return [
    "Write the final image prompt JSON from this scene brief.",
    "",
    briefJson,
    "",
    buildOptionContext(input),
    "",
    input.variations
      ? `Variations requested: produce exactly ${VARIATION_COUNT} alternative prompts in "variations".`
      : `Variations NOT requested: return an empty "variations" array.`,
    "",
    "Constraints: main prompt is a single English paragraph, 120-220 words, no markdown.",
  ].join("\n");
}

export const SCENE_BRIEF_JSON_SCHEMA = {
  type: "object",
  properties: {
    subject: {
      type: "string",
      description: "Main subject(s) and key actions",
    },
    environment: {
      type: "string",
      description: "Setting, location, time of day, weather",
    },
    composition: {
      type: "string",
      description: "Framing, foreground/midground/background, aspect feel",
    },
    lighting: {
      type: "string",
      description: "Light quality, direction, color temperature",
    },
    style: {
      type: "string",
      description: "Art style and rendering approach",
    },
    mood: { type: "string", description: "Emotional atmosphere" },
    colorPalette: {
      type: "string",
      description: "Dominant colors and harmonies",
    },
    camera: {
      type: "string",
      description: "Lens, angle, depth of field",
    },
    qualityTags: {
      type: "string",
      description: "Comma-separated quality keywords",
    },
    avoidElements: {
      type: "string",
      description: "What must not appear in the image",
    },
  },
  required: [
    "subject",
    "environment",
    "composition",
    "lighting",
    "style",
    "mood",
    "colorPalette",
    "camera",
    "qualityTags",
  ],
} as const;

export const COMPOSE_PROMPT_JSON_SCHEMA = {
  type: "object",
  properties: {
    prompt: {
      type: "string",
      description: "Final English image prompt, single paragraph 120-220 words",
    },
    negativePrompt: {
      type: "string",
      description: "Comma-separated English negative terms",
    },
    summary: {
      type: "string",
      description: "1-2 short Korean sentences describing the image",
    },
    variations: {
      type: "array",
      description: "Alternative English prompts (empty if not requested)",
      items: { type: "string" },
    },
  },
  required: ["prompt", "negativePrompt", "summary", "variations"],
} as const;
