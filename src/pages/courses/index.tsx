import { Button, Input, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import BottomNav from '../../components/BottomNav'
import LanguageTabs from '../../components/LanguageTabs'
import { getCourses, getRecommendedCourse, LANGUAGES } from '../../data/courses'
import { Course, Language, LearningState } from '../../types'
import { getLearning, saveCurrentCourse, saveLearning } from '../../utils/storage'
import './index.scss'

const GOAL_TEXT = { travel: '下一次旅行，不再只做游客', career: '让你的专业，被世界听见', exam: '把目标拆成每一小步' }

export default function Courses() {
  const [learning, setLearning] = useState<LearningState>(getLearning)
  const [level, setLevel] = useState('全部')
  const [keyword, setKeyword] = useState('')

  useDidShow(() => setLearning(getLearning()))

  const language = LANGUAGES.find(item => item.id === learning.language) || LANGUAGES[0]
  const courses = getCourses(learning.language, learning.courseProgress)
  const levels = ['全部', ...courses.map(course => course.level)]
  const filtered = courses.filter(course => {
    const matchLevel = level === '全部' || course.level === level
    const matchKeyword = `${course.title}${course.subtitle}${course.description}`.toLowerCase().includes(keyword.toLowerCase())
    return matchLevel && matchKeyword
  })
  const recommended = getRecommendedCourse(learning.language, learning.goal, learning.courseProgress)

  function changeLanguage(value: Language) {
    const next = { ...learning, language: value }
    saveLearning(next)
    setLearning(next)
    setLevel('全部')
  }

  function startCourse(course: Course) {
    saveCurrentCourse(course.id)
    Taro.navigateTo({ url: '/pages/learn/index' })
  }

  return (
    <View className='page courses-page'>
      <View className='courses-heading'>
        <View>
          <Text className='eyebrow'>CURRICULUM</Text>
          <Text className='page-title'>分级课程</Text>
          <Text className='page-subtitle'>从当下出发，找到刚刚好的挑战。</Text>
        </View>
        <View className='course-language-stamp'><Text>{language.symbol}</Text></View>
      </View>

      <LanguageTabs value={learning.language} onChange={changeLanguage} />

      <View className='course-search'>
        <Text className='search-symbol'>⌕</Text>
        <Input
          className='search-input'
          value={keyword}
          placeholder='搜索课程、场景或技能'
          placeholderClass='search-placeholder'
          onInput={event => setKeyword(event.detail.value)}
        />
        {keyword && <Text className='search-clear' onClick={() => setKeyword('')}>×</Text>}
      </View>

      <View className='level-filter'>
        {levels.map(item => (
          <View key={item} className={`level-item ${level === item ? 'is-active' : ''}`} onClick={() => setLevel(item)}>
            <Text>{item}</Text>
          </View>
        ))}
      </View>

      {!keyword && level === '全部' && (
        <View className='path-banner' onClick={() => startCourse(recommended)}>
          <View className='path-line'><View className='path-dot is-done' /><View className='path-connector' /><View className='path-dot is-current' /><View className='path-connector' /><View className='path-dot' /></View>
          <View className='path-copy'>
            <Text className='path-eyebrow'>PERSONALIZED PATH</Text>
            <Text className='path-title'>{GOAL_TEXT[learning.goal]}</Text>
            <Text className='path-description'>依据你的目标，下一课推荐「{recommended.title}」</Text>
          </View>
          <Text className='path-arrow'>↗</Text>
        </View>
      )}

      <View className='course-result-head'>
        <Text className='section-title'>{level === '全部' ? `${language.native} 全阶段` : `${level} 阶段课程`}</Text>
        <Text className='course-count'>{filtered.length} 门</Text>
      </View>

      <View className='course-list'>
        {filtered.map((course, index) => (
          <View key={course.id} className={`course-card paper-card course-${course.theme}`}>
            <View className='course-card-accent' />
            <View className='course-card-head'>
              <View className='course-level-badge'>
                <Text className='course-level'>{course.level}</Text>
                <Text className='course-level-detail'>{course.levelDetail}</Text>
              </View>
              <Text className='course-number'>VOL. 0{index + 1}</Text>
            </View>
            <Text className='course-title'>{course.title}</Text>
            <Text className='course-subtitle'>{course.subtitle}</Text>
            <Text className='course-description'>{course.description}</Text>
            <View className='course-skills'>
              {course.skills.map(skill => <Text key={skill} className='skill-tag'>{skill}</Text>)}
            </View>
            <View className='course-progress-info'>
              <Text>{course.lessons} 课时 · 每课约 {course.minutes} 分钟</Text>
              <Text>{course.progress}%</Text>
            </View>
            <View className='course-track'><View className='course-progress' style={{ width: `${course.progress}%` }} /></View>
            <Button className='course-start' onClick={() => startCourse(course)}>
              <Text>{course.progress > 0 ? '继续学习' : '开始第一课'}</Text>
              <Text>→</Text>
            </Button>
          </View>
        ))}
      </View>

      {filtered.length === 0 && (
        <View className='empty-courses'>
          <Text className='empty-mark'>?</Text>
          <Text className='empty-title'>没有找到这门课</Text>
          <Text className='empty-description'>试试其他关键词或学习等级</Text>
          <Button className='secondary-button empty-button' onClick={() => { setKeyword(''); setLevel('全部') }}>查看全部课程</Button>
        </View>
      )}

      <BottomNav active='courses' />
    </View>
  )
}
