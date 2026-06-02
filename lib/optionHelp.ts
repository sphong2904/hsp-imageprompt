import type {
  AspectRatio,
  CameraPreset,
  ColorPreset,
  LightingPreset,
  MoodPreset,
  NegativePresetKey,
  QualityPreset,
  StylePreset,
  TargetTool,
} from "@/lib/types";

export type FieldHelpKey =
  | "keywords"
  | "style"
  | "target"
  | "mood"
  | "aspectRatio"
  | "lighting"
  | "camera"
  | "color"
  | "quality"
  | "detail"
  | "avoid";

export type FieldHelp = {
  summary: string;
  detail: string;
};

export const FIELD_HELP: Record<FieldHelpKey, FieldHelp> = {
  keywords: {
    summary: "그리고 싶은 장면을 짧게 적어 주세요. 쉼표로 나누면 좋습니다.",
    detail:
      "주제(무엇), 장소(어디), 스타일(수채화·실사 등), 조명(일몰·스튜디오 등)을 함께 적으면 AI가 더 풍부한 영문 프롬프트를 만듭니다. 예: 고양이, 창가, 일몰, 수채화, 따뜻한 빛. 한국어·영어 모두 가능합니다.",
  },
  style: {
    summary: "그림의 재료·그리기 방식(실사, 수채화 등)을 정합니다.",
    detail:
      "'자동'이면 키워드에서 알맞은 화풍을 추론합니다. 스타일 키워드는 결과에 가장 큰 영향을 주는 요소입니다. 이미지 파일을 만드는 것이 아니라, 그 도구에 붙여 넣을 영문 설명만 생성합니다.",
  },
  target: {
    summary: "어느 AI 그림 도구에 쓸 문장 톤을 맞출지 고릅니다.",
    detail:
      "Midjourney·Stable Diffusion·일반 중에서 고릅니다. 이 앱은 해당 도구에 직접 연결되지 않으며, 생성된 영문 프롬프트를 복사해 각 서비스에 붙여 넣으면 됩니다. Midjourney는 --ar 같은 파라미터를 자동으로 붙이고, Stable Diffusion은 네거티브 프롬프트를 따로 제공합니다.",
  },
  mood: {
    summary: "장면의 감정·톤(차분함, 드라마틱 등)을 정합니다.",
    detail:
      "'자동'이면 키워드에 맞는 분위기를 추론합니다. 선택한 분위기는 최종 영문 프롬프트의 어조와 빛·색감 묘사에 반영됩니다.",
  },
  aspectRatio: {
    summary: "구도·가로세로 비율을 정합니다.",
    detail:
      "정사각(1:1), 가로(16:9), 세로(9:16) 등을 고릅니다. Midjourney 대상일 때는 --ar 파라미터가 자동으로 붙고, 그 외에는 문장 안의 구도 설명에 반영됩니다.",
  },
  lighting: {
    summary: "조명의 종류·방향·색온도를 정합니다.",
    detail:
      "골든아워(따뜻한 일몰빛), 렘브란트(드라마틱한 인물광), 소프트박스(부드러운 스튜디오광) 등 사진·영화 용어를 사용하면 AI가 빛을 더 정확하게 묘사합니다.",
  },
  camera: {
    summary: "카메라 앵글·렌즈·심도를 정합니다.",
    detail:
      "85mm 인물 렌즈는 배경 흐림(얕은 심도), 24mm 광각은 넓은 풍경, 매크로는 극단적 클로즈업을 의미합니다. 사진 용어가 실사 결과를 크게 좌우합니다.",
  },
  color: {
    summary: "전체 색감·팔레트 방향을 정합니다.",
    detail:
      "따뜻한 톤, 차가운 톤, 파스텔, 모노크롬 등 지배적인 색 조화를 알려 줍니다. '자동'이면 장면에 맞춰 선택합니다.",
  },
  quality: {
    summary: "디테일·품질 강조 정도를 정합니다.",
    detail:
      "고해상도·마스터피스 같은 품질 키워드를 더합니다. 과하게 쓰면 오히려 노이즈가 될 수 있어, 기본은 '표준'을 권장합니다.",
  },
  detail: {
    summary: "키워드만으로 부족한 장면 설명을 더 적을 수 있습니다.",
    detail:
      "인물·동물의 자세, 소품, 시선 방향 등 구체적인 연출을 적어 주세요. 예: 고양이는 창가에 앉아 밖을 바라보고 있다. 비워 두어도 됩니다.",
  },
  avoid: {
    summary: "그림에 넣지 말아야 할 것을 적습니다.",
    detail:
      "아래 빠른 제외 버튼을 누르거나 직접 입력할 수 있습니다. 텍스트·워터마크·여분의 손가락 등은 Midjourney에서는 --no로, Stable Diffusion에서는 네거티브 프롬프트로 자동 반영됩니다.",
  },
};

export const STYLE_DESCRIPTIONS: Record<StylePreset, string> = {
  auto: "키워드에서 가장 어울리는 화풍을 자동으로 맞춥니다.",
  photo: "사진처럼 사실적인 질감·조명·피사체 묘사.",
  cinematic: "영화 스틸컷 느낌: 시네마틱 조명·색보정·드라마.",
  watercolor: "수채화: 부드러운 번짐, 종이 질감, 따뜻한 색감.",
  oil: "유화: 두꺼운 붓터치, 깊은 색감, 캔버스 질감.",
  anime: "애니메이션: 선명한 선, 셀 채색·부드러운 그라데이션.",
  illustration: "디지털 일러스트: stylized 형태, 편집·그래픽 느낌.",
  "concept-art": "콘셉트아트: 게임·영화용 분위기 있는 설정 그림.",
  "3d": "3D 렌더: 입체감, 재질, 영화적 조명.",
  "pixel-art": "픽셀아트: 도트 그래픽, 레트로 게임 느낌.",
  sketch: "연필 스케치: 선 위주, 흑백·해칭 음영.",
  "pop-art": "팝아트: 강한 원색, 만화풍 점·윤곽선.",
  "art-deco": "아르데코: 기하학적 장식, 우아한 황금빛 디자인.",
  cyberpunk: "사이버펑크: 네온, 비, 미래 디스토피아 도시.",
  steampunk: "스팀펑크: 황동 기계, 빅토리아풍 레트로 퓨처.",
  fantasy: "판타지: 신화적·마법적 분위기, 웅장한 설정.",
  minimalist: "미니멀: 단순한 형태, 여백, 절제된 색.",
  "product-photo": "제품 사진: 깨끗한 배경, 스튜디오 조명, 광고용.",
  "food-photo": "음식 사진: 먹음직스러운 질감, 따뜻한 조명.",
  "fashion-photo": "패션 사진: 에디토리얼 무드, 모델·스타일링 강조.",
};

export const TARGET_DESCRIPTIONS: Record<TargetTool, string> = {
  generic: "대부분의 AI 그림 도구(DALL·E·Gemini·Flux)에 무난한 자연어 문장.",
  midjourney: "분위기 중심 영문 + --ar·--no 파라미터 자동. Discord/웹 Midjourney용.",
  "stable-diffusion":
    "주제·재질·조명이 분명한 문장 + 별도 네거티브 프롬프트. SD·ComfyUI용.",
};

export const MOOD_DESCRIPTIONS: Record<MoodPreset, string> = {
  auto: "키워드에 맞는 분위기를 자동으로 추론합니다.",
  calm: "고요하고 편안한 분위기.",
  dramatic: "강한 대비·긴장감·드라마틱한 톤.",
  mysterious: "신비롭고 그림자·여운이 있는 분위기.",
  cheerful: "밝고 경쾌한 분위기.",
  nostalgic: "아련하고 향수를 자극하는 분위기.",
  epic: "웅장하고 장대한 스케일의 분위기.",
  dreamy: "몽환적이고 부드러운 환상적 분위기.",
  melancholic: "쓸쓸하고 차분한 우수의 분위기.",
  whimsical: "엉뚱하고 동화 같은 유쾌한 분위기.",
};

export const ASPECT_RATIO_DESCRIPTIONS: Record<AspectRatio, string> = {
  auto: "장면에 맞는 구도를 자동으로 선택합니다.",
  "1:1": "정사각형·SNS·아이콘에 어울리는 균형 구도.",
  "16:9": "가로·영화·풍경에 어울리는 와이드 구도.",
  "9:16": "세로·모바일·인물 전신에 어울리는 구도.",
  "4:3": "전통적인 사진·모니터 비율.",
  "3:2": "DSLR 사진 표준 가로 비율.",
  "2:3": "인물·포스터에 어울리는 세로 비율.",
  "21:9": "초광각 시네마틱 파노라마 구도.",
};

export const LIGHTING_DESCRIPTIONS: Record<LightingPreset, string> = {
  auto: "장면에 맞는 조명을 자동으로 선택합니다.",
  natural: "자연광: 부드럽고 사실적인 일상 빛.",
  "golden-hour": "골든아워: 따뜻한 일출·일몰의 황금빛.",
  "blue-hour": "블루아워: 해 진 직후의 차분한 푸른빛.",
  studio: "스튜디오 조명: 균일하고 깔끔한 인공광.",
  softbox: "소프트박스: 그림자가 부드러운 확산광.",
  rembrandt: "렘브란트: 얼굴에 삼각형 빛, 드라마틱한 인물광.",
  "rim-light": "림라이트: 피사체 윤곽을 밝히는 역광.",
  backlit: "백라이트: 뒤에서 비추는 실루엣 강조광.",
  neon: "네온: 화려한 인공 컬러 조명.",
  "low-key": "로우키: 어둡고 대비 강한 음영 중심.",
  "high-key": "하이키: 밝고 부드러운 화사한 톤.",
};

export const CAMERA_DESCRIPTIONS: Record<CameraPreset, string> = {
  auto: "장면에 맞는 앵글·렌즈를 자동으로 선택합니다.",
  "close-up": "클로즈업: 피사체를 가까이 꽉 채운 구도.",
  "wide-24mm": "광각 24mm: 넓은 시야, 환경을 풍부하게.",
  "standard-50mm": "표준 50mm: 사람 눈과 비슷한 자연스러운 화각.",
  "portrait-85mm": "인물 85mm: 배경이 흐려지는 인물 전용 렌즈.",
  macro: "매크로: 작은 대상을 극단적으로 확대.",
  telephoto: "망원: 멀리서 당겨 배경 압축 효과.",
  drone: "드론샷: 높은 곳에서 내려다본 항공 시점.",
  "birds-eye": "버드아이: 바로 위에서 내려다본 부감.",
  "worms-eye": "웜아이: 아래에서 올려다본 앙각.",
  "dutch-angle": "더치앵글: 기울어진 역동적 구도.",
  "shallow-dof": "얕은 심도: f/1.8, 배경 흐림 강조.",
};

export const COLOR_DESCRIPTIONS: Record<ColorPreset, string> = {
  auto: "장면에 맞는 색감을 자동으로 선택합니다.",
  warm: "따뜻한 톤: 빨강·주황·노랑 중심.",
  cool: "차가운 톤: 파랑·청록·보라 중심.",
  pastel: "파스텔: 연하고 부드러운 색.",
  monochrome: "모노크롬: 흑백 또는 단색 계열.",
  vivid: "비비드: 채도 높은 선명한 색.",
  "earth-tone": "어스톤: 갈색·베이지 등 자연색.",
  muted: "뮤트: 채도를 낮춘 차분한 색.",
};

export const QUALITY_DESCRIPTIONS: Record<QualityPreset, string> = {
  standard: "표준: 품질 키워드를 최소화한 자연스러운 묘사.",
  high: "고해상도: highly detailed, 8K 등 디테일 강조.",
  ultra: "마스터피스: 최상위 품질 키워드 강조(과용 주의).",
};

export const NEGATIVE_PRESETS: { key: NegativePresetKey; label: string; term: string }[] =
  [
    { key: "text", label: "텍스트 없음", term: "text, letters, captions" },
    { key: "watermark", label: "워터마크 없음", term: "watermark, signature, logo" },
    { key: "low-quality", label: "저화질 제외", term: "low quality, jpeg artifacts" },
    { key: "blurry", label: "흐림 제외", term: "blurry, out of focus" },
    {
      key: "extra-fingers",
      label: "손가락 오류 제외",
      term: "extra fingers, deformed hands, bad anatomy",
    },
    { key: "deformed", label: "기형 제외", term: "deformed, disfigured, mutated" },
    {
      key: "oversaturated",
      label: "과채도 제외",
      term: "oversaturated, overexposed",
    },
    { key: "frame", label: "테두리 없음", term: "border, frame, cropped" },
  ];

const NEGATIVE_PRESET_MAP = new Map(
  NEGATIVE_PRESETS.map((preset) => [preset.key, preset.term])
);

export function composeAvoid(
  keys: NegativePresetKey[] | undefined,
  custom: string | undefined
): string {
  const terms: string[] = [];
  for (const key of keys ?? []) {
    const term = NEGATIVE_PRESET_MAP.get(key);
    if (term) terms.push(term);
  }
  const trimmedCustom = custom?.trim();
  if (trimmedCustom) terms.push(trimmedCustom);
  return terms.join(", ");
}
