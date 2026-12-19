import { Text, View } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import BottomNav from '../../components/BottomNav'
import LanguageTabs from '../../components/LanguageTabs'
import { ACHIEVEMENTS, getCourses, LANGUAGES } from '../../data/courses'
import { Language, LearningState } from '../../types'
import { getLearning, saveLearning } from '../../utils/storage'
import './index.scss'

const WEEK_DAYS = ['一', '二', '三', '四', '五', '六', '日']

export default function Progress() {
  const [learning, setLearning] = useState<LearningState>(getLearning)
  useDidShow(() => setLearning(getLearning()))

  const todayIndex = (new Date().getDay() + 6) % 7
  const weeklyTotal = learning.weekly.reduce((sum, value) => sum + value, 0)
  const language = LANGUAGES.find(item => item.id === learning.language) || LANGUAGES[0]
  const courses = getCourses(learning.language, learning.courseProgress)

  function changeLanguage(value: Language) {
    const next = { ...learning, language: value }
    saveLearning(next)
    setLearning(next)
  }

  return (
    <View className='page progress-page'>
      <View className='progress-heading'>
        <View>
          <Text className='eyebrow'>MY LEARNING JOURNEY</Text>
          <Text className='page-title'>每一步，都算数。</Text>
          <Text className='page-subtitle'>看见坚持，也看见自己的成长。</Text>
        </View>
        <View className='level-medallion'><Text className='level-number'>6</Text><Text className='level-caption'>LEVEL</Text></View>
      </View>

      <LanguageTabs value={learning.language} onChange={changeLanguage} />

      <View className='progress-stats'>
        <View className='progress-stat primary-stat'>
          <Text className='stat-value'>{learning.streak}</Text>
          <Text className='stat-unit'>天</Text>
          <Text className='stat-label'>连续学习</Text>
          <Text className='stat-decoration'>↗</Text>
        </View>
        <View className='progress-stat'>
          <Text className='stat-value'>{learning.words}</Text>
          <Text className='stat-unit'>词</Text>
          <Text className='stat-label'>累计掌握</Text>
        </View>
        <View className='progress-stat'>
          <Text className='stat-value'>{learning.minutes}</Text>
          <Text className='stat-unit'>分</Text>
          <Text className='stat-label'>专注时长</Text>
        </View>
      </View>

      <View className='weekly-card paper-card'>
        <View className='weekly-head'>
          <View><Text className='weekly-title'>本周学习节奏</Text><Text className='weekly-subtitle'>WEEKLY RHYTHM</Text></View>
          <View className='weekly-total'><Text>{weeklyTotal}</Text><Text className='weekly-total-unit'> 分钟</Text></View>
        </View>
        <View className='weekly-chart'>
          {learning.weekly.map((value, index) => (
            <View key={WEEK_DAYS[index]} className='chart-column'>
              <View className='chart-value-area'>
                <Text className='chart-value'>{value > 0 ? value : ''}</Text>
                <View className={`chart-bar ${index === todayIndex ? 'is-today' : ''}`} style={{ height: `${Math.max(8, Math.round(value / 60 * 180))}px` }} />
              </View>
              <Text className={`chart-day ${index === todayIndex ? 'is-today' : ''}`}>{WEEK_DAYS[index]}</Text>
            </View>
          ))}
        </View>
        <View className='weekly-note'><View className='weekly-note-dot' /><Text>今天已专注 {learning.todayMinutes} 分钟，保持你的节奏。</Text></View>
      </View>

      <View className='section-head'>
        <Text className='section-title'>{language.name}课程进度</Text>
        <Text className='section-link'>{learning.completedLessons} 课已完成</Text>
      </View>
      <View className='course-progress-list paper-card'>
        {courses.slice(0, 3).map(course => (
          <View key={course.id} className='progress-course-row'>
            <View className={`progress-course-level theme-${course.theme}`}><Text>{course.level}</Text></View>
            <View className='progress-course-content'>
              <View className='progress-course-line'><Text className='progress-course-title'>{course.title}</Text><Text className='progress-course-percent'>{course.progress}%</Text></View>
              <View className='progress-course-track'><View className='progress-course-value' style={{ width: `${course.progress}%` }} /></View>
            </View>
          </View>
        ))}
      </View>

      <View className='section-head'>
        <View><Text className='section-title'>成就手账</Text><Text className='achievement-caption'>每一枚印章，都是坚持的证明</Text></View>
        <Text className='achievement-total'>{learning.achievements.length}/{ACHIEVEMENTS.length}</Text>
      </View>
      <View className='achievement-grid'>
        {ACHIEVEMENTS.map(item => {
          const unlocked = learning.achievements.includes(item.id)
          return (
            <View key={item.id} className={`achievement-card ${unlocked ? 'is-unlocked' : ''}`}>
              <View className='achievement-seal'><Text>{unlocked ? item.mark : '·'}</Text></View>
              <Text className='achievement-name'>{item.name}</Text>
              <Text className='achievement-description'>{unlocked ? item.description : '继续学习，等待解锁'}</Text>
            </View>
          )
        })}
      </View>

      <BottomNav active='profile' />
    </View>
  )
}
