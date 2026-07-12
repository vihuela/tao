import { PART1 } from './chapters-1.js'
import { PART2 } from './chapters-2.js'
import { PART3 } from './chapters-3.js'

export const CHAPTERS = [...PART1, ...PART2, ...PART3]

export const TOTAL = CHAPTERS.length

export function getChapter(n) {
  return CHAPTERS[n - 1] || null
}
