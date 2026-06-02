import type {
  AspectRatio,
  CameraPreset,
  ColorPreset,
  LightingPreset,
  MoodPreset,
  QualityPreset,
  StylePreset,
  TargetTool,
} from "@/lib/types";
import {
  ASPECT_RATIO_DESCRIPTIONS,
  CAMERA_DESCRIPTIONS,
  COLOR_DESCRIPTIONS,
  LIGHTING_DESCRIPTIONS,
  MOOD_DESCRIPTIONS,
  QUALITY_DESCRIPTIONS,
  STYLE_DESCRIPTIONS,
  TARGET_DESCRIPTIONS,
} from "@/lib/optionHelp";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

function withDescriptions<T extends string>(
  entries: { value: T; label: string }[],
  descriptions: Record<T, string>
): SelectOption<T>[] {
  return entries.map((entry) => ({
    ...entry,
    description: descriptions[entry.value],
  }));
}

export const STYLE_OPTIONS: SelectOption<StylePreset>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "photo", label: "실사" },
    { value: "cinematic", label: "시네마틱" },
    { value: "watercolor", label: "수채화" },
    { value: "oil", label: "유화" },
    { value: "anime", label: "애니메이션" },
    { value: "illustration", label: "일러스트" },
    { value: "concept-art", label: "콘셉트아트" },
    { value: "3d", label: "3D" },
    { value: "pixel-art", label: "픽셀아트" },
    { value: "sketch", label: "연필 스케치" },
    { value: "pop-art", label: "팝아트" },
    { value: "art-deco", label: "아르데코" },
    { value: "cyberpunk", label: "사이버펑크" },
    { value: "steampunk", label: "스팀펑크" },
    { value: "fantasy", label: "판타지" },
    { value: "minimalist", label: "미니멀" },
    { value: "product-photo", label: "제품 사진" },
    { value: "food-photo", label: "음식 사진" },
    { value: "fashion-photo", label: "패션 사진" },
  ],
  STYLE_DESCRIPTIONS
);

export const TARGET_OPTIONS: SelectOption<TargetTool>[] = withDescriptions(
  [
    { value: "generic", label: "일반" },
    { value: "midjourney", label: "Midjourney" },
    { value: "stable-diffusion", label: "Stable Diffusion" },
  ],
  TARGET_DESCRIPTIONS
);

export const MOOD_OPTIONS: SelectOption<MoodPreset>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "calm", label: "차분함" },
    { value: "dramatic", label: "드라마틱" },
    { value: "mysterious", label: "신비로움" },
    { value: "cheerful", label: "밝음" },
    { value: "nostalgic", label: "노스탤지어" },
    { value: "epic", label: "에픽" },
    { value: "dreamy", label: "몽환적" },
    { value: "melancholic", label: "쓸쓸함" },
    { value: "whimsical", label: "엉뚱함" },
  ],
  MOOD_DESCRIPTIONS
);

export const ASPECT_RATIO_OPTIONS: SelectOption<AspectRatio>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "1:1", label: "1:1 (정사각)" },
    { value: "16:9", label: "16:9 (가로)" },
    { value: "9:16", label: "9:16 (세로)" },
    { value: "4:3", label: "4:3" },
    { value: "3:2", label: "3:2" },
    { value: "2:3", label: "2:3 (세로)" },
    { value: "21:9", label: "21:9 (시네마)" },
  ],
  ASPECT_RATIO_DESCRIPTIONS
);

export const LIGHTING_OPTIONS: SelectOption<LightingPreset>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "natural", label: "자연광" },
    { value: "golden-hour", label: "골든아워" },
    { value: "blue-hour", label: "블루아워" },
    { value: "studio", label: "스튜디오" },
    { value: "softbox", label: "소프트박스" },
    { value: "rembrandt", label: "렘브란트" },
    { value: "rim-light", label: "림라이트" },
    { value: "backlit", label: "백라이트" },
    { value: "neon", label: "네온" },
    { value: "low-key", label: "로우키" },
    { value: "high-key", label: "하이키" },
  ],
  LIGHTING_DESCRIPTIONS
);

export const CAMERA_OPTIONS: SelectOption<CameraPreset>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "close-up", label: "클로즈업" },
    { value: "wide-24mm", label: "광각 24mm" },
    { value: "standard-50mm", label: "표준 50mm" },
    { value: "portrait-85mm", label: "인물 85mm" },
    { value: "macro", label: "매크로" },
    { value: "telephoto", label: "망원" },
    { value: "drone", label: "드론샷" },
    { value: "birds-eye", label: "버드아이" },
    { value: "worms-eye", label: "웜아이" },
    { value: "dutch-angle", label: "더치앵글" },
    { value: "shallow-dof", label: "얕은 심도" },
  ],
  CAMERA_DESCRIPTIONS
);

export const COLOR_OPTIONS: SelectOption<ColorPreset>[] = withDescriptions(
  [
    { value: "auto", label: "자동" },
    { value: "warm", label: "따뜻한 톤" },
    { value: "cool", label: "차가운 톤" },
    { value: "pastel", label: "파스텔" },
    { value: "monochrome", label: "모노크롬" },
    { value: "vivid", label: "비비드" },
    { value: "earth-tone", label: "어스톤" },
    { value: "muted", label: "뮤트" },
  ],
  COLOR_DESCRIPTIONS
);

export const QUALITY_OPTIONS: SelectOption<QualityPreset>[] = withDescriptions(
  [
    { value: "standard", label: "표준" },
    { value: "high", label: "고해상도" },
    { value: "ultra", label: "마스터피스" },
  ],
  QUALITY_DESCRIPTIONS
);

export const KEYWORD_EXAMPLES = [
  "고양이, 일몰, 수채화, 따뜻한 빛",
  "사이버펑크 도시, 비, 네온, 실사",
  "숲 속 오두막, 안개, 일러스트, 고요함",
  "제품 사진, 미니멀 배경, 스튜디오 조명",
];

export const KEYWORD_SOFT_MIN_LENGTH = 10;

export const RANDOM_KEYWORD_IDEAS = [
  "안개 낀 산속 사원",
  "네온 비 내리는 도쿄 골목",
  "우주를 떠다니는 고래",
  "버려진 놀이공원, 가을",
  "수중 도시, 산호초",
  "사막 한가운데 유리 온실",
  "눈 덮인 북유럽 마을, 오로라",
  "빈티지 카페, 창밖 비",
  "거대한 도서관, 떠 있는 책",
  "벚꽃 흩날리는 신사 계단",
  "사이버펑크 탐정, 비 오는 밤",
  "마법의 숲, 빛나는 버섯",
];
