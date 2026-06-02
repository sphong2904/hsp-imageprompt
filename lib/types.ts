export type StylePreset =
  | "auto"
  | "photo"
  | "cinematic"
  | "watercolor"
  | "oil"
  | "anime"
  | "illustration"
  | "concept-art"
  | "3d"
  | "pixel-art"
  | "sketch"
  | "pop-art"
  | "art-deco"
  | "cyberpunk"
  | "steampunk"
  | "fantasy"
  | "minimalist"
  | "product-photo"
  | "food-photo"
  | "fashion-photo";

export type TargetTool = "generic" | "midjourney" | "stable-diffusion";

export type MoodPreset =
  | "auto"
  | "calm"
  | "dramatic"
  | "mysterious"
  | "cheerful"
  | "nostalgic"
  | "epic"
  | "dreamy"
  | "melancholic"
  | "whimsical";

export type AspectRatio =
  | "auto"
  | "1:1"
  | "16:9"
  | "9:16"
  | "4:3"
  | "3:2"
  | "2:3"
  | "21:9";

export type LightingPreset =
  | "auto"
  | "natural"
  | "golden-hour"
  | "blue-hour"
  | "studio"
  | "softbox"
  | "rembrandt"
  | "rim-light"
  | "backlit"
  | "neon"
  | "low-key"
  | "high-key";

export type CameraPreset =
  | "auto"
  | "close-up"
  | "wide-24mm"
  | "standard-50mm"
  | "portrait-85mm"
  | "macro"
  | "telephoto"
  | "drone"
  | "birds-eye"
  | "worms-eye"
  | "dutch-angle"
  | "shallow-dof";

export type ColorPreset =
  | "auto"
  | "warm"
  | "cool"
  | "pastel"
  | "monochrome"
  | "vivid"
  | "earth-tone"
  | "muted";

export type QualityPreset = "standard" | "high" | "ultra";

export type NegativePresetKey =
  | "text"
  | "watermark"
  | "low-quality"
  | "blurry"
  | "extra-fingers"
  | "deformed"
  | "oversaturated"
  | "frame";

export type GeneratePromptInput = {
  keywords: string;
  style?: StylePreset;
  target?: TargetTool;
  mood?: MoodPreset;
  aspectRatio?: AspectRatio;
  lighting?: LightingPreset;
  camera?: CameraPreset;
  color?: ColorPreset;
  quality?: QualityPreset;
  avoid?: string;
  detail?: string;
  variations?: boolean;
};

export type SceneBrief = {
  subject: string;
  environment: string;
  composition: string;
  lighting: string;
  style: string;
  mood: string;
  colorPalette: string;
  camera: string;
  qualityTags: string;
  avoidElements?: string;
};

export type PromptResultData = {
  prompt: string;
  negativePrompt: string;
  summary: string;
  variations: string[];
};

export type KeywordFormValues = GeneratePromptInput & {
  negativeKeys?: NegativePresetKey[];
  avoidCustom?: string;
};

export type HistoryEntry = {
  id: string;
  createdAt: number;
  pinned: boolean;
  values: KeywordFormValues;
  result: PromptResultData;
};

export const DEFAULT_PROMPT_OPTIONS: Required<
  Pick<
    GeneratePromptInput,
    | "style"
    | "target"
    | "mood"
    | "aspectRatio"
    | "lighting"
    | "camera"
    | "color"
    | "quality"
    | "avoid"
    | "detail"
    | "variations"
  >
> = {
  style: "auto",
  target: "generic",
  mood: "auto",
  aspectRatio: "auto",
  lighting: "auto",
  camera: "auto",
  color: "auto",
  quality: "standard",
  avoid: "",
  detail: "",
  variations: false,
};
