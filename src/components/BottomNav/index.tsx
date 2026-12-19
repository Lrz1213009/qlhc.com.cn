import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import './index.scss'

type NavKey = 'home' | 'courses' | 'community' | 'profile'

const ITEMS: Array<{ key: NavKey, label: string, symbol: string, url: string }> = [
  { key: 'home', label: '学习', symbol: '⌂', url: '/pages/index/index' },
  { key: 'courses', label: '课程', symbol: '▤', url: '/pages/courses/index' },
  { key: 'community', label: '社区', symbol: '◎', url: '/pages/community/index' },
  { key: 'profile', label: '我的', symbol: '○', url: '/pages/profile/index' }
]

export default function BottomNav({ active }: { active: NavKey }) {
  function navigate(url: string, key: NavKey) {
    if (key === active) return
    Taro.redirectTo({ url })
  }

  function openLesson() {
    Taro.navigateTo({ url: '/pages/learn/index' })
  }

  return (
    <View className='bottom-nav'>
      <View className='bottom-nav-inner'>
        {ITEMS.slice(0, 2).map(item => (
          <View key={item.key} className={`nav-item ${active === item.key ? 'is-active' : ''}`} onClick={() => navigate(item.url, item.key)}>
            <Text className='nav-symbol'>{item.symbol}</Text>
            <Text className='nav-label'>{item.label}</Text>
          </View>
        ))}
        <View className='nav-learn-wrap'>
          <View className='nav-learn' onClick={openLesson}>
            <Text className='nav-learn-symbol'>✦</Text>
          </View>
          <Text className='nav-learn-label'>开始学</Text>
        </View>
        {ITEMS.slice(2).map(item => (
          <View key={item.key} className={`nav-item ${active === item.key ? 'is-active' : ''}`} onClick={() => navigate(item.url, item.key)}>
            <Text className='nav-symbol'>{item.symbol}</Text>
            <Text className='nav-label'>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  )
}
