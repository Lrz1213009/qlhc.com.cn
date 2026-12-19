import { Button, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import BottomNav from '../../components/BottomNav'
import LanguageTabs from '../../components/LanguageTabs'
import { getRecommendedCourse, LANGUAGES } from '../../data/courses'
import { Language, LearningState, ModuleType, UserProfile } from '../../types'
import { getLearning, getUser, saveCurrentCourse, saveLearning } from '../../utils/storage'
import './index.scss'

const MODULES: Array<{ type: ModuleType, mark: string, title: string, subtitle: string }> = [
  { type: 'vocabulary', mark: '字', title: '单词记忆', subtitle: '8 个新词' },
  { type: 'grammar', mark: '句', title: '语法练习', subtitle: '5 道精练' },
  { type: 'speaking', mark: '读', title: '口语跟读', subtitle: '原声纠音' },
  { type: 'listening', mark: '听', title: '听力训练', subtitle: '场景精听' }
]

const GOAL_LABELS = { travel: '旅行沟通', career: '职场提升', exam: '等级备考' }

export default function Index() {
  const [learning, setLearning] = useState<LearningState>(getLearning)
  const [user, setUser] = useState<UserProfile | null>(getUser)

  useDidShow(() => {
    setLearning(getLearning())
    setUser(getUser())
  })

  const language = LANGUAGES.find(item => item.id === learning.language) || LANGUAGES[0]
  const course = getRecommendedCourse(learning.language, learning.goal, learning.courseProgress)
  const goalProgress = Math.min(100, Math.round(learning.todayMinutes / learning.dailyGoal * 100))

  function changeLanguage(value: Language) {
    const next = { ...learning, language: value }
    saveLearning(next)
    saveCurrentCourse('')
    setLearning(next)
  }

  function startLesson(module?: ModuleType) {
    saveCurrentCourse(course.id)
    Taro.navigateTo({ url: `/pages/learn/index${module ? `?module=${module}` : ''}` })
  }

  return (
    <View className='page home-page'>
      <View className='home-topbar'>
        <View>
          <Text className='brand-name'>LINGO / FLOW</Text>
          <Text className='brand-caption'>让语言，自然发生</Text>
        </View>
        <View className='avatar-button' onClick={() => Taro.redirectTo({ url: '/pages/profile/index' })}>
          <Text>{user?.name?.slice(0, 1) || '语'}</Text>
          <View className='avatar-dot' />
        </View>
      </View>

      <View className='greeting-row rise-in'>
        <View>
          <Text className='greeting-kicker'>YOUR DAILY RHYTHM</Text>
          <Text className='home-greeting'>你好，{user?.name || '语言探索者'}</Text>
        </View>
        <View className='streak-pill'><Text className='streak-flame'>↗</Text><Text>{learning.streak} 天连续</Text></View>
      </View>

      <LanguageTabs value={learning.language} onChange={changeLanguage} />

      <View className='hero-card rise-in'>
        <View className='hero-orbit orbit-one' />
        <View className='hero-orbit orbit-two' />
        <View className='hero-topline'>
          <Text className='hero-path'>{GOAL_LABELS[learning.goal]} · {course.level} {course.levelDetail}</Text>
          <Text className='hero-native'>{language.native}</Text>
        </View>
        <Text className='hero-greeting'>{language.greeting}</Text>
        <Text className='hero-course'>{course.title}</Text>
        <Text className='hero-description'>今天用 {course.minutes} 分钟，向世界多走近一点。</Text>
        <View className='hero-progress-row'>
          <View className='hero-progress-track'><View className='hero-progress-value' style={{ width: `${course.progress}%` }} /></View>
          <Text className='hero-progress-text'>{course.progress}%</Text>
        </View>
        <Button className='hero-button' onClick={() => startLesson()}>
          <Text>继续今日课程</Text>
          <Text className='hero-button-arrow'>↗</Text>
        </Button>
        <Text className='hero-watermark'>{language.symbol}</Text>
      </View>

      <View className='section-head'>
        <View>
          <Text className='section-title'>今日节奏</Text>
          <Text className='daily-caption'>已完成 {learning.dailyModules.length} / 4 个学习模块</Text>
        </View>
        <View className='goal-fraction'><Text>{learning.todayMinutes}</Text><Text className='goal-total'> / {learning.dailyGoal} 分钟</Text></View>
      </View>

      <View className='module-grid'>
        {MODULES.map((module, index) => {
          const done = learning.dailyModules.includes(module.type)
          return (
            <View key={module.type} className={`module-card ${done ? 'is-done' : ''}`} onClick={() => startLesson(module.type)}>
              <View className='module-card-top'>
                <Text className='module-index'>0{index + 1}</Text>
                <Text className={`module-check ${done ? 'is-visible' : ''}`}>✓</Text>
              </View>
              <Text className='module-mark'>{module.mark}</Text>
              <Text className='module-title'>{module.title}</Text>
              <Text className='module-subtitle'>{done ? '今日已完成' : module.subtitle}</Text>
            </View>
          )
        })}
      </View>

      <View className='section-head'>
        <Text className='section-title'>为你推荐</Text>
        <Text className='section-link' onClick={() => Taro.redirectTo({ url: '/pages/courses/index' })}>全部课程 →</Text>
      </View>
      <View className={`recommend-card theme-${course.theme}`} onClick={() => startLesson()}>
        <View className='recommend-level'><Text>{course.level}</Text></View>
        <View className='recommend-content'>
          <Text className='recommend-label'>NEXT CHAPTER · 下一章</Text>
          <Text className='recommend-title'>{course.subtitle}</Text>
          <Text className='recommend-meta'>{course.lessons} 课时 · {course.skills.join(' / ')}</Text>
        </View>
        <Text className='recommend-arrow'>→</Text>
      </View>

      <View className='goal-card paper-card' onClick={() => Taro.redirectTo({ url: '/pages/progress/index' })}>
        <View className='goal-score'>
          <Text className='goal-score-number'>{goalProgress}</Text>
          <Text className='goal-score-unit'>%</Text>
        </View>
        <View className='goal-copy'>
          <Text className='goal-title'>今日目标进行中</Text>
          <Text className='goal-subtitle'>小步前进，也会抵达远方</Text>
          <View className='goal-track'><View className='goal-value' style={{ width: `${goalProgress}%` }} /></View>
        </View>
        <Text className='goal-link'>›</Text>
      </View>

      <BottomNav active='home' />
    </View>
  )
}
