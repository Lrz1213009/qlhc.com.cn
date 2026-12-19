import { Button, Text, Textarea, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'
import BottomNav from '../../components/BottomNav'
import { LANGUAGES } from '../../data/courses'
import { CommunityPost, LearningState, UserProfile } from '../../types'
import { getLearning, getLikedPosts, getPosts, getUser, saveLearning, saveLikedPosts, savePosts } from '../../utils/storage'
import './index.scss'

type FeedTab = 'recommend' | 'same' | 'buddy'

export default function Community() {
  const [posts, setPosts] = useState<CommunityPost[]>(getPosts)
  const [learning, setLearning] = useState<LearningState>(getLearning)
  const [user, setUser] = useState<UserProfile | null>(getUser)
  const [liked, setLiked] = useState<string[]>(getLikedPosts)
  const [tab, setTab] = useState<FeedTab>('recommend')
  const [composerOpen, setComposerOpen] = useState(false)
  const [draft, setDraft] = useState('')

  useDidShow(() => {
    setPosts(getPosts())
    setLearning(getLearning())
    setUser(getUser())
    setLiked(getLikedPosts())
  })

  const filteredPosts = posts.filter(post => {
    if (tab === 'same') return post.language === learning.language
    if (tab === 'buddy') return post.tag === '寻找搭子'
    return true
  })

  function toggleLike(id: string) {
    const hasLiked = liked.includes(id)
    const nextLiked = hasLiked ? liked.filter(item => item !== id) : [...liked, id]
    const nextPosts = posts.map(post => post.id === id ? { ...post, likes: post.likes + (hasLiked ? -1 : 1) } : post)
    setLiked(nextLiked)
    setPosts(nextPosts)
    saveLikedPosts(nextLiked)
    savePosts(nextPosts)
  }

  function publish() {
    const content = draft.trim()
    if (!content) {
      Taro.showToast({ title: '写下一点学习心情吧', icon: 'none' })
      return
    }
    const post: CommunityPost = {
      id: `local-${Date.now()}`,
      author: user?.name || '语言探索者',
      avatar: user?.name?.slice(0, 1) || '语',
      language: learning.language,
      time: '刚刚',
      content,
      likes: 0,
      comments: 0,
      tag: '今日分享'
    }
    const nextPosts = [post, ...posts]
    savePosts(nextPosts)
    setPosts(nextPosts)
    const achievements = learning.achievements.includes('social') ? learning.achievements : [...learning.achievements, 'social']
    const nextLearning = { ...learning, achievements }
    saveLearning(nextLearning)
    setLearning(nextLearning)
    setDraft('')
    setComposerOpen(false)
    setTab('recommend')
    Taro.showToast({ title: '分享成功，获得成就印章', icon: 'none' })
  }

  function toggleChallenge() {
    const next = { ...learning, challengeJoined: !learning.challengeJoined }
    saveLearning(next)
    setLearning(next)
    Taro.showToast({ title: next.challengeJoined ? '已加入 7 日表达挑战' : '已退出本期挑战', icon: 'none' })
  }

  return (
    <View className='page community-page'>
      <View className='community-heading'>
        <View>
          <Text className='eyebrow'>LEARN TOGETHER</Text>
          <Text className='page-title'>同路的人</Text>
          <Text className='page-subtitle'>每一种表达，都值得被听见。</Text>
        </View>
        <Button className='compose-button' onClick={() => setComposerOpen(!composerOpen)}><Text>{composerOpen ? '×' : '+'}</Text></Button>
      </View>

      <View className='community-tabs'>
        {([['recommend', '推荐'], ['same', '同语言'], ['buddy', '学习搭子']] as Array<[FeedTab, string]>).map(item => (
          <View key={item[0]} className={`community-tab ${tab === item[0] ? 'is-active' : ''}`} onClick={() => setTab(item[0])}>{item[1]}</View>
        ))}
      </View>

      {composerOpen && (
        <View className='composer paper-card rise-in'>
          <View className='composer-head'><Text className='composer-title'>分享此刻的学习心情</Text><Text className='composer-count'>{draft.length}/300</Text></View>
          <Textarea
            className='composer-input'
            value={draft}
            maxlength={300}
            autoHeight
            placeholder='一个新词、一次开口，或今天的小小进步…'
            placeholderClass='composer-placeholder'
            onInput={event => setDraft(event.detail.value)}
          />
          <View className='composer-footer'>
            <Text className='composer-language'>正在用 {LANGUAGES.find(item => item.id === learning.language)?.name} 身份分享</Text>
            <Button className='publish-button' onClick={publish}>发布</Button>
          </View>
        </View>
      )}

      {tab === 'recommend' && (
        <View className='challenge-card'>
          <View className='challenge-top'><Text className='challenge-kicker'>WEEKLY CHALLENGE</Text><Text className='challenge-days'>7 DAYS</Text></View>
          <Text className='challenge-title'>七日表达挑战</Text>
          <Text className='challenge-description'>每天记录一句新语言表达，和 2,846 位同路人一起坚持。</Text>
          <View className='challenge-bottom'>
            <View className='participant-stack'><Text>み</Text><Text>A</Text><Text>한</Text><Text className='participant-more'>+2k</Text></View>
            <Button className={`challenge-button ${learning.challengeJoined ? 'is-joined' : ''}`} onClick={toggleChallenge}>{learning.challengeJoined ? '已加入 ✓' : '加入挑战 ↗'}</Button>
          </View>
          <Text className='challenge-watermark'>07</Text>
        </View>
      )}

      <View className='feed-list'>
        {filteredPosts.map(post => {
          const language = LANGUAGES.find(item => item.id === post.language) || LANGUAGES[0]
          const isLiked = liked.includes(post.id)
          return (
            <View key={post.id} className='post-card paper-card'>
              <View className='post-head'>
                <View className={`post-avatar avatar-${post.language}`}><Text>{post.avatar}</Text></View>
                <View className='post-author'><Text className='post-name'>{post.author}</Text><Text className='post-time'>{language.native} · {post.time}</Text></View>
                <Text className='post-tag'>{post.tag}</Text>
              </View>
              <Text className='post-content'>{post.content}</Text>
              <View className='post-footer'>
                <View className={`post-action ${isLiked ? 'is-liked' : ''}`} onClick={() => toggleLike(post.id)}>
                  <Text className='post-action-symbol'>{isLiked ? '♥' : '♡'}</Text><Text>{post.likes}</Text>
                </View>
                <View className='post-action'><Text className='comment-symbol'>◌</Text><Text>{post.comments} 条回应</Text></View>
                <Text className='post-language-symbol'>{language.symbol}</Text>
              </View>
            </View>
          )
        })}
      </View>

      {filteredPosts.length === 0 && (
        <View className='empty-feed'><Text className='empty-feed-mark'>“</Text><Text>这里还很安静，来发布第一条动态吧。</Text><Button className='empty-compose' onClick={() => setComposerOpen(true)}>开始分享</Button></View>
      )}

      <View className='community-guideline'><Text className='guideline-mark'>✦</Text><Text>友善交流，尊重每一种口音与每一次尝试。</Text></View>
      <BottomNav active='community' />
    </View>
  )
}
