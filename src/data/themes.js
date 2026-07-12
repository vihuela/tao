// 章节主题定义：每个主题决定星云配色与运动形态
// colorA 深底色 / colorB 星云主色 / colorC 高光辅色 / star 星点色
// flow 流速 / turb 湍流（域扭曲强度）/ stars 星点密度 / veil 星云亮度

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export const THEMES = {
  // 玄 · 道体 — 深紫蓝，缓慢深邃旋涌
  xuan: {
    colorA: rgb('#0a0618'), colorB: rgb('#38286b'), colorC: rgb('#8a68d4'),
    star: rgb('#e8dcbf'), flow: 0.7, turb: 1.7, stars: 0.06, veil: 0.9,
    accent: '#8a68d4',
  },
  // 水 · 柔顺 — 深青蓝，横向流动如波
  water: {
    colorA: rgb('#03111c'), colorB: rgb('#0f5468'), colorC: rgb('#3aa8b8'),
    star: rgb('#cfe8ec'), flow: 1.5, turb: 1.2, stars: 0.04, veil: 0.85,
    accent: '#3aa8b8',
  },
  // 谷 · 虚静 — 灰绿雾青，雾状弥散
  valley: {
    colorA: rgb('#080e0c'), colorB: rgb('#28443c'), colorC: rgb('#6b9683'),
    star: rgb('#dfe8dd'), flow: 0.45, turb: 2.4, stars: 0.03, veil: 0.72,
    accent: '#6b9683',
  },
  // 柔 · 婴儿柔弱 — 暖白微光，轻盈呼吸
  soft: {
    colorA: rgb('#110d0b'), colorB: rgb('#54432f'), colorC: rgb('#d4b483'),
    star: rgb('#f3e9d2'), flow: 0.5, turb: 1.0, stars: 0.05, veil: 0.7,
    accent: '#d4b483',
  },
  // 兵 · 战争戒惧 — 暗红余烬，低频躁动
  war: {
    colorA: rgb('#120507'), colorB: rgb('#571416'), colorC: rgb('#a83c22'),
    star: rgb('#e8c9a8'), flow: 0.95, turb: 2.6, stars: 0.03, veil: 0.82,
    accent: '#a83c22',
  },
  // 治 · 治国安民 — 暗金琥珀，沉稳缓流
  rule: {
    colorA: rgb('#0d0905'), colorB: rgb('#4a3714'), colorC: rgb('#b8862e'),
    star: rgb('#f0e0b8'), flow: 0.5, turb: 1.15, stars: 0.05, veil: 0.78,
    accent: '#b8862e',
  },
  // 天 · 天地宇宙 — 深蓝星空，星点更密
  cosmos: {
    colorA: rgb('#04070f'), colorB: rgb('#142c58'), colorC: rgb('#4468a8'),
    star: rgb('#e9f0ff'), flow: 0.6, turb: 1.45, stars: 0.13, veil: 0.85,
    accent: '#4468a8',
  },
  // 朴 · 返朴归真 — 褐土墨色，质朴低饱和
  pu: {
    colorA: rgb('#0b0a08'), colorB: rgb('#38322a'), colorC: rgb('#7d7060'),
    star: rgb('#ded8c8'), flow: 0.35, turb: 0.95, stars: 0.03, veil: 0.62,
    accent: '#8d8070',
  },
}

export const THEME_NAMES = {
  xuan: '玄', water: '水', valley: '谷', soft: '柔',
  war: '兵', rule: '治', cosmos: '天', pu: '朴',
}
