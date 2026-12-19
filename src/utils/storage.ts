import Taro from '@tarojs/taro'
import { DEFAULT_POSTS } from '../data/courses'
import { CommunityPost, LearningState, RegisteredUser, UserProfile } from '../types'

const KEYS = {
  learning: 'lingoflow-learning',
  user: 'lingoflow-user',
  registered: 'lingoflow-registered',
  course: 'lingoflow-current-course',
  posts: 'lingoflow-posts',
  liked: 'lingoflow-liked'
}

export function todayKey() {
  const date = new Date()
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
}

export function defaultLearning(): LearningState {
  return {
    language: 'english', dailyGoal: 30, goal: 'travel', xp: 1280, streak: 12,
    words: 86, minutes: 486, completedLessons: 18, weekly: [18, 26, 12, 32, 22, 18, 0],
    todayMinutes: 18, dailyModules: ['vocabulary', 'listening'], lastStudyDate: todayKey(),
    achievements: ['first', 'streak7'], languagesUsed: ['english'], challengeJoined: false, courseProgress: {}
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const value = Taro.getStorageSync(key)
    return value ? value as T : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  Taro.setStorageSync(key, value)
}

export function getLearning(): LearningState {
  return { ...defaultLearning(), ...read<Partial<LearningState>>(KEYS.learning, {}) }
}

export function saveLearning(value: LearningState) {
  write(KEYS.learning, value)
}

export function updateLearning(patch: Partial<LearningState>): LearningState {
  const next = { ...getLearning(), ...patch }
  saveLearning(next)
  return next
}

export function getUser(): UserProfile | null {
  return read<UserProfile | null>(KEYS.user, null)
}

export function saveUser(value: UserProfile | null) {
  write(KEYS.user, value)
}

export function getRegisteredUser(): RegisteredUser | null {
  return read<RegisteredUser | null>(KEYS.registered, null)
}

export function saveRegisteredUser(value: RegisteredUser) {
  write(KEYS.registered, value)
}

export function getCurrentCourse(): string {
  return read(KEYS.course, '')
}

export function saveCurrentCourse(value: string) {
  write(KEYS.course, value)
}

export function getPosts(): CommunityPost[] {
  return read(KEYS.posts, DEFAULT_POSTS)
}

export function savePosts(value: CommunityPost[]) {
  write(KEYS.posts, value)
}

export function getLikedPosts(): string[] {
  return read(KEYS.liked, [])
}

export function saveLikedPosts(value: string[]) {
  write(KEYS.liked, value)
}
