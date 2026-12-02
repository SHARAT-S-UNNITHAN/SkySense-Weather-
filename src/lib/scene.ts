import type { WeatherKind } from '@/types/weather'

export interface ScenePalette {
  page: [string, string, string]
  glowPrimary: string
  glowSecondary: string
  hero: [string, string, string]
  heroGlow: string
  accent: string
}

const DARK_PALETTES: Record<string, ScenePalette> = {
  'clear-day': {
    page: ['#050b17', '#08243d', '#0b3b5a'],
    glowPrimary: 'rgba(56, 189, 248, 0.25)',
    glowSecondary: 'rgba(251, 191, 36, 0.16)',
    hero: ['#2587c4', '#59b7e2', '#9bdcf2'],
    heroGlow: 'rgba(255, 228, 148, 0.52)',
    accent: '#6dd6ff',
  },
  'clear-night': {
    page: ['#04060e', '#081026', '#0e1a38'],
    glowPrimary: 'rgba(99, 102, 241, 0.22)',
    glowSecondary: 'rgba(56, 189, 248, 0.12)',
    hero: ['#0a1530', '#1b2e5b', '#355183'],
    heroGlow: 'rgba(196, 210, 255, 0.32)',
    accent: '#a5b4fc',
  },
  'cloudy-day': {
    page: ['#080e18', '#152433', '#26394c'],
    glowPrimary: 'rgba(125, 211, 252, 0.16)',
    glowSecondary: 'rgba(148, 163, 184, 0.16)',
    hero: ['#34495d', '#60758a', '#95a7b9'],
    heroGlow: 'rgba(255, 255, 255, 0.25)',
    accent: '#a9c5dc',
  },
  'cloudy-night': {
    page: ['#050810', '#0f1828', '#1c293d'],
    glowPrimary: 'rgba(99, 102, 241, 0.14)',
    glowSecondary: 'rgba(148, 163, 184, 0.1)',
    hero: ['#111c2e', '#2a3a52', '#485d78'],
    heroGlow: 'rgba(191, 219, 254, 0.2)',
    accent: '#9db4cf',
  },
  'rain-day': {
    page: ['#07121a', '#0f2937', '#193e50'],
    glowPrimary: 'rgba(34, 211, 238, 0.15)',
    glowSecondary: 'rgba(59, 130, 246, 0.12)',
    hero: ['#17394c', '#2f5b70', '#5a8497'],
    heroGlow: 'rgba(125, 211, 252, 0.28)',
    accent: '#67d3e8',
  },
  'rain-night': {
    page: ['#040a11', '#0a1a28', '#12293b'],
    glowPrimary: 'rgba(34, 211, 238, 0.12)',
    glowSecondary: 'rgba(59, 130, 246, 0.1)',
    hero: ['#0a1b28', '#18354a', '#2f536a'],
    heroGlow: 'rgba(125, 211, 252, 0.22)',
    accent: '#60c9df',
  },
  'snow-day': {
    page: ['#0a1420', '#1a3045', '#35516a'],
    glowPrimary: 'rgba(224, 242, 254, 0.2)',
    glowSecondary: 'rgba(186, 230, 253, 0.14)',
    hero: ['#426682', '#7a9bb3', '#c3dbe8'],
    heroGlow: 'rgba(255, 255, 255, 0.4)',
    accent: '#c9e8f7',
  },
  'snow-night': {
    page: ['#070d17', '#121f33', '#223751'],
    glowPrimary: 'rgba(224, 242, 254, 0.12)',
    glowSecondary: 'rgba(129, 140, 248, 0.12)',
    hero: ['#16243a', '#2e4764', '#587594'],
    heroGlow: 'rgba(255, 255, 255, 0.27)',
    accent: '#b8d9ee',
  },
  'storm-day': {
    page: ['#070810', '#151226', '#2a1d3d'],
    glowPrimary: 'rgba(168, 85, 247, 0.2)',
    glowSecondary: 'rgba(56, 189, 248, 0.1)',
    hero: ['#17172b', '#302b52', '#53467a'],
    heroGlow: 'rgba(196, 181, 253, 0.26)',
    accent: '#c4b5fd',
  },
  'storm-night': {
    page: ['#05060b', '#0e0d1e', '#1d1733'],
    glowPrimary: 'rgba(168, 85, 247, 0.16)',
    glowSecondary: 'rgba(56, 189, 248, 0.08)',
    hero: ['#0c0c18', '#211d3c', '#423564'],
    heroGlow: 'rgba(196, 181, 253, 0.2)',
    accent: '#c4b5fd',
  },
  'fog-day': {
    page: ['#111923', '#26323e', '#46535f'],
    glowPrimary: 'rgba(203, 213, 225, 0.18)',
    glowSecondary: 'rgba(148, 163, 184, 0.12)',
    hero: ['#52626f', '#7f909c', '#b5c2ca'],
    heroGlow: 'rgba(255, 255, 255, 0.28)',
    accent: '#d5dee5',
  },
  'fog-night': {
    page: ['#080d13', '#151e29', '#26323e'],
    glowPrimary: 'rgba(203, 213, 225, 0.1)',
    glowSecondary: 'rgba(148, 163, 184, 0.08)',
    hero: ['#18212a', '#303e4b', '#53646f'],
    heroGlow: 'rgba(255, 255, 255, 0.16)',
    accent: '#c2ced8',
  },
  'drizzle-day': {
    page: ['#07121a', '#132b39', '#204655'],
    glowPrimary: 'rgba(34, 211, 238, 0.13)',
    glowSecondary: 'rgba(59, 130, 246, 0.1)',
    hero: ['#1d4253', '#39687c', '#7399a9'],
    heroGlow: 'rgba(125, 211, 252, 0.25)',
    accent: '#78d7e7',
  },
  'drizzle-night': {
    page: ['#040a11', '#0b1b27', '#152c3a'],
    glowPrimary: 'rgba(34, 211, 238, 0.1)',
    glowSecondary: 'rgba(59, 130, 246, 0.08)',
    hero: ['#0c202d', '#1d3c4e', '#3e6478'],
    heroGlow: 'rgba(125, 211, 252, 0.18)',
    accent: '#62c6d9',
  },
}

const LIGHT_PALETTES: Record<string, ScenePalette> = {
  'clear-day': {
    page: ['#d7ecff', '#e9f5ff', '#f9fcff'],
    glowPrimary: 'rgba(255, 214, 102, 0.3)',
    glowSecondary: 'rgba(56, 189, 248, 0.17)',
    hero: ['#2a8dca', '#63bce6', '#a7e2f5'],
    heroGlow: 'rgba(255, 232, 163, 0.55)',
    accent: '#087cb8',
  },
  'clear-night': {
    page: ['#dfe7f7', '#eef3fd', '#fbfcff'],
    glowPrimary: 'rgba(129, 140, 248, 0.19)',
    glowSecondary: 'rgba(56, 189, 248, 0.1)',
    hero: ['#1a2b57', '#334d87', '#6a82b8'],
    heroGlow: 'rgba(196, 210, 255, 0.32)',
    accent: '#4f5fc4',
  },
  'cloudy-day': {
    page: ['#e5ecf4', '#f0f5f9', '#fbfdff'],
    glowPrimary: 'rgba(125, 211, 252, 0.16)',
    glowSecondary: 'rgba(148, 163, 184, 0.16)',
    hero: ['#5c7a96', '#8fa8bd', '#c2d3e1'],
    heroGlow: 'rgba(255, 255, 255, 0.38)',
    accent: '#456b8d',
  },
  'cloudy-night': {
    page: ['#e3e8f1', '#eef2f8', '#fafbfe'],
    glowPrimary: 'rgba(129, 140, 248, 0.12)',
    glowSecondary: 'rgba(148, 163, 184, 0.12)',
    hero: ['#34445b', '#5c708a', '#93a5b8'],
    heroGlow: 'rgba(255, 255, 255, 0.3)',
    accent: '#4c6383',
  },
  'rain-day': {
    page: ['#dfeaf0', '#eaf2f6', '#f8fcfe'],
    glowPrimary: 'rgba(34, 211, 238, 0.13)',
    glowSecondary: 'rgba(59, 130, 246, 0.11)',
    hero: ['#2f5f73', '#5b879b', '#9dc0cf'],
    heroGlow: 'rgba(255, 255, 255, 0.28)',
    accent: '#197d98',
  },
  'rain-night': {
    page: ['#dfe5ee', '#ebf0f6', '#f9fbfd'],
    glowPrimary: 'rgba(34, 211, 238, 0.1)',
    glowSecondary: 'rgba(59, 130, 246, 0.1)',
    hero: ['#233b4c', '#405e73', '#7595a8'],
    heroGlow: 'rgba(255, 255, 255, 0.22)',
    accent: '#2f7e98',
  },
  'snow-day': {
    page: ['#e7eff6', '#f2f7fb', '#ffffff'],
    glowPrimary: 'rgba(224, 242, 254, 0.3)',
    glowSecondary: 'rgba(186, 230, 253, 0.22)',
    hero: ['#7192aa', '#a5bece', '#dceaf1'],
    heroGlow: 'rgba(255, 255, 255, 0.5)',
    accent: '#5b84a1',
  },
  'snow-night': {
    page: ['#e5eaf2', '#eff3f8', '#fbfcfe'],
    glowPrimary: 'rgba(224, 242, 254, 0.22)',
    glowSecondary: 'rgba(129, 140, 248, 0.12)',
    hero: ['#435b72', '#71899e', '#b0c5d3'],
    heroGlow: 'rgba(255, 255, 255, 0.34)',
    accent: '#587896',
  },
  'storm-day': {
    page: ['#e5e4f1', '#efeff8', '#fbfbff'],
    glowPrimary: 'rgba(168, 85, 247, 0.14)',
    glowSecondary: 'rgba(56, 189, 248, 0.08)',
    hero: ['#3a355c', '#5d5585', '#9189b5'],
    heroGlow: 'rgba(255, 255, 255, 0.26)',
    accent: '#6d5db4',
  },
  'storm-night': {
    page: ['#e4e4f0', '#eeedf7', '#fafaff'],
    glowPrimary: 'rgba(168, 85, 247, 0.12)',
    glowSecondary: 'rgba(56, 189, 248, 0.07)',
    hero: ['#272442', '#464064', '#766e9f'],
    heroGlow: 'rgba(255, 255, 255, 0.22)',
    accent: '#685cae',
  },
  'fog-day': {
    page: ['#e8ecef', '#f1f4f6', '#fcfdfe'],
    glowPrimary: 'rgba(203, 213, 225, 0.26)',
    glowSecondary: 'rgba(148, 163, 184, 0.14)',
    hero: ['#76848e', '#a1aeb7', '#cbd5db'],
    heroGlow: 'rgba(255, 255, 255, 0.34)',
    accent: '#5c707f',
  },
  'fog-night': {
    page: ['#e6e9ee', '#f0f2f6', '#fbfcfd'],
    glowPrimary: 'rgba(203, 213, 225, 0.18)',
    glowSecondary: 'rgba(148, 163, 184, 0.1)',
    hero: ['#4c5b66', '#748690', '#a9b7c0'],
    heroGlow: 'rgba(255, 255, 255, 0.25)',
    accent: '#5b707d',
  },
  'drizzle-day': {
    page: ['#e0eaf0', '#ecf3f6', '#f9fcfd'],
    glowPrimary: 'rgba(34, 211, 238, 0.12)',
    glowSecondary: 'rgba(59, 130, 246, 0.1)',
    hero: ['#3f6c7c', '#7198a7', '#adc8d2'],
    heroGlow: 'rgba(255, 255, 255, 0.28)',
    accent: '#2b849b',
  },
  'drizzle-night': {
    page: ['#e0e6ed', '#ecf1f5', '#f9fbfd'],
    glowPrimary: 'rgba(34, 211, 238, 0.09)',
    glowSecondary: 'rgba(59, 130, 246, 0.08)',
    hero: ['#2e4550', '#506c7a', '#849eab'],
    heroGlow: 'rgba(255, 255, 255, 0.24)',
    accent: '#367b8e',
  },
}

export function getScenePalette(kind: WeatherKind, isDay: boolean, theme: 'light' | 'dark'): ScenePalette {
  const key = `${kind}-${isDay ? 'day' : 'night'}`
  const palettes = theme === 'dark' ? DARK_PALETTES : LIGHT_PALETTES
  return palettes[key] ?? palettes[`cloudy-${isDay ? 'day' : 'night'}`]
}
