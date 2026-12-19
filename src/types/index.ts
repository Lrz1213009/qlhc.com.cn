export type Language = 'english' | 'japanese' | 'korean'
export type LearningGoal = 'travel' | 'career' | 'exam'
export type ModuleType = 'vocabulary' | 'grammar' | 'speaking' | 'listening'

export interface LanguageOption {
  id: Language
  name: string
  native: string
  symbol: string
  greeting: string
  scene: string
}

export interface Course {
  id: string
  language: Language
  level: string
  levelDetail: string
  title: string
  subtitle: string
  description: string
  lessons: number
  minutes: number
  progress: number
  theme: 'forest' | 'coral' | 'ochre' | 'slate'
  skills: string[]
}

export interface LearningState {
  language: Language
  dailyGoal: number
  goal: LearningGoal
  xp: number
  streak: number
  words: number
  minutes: number
  completedLessons: number
  weekly: number[]
  todayMinutes: number
  dailyModules: ModuleType[]
  lastStudyDate: string
  achievements: string[]
  languagesUsed: Language[]
  challengeJoined: boolean
  courseProgress: Record<string, number>
}

export interface UserProfile {
  name: string
  account: string
}

export interface RegisteredUser extends UserProfile {
  password: string
}

export interface CommunityPost {
  id: string
  author: string
  avatar: string
  language: Language
  time: string
  content: string
  likes: number
  comments: number
  tag: string
}

export interface LessonContent {
  word: string
  phonetic: string
  meaning: string
  example: string
  exampleTranslation: string
  grammarQuestion: string
  grammarOptions: string[]
  grammarAnswer: number
  grammarExplanation: string
  speakingPhrase: string
  speakingTranslation: string
  listeningWord: string
  listeningOptions: string[]
  listeningAnswer: number
}
