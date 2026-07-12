export const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

export const FRAG = `
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform vec3  uColorA;
uniform vec3  uColorB;
uniform vec3  uColorC;
uniform vec3  uStarColor;
uniform float uFlow;
uniform float uTurb;
uniform float uStars;
uniform float uVeil;
uniform float uSeed;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += amp * noise(p);
    p = rot * p * 2.03;
    amp *= 0.5;
  }
  return v;
}

// 星点层：网格哈希 + 闪烁
float stars(vec2 frag) {
  vec2 sp = frag / uRes.y * 70.0;
  vec2 cell = floor(sp);
  vec2 f = fract(sp);
  float h = hash(cell);
  if (h > uStars) return 0.0;
  vec2 pos = vec2(hash(cell + 7.1), hash(cell + 3.7)) * 0.6 + 0.2;
  float d = length(f - pos);
  float size = 0.045 + hash(cell + 1.3) * 0.05;
  float star = smoothstep(size, 0.0, d);
  float tw = 0.55 + 0.45 * sin(uTime * (0.4 + h * 2.2) + h * 40.0);
  return star * tw;
}

// 尘埃微粒层：缓缓上升、轻微摇曳、呼吸明灭的光点
float dust(vec2 uv, float scale, float speed, float seed) {
  vec2 p = uv * scale + vec2(seed, -uTime * speed);
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float h = hash(cell);
  if (h > 0.14) return 0.0;
  vec2 pos = 0.2 + 0.6 * vec2(hash(cell + 2.7), hash(cell + 9.1));
  pos.x += 0.09 * sin(uTime * 0.3 + h * 6.28);
  float d = length(f - pos);
  float m = smoothstep(0.055 + h * 0.04, 0.0, d);
  float tw = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.2 + h * 0.5) + h * 40.0));
  return m * tw;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  float t = uTime * 0.05 * uFlow;

  // 域扭曲 fBm：q 扭 r，r 扭最终场，产生星云涡旋
  // 整体附加缓慢漂移；uSeed 随翻章渐变，使同主题章节切换时云形也明显流变
  vec2 p = uv * 1.5 + vec2(t * 0.3 + uSeed * 0.8, -t * 0.1 - uSeed * 0.5);
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + t * 0.7),
    fbm(p + vec2(5.2, 1.3) - t * 0.55)
  );
  vec2 r = vec2(
    fbm(p + uTurb * q + vec2(1.7, 9.2) + t * 0.35),
    fbm(p + uTurb * q + vec2(8.3, 2.8) - t * 0.28)
  );
  float f = fbm(p + uTurb * r);

  // 星云亮度缓慢呼吸
  float veil = uVeil * (1.0 + 0.07 * sin(uTime * 0.18));

  // 分层上色
  vec3 col = uColorA;
  float neb = smoothstep(0.18, 0.88, f);
  col = mix(col, uColorB, neb * veil);
  float hi = smoothstep(0.42, 0.95, length(q) * 0.75 + f * 0.45);
  col = mix(col, uColorC, hi * hi * 0.42 * veil);
  col += uColorC * pow(clamp(f - 0.55, 0.0, 1.0), 2.2) * 0.9 * veil;

  // 星点
  col += uStarColor * stars(gl_FragCoord.xy) * 0.85;

  // 尘埃微粒：两层不同尺度与速度，形成远近视差
  float motes = dust(uv, 8.0, 0.30, 3.1) * 0.30 + dust(uv, 14.0, 0.55, 7.7) * 0.18;
  col += (uStarColor * 0.7 + uColorC * 0.3) * motes;

  // 暗角，突出中央阅读区
  float vig = smoothstep(1.35, 0.3, length(uv));
  col *= mix(0.5, 1.0, vig);

  // 轻微 dither 消除色带
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`
