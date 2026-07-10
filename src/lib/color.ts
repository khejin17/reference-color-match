// ============================================================
// Reference Color Match — 색감 보정 알고리즘 (LAB Color Transfer)
// ------------------------------------------------------------
// 오직 색감만 변경: 명도 톤 커브(노출·대비·하이라이트·그림자·화이트·블랙)
// + a*/b* 평균·표준편차 매칭(화이트밸런스·색온도·색조·채도·생동감).
// 해상도/비율/디테일은 절대 건드리지 않는다.
// ============================================================

// ---- sRGB <-> CIELAB (D65) ----
function srgbToLinear(v: number): number {
  v /= 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function linearToSrgb(v: number): number {
  v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return v * 255;
}
const Xn = 0.95047, Yn = 1.0, Zn = 1.08883;
function fLab(t: number): number {
  return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
}
function fInv(t: number): number {
  const t3 = t * t * t;
  return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
}

export function rgb2lab(R: number, G: number, B: number): [number, number, number] {
  const r = srgbToLinear(R), g = srgbToLinear(G), b = srgbToLinear(B);
  const X = r * 0.4124 + g * 0.3576 + b * 0.1805;
  const Y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const Z = r * 0.0193 + g * 0.1192 + b * 0.9505;
  const fx = fLab(X / Xn), fy = fLab(Y / Yn), fz = fLab(Z / Zn);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
export function lab2rgb(L: number, a: number, b: number): [number, number, number] {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = Xn * fInv(fx), Y = Yn * fInv(fy), Z = Zn * fInv(fz);
  const r = X * 3.2406 + Y * -1.5372 + Z * -0.4986;
  const g = X * -0.9689 + Y * 1.8758 + Z * 0.0415;
  const bl = X * 0.0557 + Y * -0.204 + Z * 1.057;
  return [
    Math.max(0, Math.min(255, linearToSrgb(r))),
    Math.max(0, Math.min(255, linearToSrgb(g))),
    Math.max(0, Math.min(255, linearToSrgb(bl))),
  ];
}

// ============================================================
// 분석 (Histogram + LAB 통계)
// ============================================================
const L_BINS = 256;

export interface ColorStats {
  n: number;
  Lhist: Float64Array;
  meanL: number;
  stdL: number;
  meanA: number;
  stdA: number;
  meanB: number;
  stdB: number;
  // 표시용 요약값
  contrast: number;      // 대비 (L 표준편차)
  temperature: number;   // 색온도 (b*: +따뜻/노랑, -차가움/파랑)
  tint: number;          // 색조 (a*: +마젠타, -그린)
  saturation: number;    // 채도 (a*,b* 평균 확산)
}

export function analyze(data: Uint8ClampedArray): ColorStats {
  const n = data.length / 4;
  const Lhist = new Float64Array(L_BINS);
  let Ls = 0, L2 = 0, As = 0, A2 = 0, Bs = 0, B2 = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lab = rgb2lab(data[i], data[i + 1], data[i + 2]);
    const L = lab[0], a = lab[1], b = lab[2];
    Ls += L; L2 += L * L;
    As += a; A2 += a * a;
    Bs += b; B2 += b * b;
    let bin = Math.round((L / 100) * (L_BINS - 1));
    if (bin < 0) bin = 0; else if (bin >= L_BINS) bin = L_BINS - 1;
    Lhist[bin]++;
  }
  const meanL = Ls / n, meanA = As / n, meanB = Bs / n;
  const stdL = Math.sqrt(Math.max(0, L2 / n - meanL * meanL));
  const stdA = Math.sqrt(Math.max(0, A2 / n - meanA * meanA));
  const stdB = Math.sqrt(Math.max(0, B2 / n - meanB * meanB));
  return {
    n, Lhist, meanL, stdL, meanA, stdA, meanB, stdB,
    contrast: stdL,
    temperature: meanB,
    tint: meanA,
    saturation: (stdA + stdB) / 2,
  };
}

// 누적 히스토그램에서 p 분위의 L* 값
function percentile(Lhist: Float64Array, n: number, p: number): number {
  const target = p * n;
  let cum = 0;
  for (let i = 0; i < L_BINS; i++) {
    cum += Lhist[i];
    if (cum >= target) return (i / (L_BINS - 1)) * 100;
  }
  return 100;
}

// ============================================================
// 명도 톤 커브: 여러 분위점을 레퍼런스에 맞춰 매핑
// → 노출(중간)·대비(폭)·그림자(하위)·하이라이트(상위)·화이트/블랙(양끝)
// ============================================================
const CURVE_PS = [0.01, 0.05, 0.15, 0.3, 0.5, 0.7, 0.85, 0.95, 0.99];

interface LumCurve {
  s: number[];
  r: number[];
}
function buildLumCurve(src: ColorStats, ref: ColorStats): LumCurve {
  return {
    s: CURVE_PS.map((p) => percentile(src.Lhist, src.n, p)),
    r: CURVE_PS.map((p) => percentile(ref.Lhist, ref.n, p)),
  };
}
function mapLum(L: number, curve: LumCurve): number {
  const { s, r } = curve;
  if (L <= s[0]) return L + (r[0] - s[0]);
  for (let i = 1; i < s.length; i++) {
    if (L <= s[i]) {
      const denom = s[i] - s[i - 1] || 1e-6;
      const t = (L - s[i - 1]) / denom;
      return r[i - 1] + t * (r[i] - r[i - 1]);
    }
  }
  const k = s.length - 1;
  return L + (r[k] - s[k]);
}

// ============================================================
// 적용: 레퍼런스 색 프로파일을 대상 픽셀에 매칭
//   strength 0~1 (1 = 레퍼런스에 완전히 맞춤)
// ============================================================
export function applyMatch(
  data: Uint8ClampedArray,
  src: ColorStats,
  ref: ColorStats,
  strength: number
): void {
  const curve = buildLumCurve(src, ref);
  // a*/b* 표준편차 비율 = 채도/색확산 매칭 (과도한 증폭 방지)
  const sa = clamp(src.stdA > 1e-3 ? ref.stdA / src.stdA : 1, 0.3, 3);
  const sb = clamp(src.stdB > 1e-3 ? ref.stdB / src.stdB : 1, 0.3, 3);

  for (let i = 0; i < data.length; i += 4) {
    const lab = rgb2lab(data[i], data[i + 1], data[i + 2]);
    const L = lab[0], a = lab[1], b = lab[2];

    const nL = mapLum(L, curve);
    const nA = (a - src.meanA) * sa + ref.meanA; // 색조/화이트밸런스 + 채도
    const nB = (b - src.meanB) * sb + ref.meanB; // 색온도 + 채도

    const oL = L + (nL - L) * strength;
    const oA = a + (nA - a) * strength;
    const oB = b + (nB - b) * strength;

    const rgb = lab2rgb(oL, oA, oB);
    data[i] = rgb[0];
    data[i + 1] = rgb[1];
    data[i + 2] = rgb[2];
    // 알파(data[i+3])는 유지
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

// ============================================================
// 영역별(Shadows / Midtones / Highlights) 분석 + 적용
// + 피부톤 보호 (Skin Protection / Face Priority / Adaptive Skin Tone)
// ============================================================

// L*(0~100) 기준 영역 소속도 [shadows, midtones, highlights] (합 = 1)
export function zoneWeights(L: number): [number, number, number] {
  const wS = 1 - smoothstep(22, 52, L); // 어두울수록 1
  const wH = smoothstep(48, 78, L); // 밝을수록 1
  let wM = 1 - wS - wH;
  if (wM < 0) wM = 0;
  const s = wS + wM + wH || 1;
  return [wS / s, wM / s, wH / s];
}

// 소프트 피부 스코어 0~1 (YCbCr 스킨 클러스터 + 완만한 밝기 게이트)
// Cb/Cr 클러스터는 밝기에 비교적 독립적 → 밝은/어두운 피부 모두 대응
export function skinScore(R: number, G: number, B: number): number {
  const Y = 0.299 * R + 0.587 * G + 0.114 * B;
  const Cb = 128 - 0.168736 * R - 0.331264 * G + 0.5 * B;
  const Cr = 128 + 0.5 * R - 0.418688 * G - 0.081312 * B;
  const cbW = smoothstep(70, 90, Cb) * (1 - smoothstep(124, 140, Cb));
  const crW = smoothstep(128, 138, Cr) * (1 - smoothstep(170, 186, Cr));
  // 거의 검정/거의 흰색만 제외 (어두운 피부는 유지)
  const lumW = smoothstep(16, 40, Y) * (1 - smoothstep(245, 255, Y));
  return clamp(cbW * crW * lumW, 0, 1);
}

export interface ZoneStat {
  meanL: number;
  stdL: number;
  meanA: number;
  stdA: number;
  meanB: number;
  stdB: number;
  wsum: number;
}
export interface ZoneStats {
  n: number;
  Lhist: Float64Array;
  zones: [ZoneStat, ZoneStat, ZoneStat];
}

export function analyzeZones(data: Uint8ClampedArray): ZoneStats {
  const n = data.length / 4;
  const Lhist = new Float64Array(L_BINS);
  const zW = [0, 0, 0];
  const zL = [0, 0, 0], zL2 = [0, 0, 0];
  const zA = [0, 0, 0], zA2 = [0, 0, 0];
  const zB = [0, 0, 0], zB2 = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    const [L, a, b] = rgb2lab(data[i], data[i + 1], data[i + 2]);
    let bin = Math.round((L / 100) * (L_BINS - 1));
    if (bin < 0) bin = 0; else if (bin >= L_BINS) bin = L_BINS - 1;
    Lhist[bin]++;
    const w = zoneWeights(L);
    for (let z = 0; z < 3; z++) {
      const ww = w[z];
      if (ww <= 0) continue;
      zW[z] += ww;
      zL[z] += ww * L; zL2[z] += ww * L * L;
      zA[z] += ww * a; zA2[z] += ww * a * a;
      zB[z] += ww * b; zB2[z] += ww * b * b;
    }
  }
  const zones = [0, 1, 2].map((z) => {
    const wsum = zW[z] || 1e-6;
    const meanL = zL[z] / wsum, meanA = zA[z] / wsum, meanB = zB[z] / wsum;
    return {
      meanL,
      stdL: Math.sqrt(Math.max(0, zL2[z] / wsum - meanL * meanL)),
      meanA,
      meanB,
      stdA: Math.sqrt(Math.max(0, zA2[z] / wsum - meanA * meanA)),
      stdB: Math.sqrt(Math.max(0, zB2[z] / wsum - meanB * meanB)),
      wsum,
    } as ZoneStat;
  }) as [ZoneStat, ZoneStat, ZoneStat];
  return { n, Lhist, zones };
}

function buildLumCurveH(
  sL: Float64Array,
  sN: number,
  rL: Float64Array,
  rN: number
): LumCurve {
  return {
    s: CURVE_PS.map((p) => percentile(sL, sN, p)),
    r: CURVE_PS.map((p) => percentile(rL, rN, p)),
  };
}

export interface AdvancedOptions {
  strength: number; // 0~1 전체 강도
  shadows: number; // 0~1
  midtones: number; // 0~1
  highlights: number; // 0~1
  skinProtect: boolean;
  facePriority: boolean;
  adaptiveSkin: boolean;
}

export function applyMatchZones(
  data: Uint8ClampedArray,
  src: ZoneStats,
  ref: ZoneStats,
  opt: AdvancedOptions
): void {
  const curve = buildLumCurveH(src.Lhist, src.n, ref.Lhist, ref.n);
  const zoneStrength = [opt.shadows, opt.midtones, opt.highlights];

  // 영역별 채도(색 확산) 스케일
  const scA = [0, 0, 0], scB = [0, 0, 0];
  for (let z = 0; z < 3; z++) {
    scA[z] = clamp(
      src.zones[z].stdA > 1e-3 ? ref.zones[z].stdA / src.zones[z].stdA : 1,
      0.3,
      3
    );
    scB[z] = clamp(
      src.zones[z].stdB > 1e-3 ? ref.zones[z].stdB / src.zones[z].stdB : 1,
      0.3,
      3
    );
  }

  const skinReductBase =
    (opt.skinProtect ? 0.55 : 0) + (opt.facePriority ? 0.25 : 0);
  const useSkin = opt.skinProtect || opt.facePriority || opt.adaptiveSkin;

  for (let i = 0; i < data.length; i += 4) {
    const R = data[i], G = data[i + 1], B = data[i + 2];
    const [L, a, b] = rgb2lab(R, G, B);
    const w = zoneWeights(L);
    const sk = useSkin ? skinScore(R, G, B) : 0;

    // 영역별 보정 결합: membership × zone 슬라이더
    let seff = 0, corrA = 0, corrB = 0;
    for (let z = 0; z < 3; z++) {
      const ww = w[z] * zoneStrength[z];
      if (ww <= 0) continue;
      // Adaptive Skin: 피부는 채도 스케일을 1로 당겨 각자의 채도 유지
      const aSA = opt.adaptiveSkin ? lerp(scA[z], 1, sk * 0.85) : scA[z];
      const aSB = opt.adaptiveSkin ? lerp(scB[z], 1, sk * 0.85) : scB[z];
      const cA = (a - src.zones[z].meanA) * aSA + ref.zones[z].meanA;
      const cB = (b - src.zones[z].meanB) * aSB + ref.zones[z].meanB;
      seff += ww;
      corrA += ww * cA;
      corrB += ww * cB;
    }
    if (seff > 1e-6) {
      corrA /= seff;
      corrB /= seff;
    } else {
      corrA = a;
      corrB = b;
    }

    // 피부 보호: 피부 픽셀은 전체 보정량 감소
    const skinReduct = Math.min(0.9, skinReductBase * sk);
    const sChroma = seff * (1 - skinReduct);
    // Adaptive Skin: 피부 명도는 각자 유지 → L 변화량 추가 감소
    const sLum = sChroma * (opt.adaptiveSkin ? 1 - sk * 0.85 : 1);

    const mL = mapLum(L, curve);
    const tL = L + (mL - L) * sLum;
    const tA = a + (corrA - a) * sChroma;
    const tB = b + (corrB - b) * sChroma;

    const oL = L + (tL - L) * opt.strength;
    const oA = a + (tA - a) * opt.strength;
    const oB = b + (tB - b) * opt.strength;

    const rgb = lab2rgb(oL, oA, oB);
    data[i] = rgb[0];
    data[i + 1] = rgb[1];
    data[i + 2] = rgb[2];
  }
}
