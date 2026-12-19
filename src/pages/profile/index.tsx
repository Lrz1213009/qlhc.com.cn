import { Button, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import BottomNav from '../../components/BottomNav'
import LanguageTabs from '../../components/LanguageTabs'
import { ACHIEVEMENTS, LANGUAGES } from '../../data/courses'
import { Language, LearningGoal, LearningState, UserProfile } from '../../types'
import { getLearning, getUser, saveLearning, saveUser } from '../../utils/storage'
import './index.scss'

const GOALS: Array<{ id: LearningGoal, mark: string, title: string, description: string }> = [
  { id: 'travel', mark: '旅', title: '旅行沟通', description: '真实场景，自在交流' },
  { id: 'career', mark: '职', title: '职场提升', description: '专业表达，拓展机会' },
  { id: 'exam', mark: '证', title: '等级备考', description: '系统进阶，稳步提分' }
]

export default function Profile() {
  const [learning, setLearning] = useState<LearningState>(getLearning)
  const [user, setUser] = useState<UserProfile | null>(getUser)
  useDidShow(() => { setLearning(getLearning()); setUser(getUser()) })

  const language = LANGUAGES.find(item => item.id === learning.language) || LANGUAGES[0]
  const nextLevelXp = 1600

  function patchLearning(patch: Partial<LearningState>) {
    const next = { ...learning, ...patch }
    saveLearning(next)
    setLearning(next)
  }

  function changeLanguage(languageValue: Language) {
    patchLearning({ language: languageValue })
  }

  function logout() {
    saveUser(null)
    setUser(null)
    Taro.showToast({ title: '已退出当前账号', icon: 'none' })
  }

  return (
    <View className='page profile-page'>
      <View className='profile-topline'><Text className='eyebrow'>MY SPACE</Text><Text className='profile-setting'>学习偏好 · 本地保存</Text></View>

      <View className='profile-identity'>
        <View className='profile-avatar'>
          <Text>{user?.name?.slice(0, 1) || '语'}</Text>
          <View className='profile-avatar-language'>{language.symbol}</View>
        </View>
        <View className='profile-user-copy'>
          <Text className='profile-name'>{user?.name || '语言探索者'}</Text>
          <Text className='profile-account'>{user ? user.account : '登录后同步你的学习旅程'}</Text>
          <View className='profile-level-line'><Text>Lv.6 稳步进阶</Text><Text>{learning.xp} XP</Text></View>
        </View>
      </View>

      {!user ? (
        <Button className='login-button' onClick={() => Taro.navigateTo({ url: '/pages/login/index' })}>注册 / 登录 <Text>↗</Text></Button>
      ) : (
        <View className='xp-track'><View className='xp-value' style={{ width: `${Math.min(100, learning.xp / nextLevelXp * 100)}%` }} /></View>
      )}

      <View className='profile-stat-row'>
        <View className='profile-stat-item'><Text className='profile-stat-value'>{learning.completedLessons}</Text><Text className='profile-stat-label'>完成课程</Text></View>
        <View className='profile-stat-item'><Text className='profile-stat-value'>{learning.words}</Text><Text className='profile-stat-label'>掌握单词</Text></View>
        <View className='profile-stat-item'><Text className='profile-stat-value'>{learning.streak}</Text><Text className='profile-stat-label'>连续天数</Text></View>
      </View>

      <View className='settings-section'>
        <View className='settings-heading'><Text className='section-title'>正在学习</Text><Text className='settings-caption'>随时切换，进度各自保留</Text></View>
        <LanguageTabs value={learning.language} onChange={changeLanguage} />
      </View>

      <View className='settings-section'>
        <View className='settings-heading'><Text className='section-title'>我的学习目标</Text><Text className='settings-caption'>影响课程推荐</Text></View>
        <View className='learning-goals'>
          {GOALS.map(goal => (
            <View key={goal.id} className={`learning-goal ${learning.goal === goal.id ? 'is-active' : ''}`} onClick={() => patchLearning({ goal: goal.id })}>
              <Text className='learning-goal-mark'>{goal.mark}</Text>
              <Text className='learning-goal-title'>{goal.title}</Text>
              <Text className='learning-goal-description'>{goal.description}</Text>
              <View className='goal-radio'>{learning.goal === goal.id && <View className='goal-radio-dot' />}</View>
            </View>
          ))}
        </View>
      </View>

      <View className='settings-section'>
        <View className='settings-heading'><Text className='section-title'>每日学习节奏</Text><Text className='settings-caption'>适合自己的，才更容易坚持</Text></View>
        <View className='daily-goal-options'>
          {[15, 30, 45].map(minutes => (
            <View key={minutes} className={`daily-goal-option ${learning.dailyGoal === minutes ? 'is-active' : ''}`} onClick={() => patchLearning({ dailyGoal: minutes })}>
              <Text className='daily-goal-number'>{minutes}</Text><Text className='daily-goal-unit'>分钟 / 天</Text>
            </View>
          ))}
        </View>
      </View>

      <View className='profile-menu paper-card'>
        <View className='profile-menu-row' onClick={() => Taro.redirectTo({ url: '/pages/progress/index' })}>
          <Text className='menu-symbol'>↗</Text><Text className='menu-label'>学习报告与成就</Text><Text className='menu-extra'>{learning.achievements.length}/{ACHIEVEMENTS.length} 枚</Text><Text className='menu-arrow'>›</Text>
        </View>
        <View className='profile-menu-row' onClick={() => Taro.redirectTo({ url: '/pages/community/index' })}>
          <Text className='menu-symbol'>◎</Text><Text className='menu-label'>我的社区同路人</Text><Text className='menu-arrow'>›</Text>
        </View>
        <View className='profile-menu-row' onClick={() => Taro.showToast({ title: '学习数据已保存在当前设备', icon: 'none' })}>
          <Text className='menu-symbol'>▤</Text><Text className='menu-label'>数据与存储</Text><Text className='menu-extra'>本地</Text><Text className='menu-arrow'>›</Text>
        </View>
      </View>

      {user && <Button className='logout-button' onClick={logout}>退出登录</Button>}
      <Text className='profile-footnote'>LINGO / FLOW · 让语言，自然发生</Text>
      <BottomNav active='profile' />
    </View>
  )
}
