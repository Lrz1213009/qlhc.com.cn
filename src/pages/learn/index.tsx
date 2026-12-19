import { Button, Text, View } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { useRef, useState } from 'react'
import { getCourse, LESSONS } from '../../data/courses'
import { LearningState, ModuleType } from '../../types'
import { getCurrentCourse, getLearning, saveLearning, todayKey } from '../../utils/storage'
import './index.scss'

const STEPS: ModuleType[] = ['vocabulary', 'grammar', 'speaking', 'listening']
const STEP_NAMES = ['单词记忆', '语法练习', '口语跟读', '听力训练']

export default function Learn() {
  const [learning, setLearning] = useState<LearningState>(getLearning)
  const [step, setStep] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [answer, setAnswer] = useState<number | null>(null)
  const [played, setPlayed] = useState(false)
  const [recording, setRecording] = useState(false)
  const [practiced, setPracticed] = useState(false)
  const [recordedUrl, setRecordedUrl] = useState('')
  const [finished, setFinished] = useState(false)
  const recorderRef = useRef<ReturnType<typeof Taro.getRecorderManager> | null>(null)

  const content = LESSONS[learning.language]
  const course = getCourse(getCurrentCourse(), learning.language, learning.courseProgress)

  useLoad(options => {
    const index = STEPS.indexOf(options.module as ModuleType)
    if (index >= 0) setStep(index)
  })

  function playAudio(text: string) {
    const audio = Taro.createInnerAudioContext()
    audio.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(text)}&type=2`
    audio.onEnded(() => audio.destroy())
    audio.onError(() => {
      audio.destroy()
      Taro.showToast({ title: '音频暂时无法播放，请稍后重试', icon: 'none' })
    })
    audio.play()
    setPlayed(true)
  }

  function startRecording() {
    try {
      const recorder = Taro.getRecorderManager()
      recorderRef.current = recorder
      recorder.onStop(result => {
        setRecording(false)
        setPracticed(true)
        setRecordedUrl(result.tempFilePath)
      })
      recorder.onError(() => {
        setRecording(false)
        Taro.showToast({ title: '当前环境无法录音，可跟读后自我评价', icon: 'none' })
      })
      recorder.start({ duration: 60000, format: 'mp3' })
      setRecording(true)
    } catch {
      Taro.showToast({ title: '当前环境无法录音，可跟读后自我评价', icon: 'none' })
    }
  }

  function stopRecording() {
    recorderRef.current?.stop()
  }

  function playRecording() {
    if (!recordedUrl) return
    const audio = Taro.createInnerAudioContext()
    audio.src = recordedUrl
    audio.onEnded(() => audio.destroy())
    audio.play()
  }

  function resetStep(nextStep: number) {
    setStep(nextStep)
    setRevealed(false)
    setAnswer(null)
    setPlayed(false)
    setPracticed(false)
    setRecordedUrl('')
    setRecording(false)
  }

  function closeLesson() {
    Taro.navigateBack().catch(() => Taro.redirectTo({ url: '/pages/index/index' }))
  }

  function goBack() {
    if (step > 0) resetStep(step - 1)
    else closeLesson()
  }

  function completeLesson() {
    const current = getLearning()
    const date = new Date()
    const weekIndex = (date.getDay() + 6) % 7
    const weekly = [...current.weekly]
    weekly[weekIndex] = (weekly[weekIndex] || 0) + 12
    const yesterday = new Date(date.getTime() - 86400000)
    const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`
    const streak = current.lastStudyDate === todayKey() ? current.streak : current.lastStudyDate === yesterdayKey ? current.streak + 1 : 1
    const words = current.words + 8
    const completedLessons = current.completedLessons + 1
    const achievements = [...current.achievements]
    if (words >= 100 && !achievements.includes('word100')) achievements.push('word100')
    if (completedLessons >= 20 && !achievements.includes('focus20')) achievements.push('focus20')
    const languagesUsed = current.languagesUsed.includes(current.language) ? current.languagesUsed : [...current.languagesUsed, current.language]
    if (languagesUsed.length === 3 && !achievements.includes('polyglot')) achievements.push('polyglot')
    const next: LearningState = {
      ...current,
      xp: current.xp + 40,
      words,
      minutes: current.minutes + 12,
      completedLessons,
      weekly,
      streak,
      todayMinutes: current.todayMinutes + 12,
      dailyModules: [...STEPS],
      lastStudyDate: todayKey(),
      achievements,
      languagesUsed,
      courseProgress: {
        ...current.courseProgress,
        [course.id]: Math.min(100, (current.courseProgress[course.id] ?? course.progress) + Math.ceil(100 / course.lessons))
      }
    }
    saveLearning(next)
    setLearning(next)
    setFinished(true)
  }

  function nextStep() {
    if (step === 0 && !revealed) {
      setRevealed(true)
      return
    }
    if ((step === 1 || step === 3) && answer === null) {
      Taro.showToast({ title: '先选择一个答案', icon: 'none' })
      return
    }
    if (step === 2 && !practiced) {
      Taro.showToast({ title: '完成跟读后，就能进入下一项', icon: 'none' })
      return
    }
    if (step === 3) completeLesson()
    else resetStep(step + 1)
  }

  if (finished) {
    return (
      <View className='lesson-page completion-page'>
        <View className='completion-orbit orbit-a' />
        <View className='completion-orbit orbit-b' />
        <View className='completion-content'>
          <Text className='eyebrow'>LESSON COMPLETE</Text>
          <View className='completion-seal'>
            <Text className='completion-seal-mark'>✓</Text>
            <Text className='completion-seal-caption'>TODAY'S PROGRESS</Text>
          </View>
          <Text className='completion-title'>漂亮，又学会了一点。</Text>
          <Text className='completion-subtitle'>每一次开口，都在拓宽你的世界。</Text>
          <View className='completion-stats'>
            <View className='completion-stat'><Text className='completion-stat-value'>+40</Text><Text className='completion-stat-label'>经验值</Text></View>
            <View className='completion-stat'><Text className='completion-stat-value'>+8</Text><Text className='completion-stat-label'>新单词</Text></View>
            <View className='completion-stat'><Text className='completion-stat-value'>{learning.streak}</Text><Text className='completion-stat-label'>连续天数</Text></View>
          </View>
          <View className='completion-unlock'>
            <Text className='unlock-mark'>↗</Text>
            <View><Text className='unlock-title'>今日学习节奏已完成</Text><Text className='unlock-description'>四项能力训练全部打卡</Text></View>
          </View>
          <Button className='primary-button completion-home' onClick={() => Taro.redirectTo({ url: '/pages/index/index' })}>回到学习首页</Button>
          <Button className='completion-again' onClick={() => { setFinished(false); resetStep(0) }}>再学一课</Button>
        </View>
      </View>
    )
  }

  return (
    <View className='lesson-page'>
      <View className='lesson-header'>
        <Text className='lesson-close' onClick={closeLesson}>×</Text>
        <View className='lesson-heading'>
          <Text className='lesson-course'>{course.title}</Text>
          <Text className='lesson-step-name'>{STEP_NAMES[step]} · {step + 1}/4</Text>
        </View>
        <Text className='lesson-back' onClick={goBack}>‹</Text>
      </View>

      <View className='lesson-progress'>
        {STEPS.map((item, index) => <View key={item} className={`lesson-progress-part ${index <= step ? 'is-active' : ''}`} />)}
      </View>

      <View className='lesson-body' key={`${step}-${learning.language}`}>
        {step === 0 && (
          <View className='exercise rise-in'>
            <Text className='exercise-kicker'>NEW WORD · 新词</Text>
            <Text className='exercise-question'>今天，认识一个有温度的词。</Text>
            <View className={`word-card ${revealed ? 'is-revealed' : ''}`} onClick={() => setRevealed(true)}>
              <Text className='word-card-index'>WORD / 001</Text>
              <View className='audio-fab' onClick={event => { event.stopPropagation(); playAudio(content.word) }}>
                <Text className='audio-waves'>))</Text>
              </View>
              <Text className='word-main'>{content.word}</Text>
              <Text className='word-phonetic'>{content.phonetic}</Text>
              {revealed ? (
                <View className='word-reveal'>
                  <Text className='word-meaning'>{content.meaning}</Text>
                  <View className='word-divider' />
                  <Text className='word-example'>{content.example}</Text>
                  <Text className='word-translation'>{content.exampleTranslation}</Text>
                </View>
              ) : (
                <Text className='word-hint'>轻触卡片，查看词义与例句</Text>
              )}
              <Text className='word-watermark'>W</Text>
            </View>
            <View className='memory-tip'><Text className='memory-tip-mark'>i</Text><Text>先听发音，再放进例句里，记忆会更牢固。</Text></View>
          </View>
        )}

        {step === 1 && (
          <View className='exercise rise-in'>
            <Text className='exercise-kicker'>GRAMMAR IN CONTEXT</Text>
            <Text className='exercise-question'>选择最合适的表达。</Text>
            <View className='question-card paper-card'>
              <Text className='question-number'>02 / GRAMMAR</Text>
              <Text className='grammar-question'>{content.grammarQuestion}</Text>
              <Text className='grammar-hint'>读一读完整句子，感受语境。</Text>
            </View>
            <View className='option-list'>
              {content.grammarOptions.map((option, index) => (
                <View
                  key={option}
                  className={`option-item ${answer === index ? 'is-selected' : ''} ${answer !== null && index === content.grammarAnswer ? 'is-correct' : ''} ${answer === index && answer !== content.grammarAnswer ? 'is-wrong' : ''}`}
                  onClick={() => setAnswer(index)}
                >
                  <Text className='option-letter'>{String.fromCharCode(65 + index)}</Text>
                  <Text className='option-text'>{option}</Text>
                  <Text className='option-state'>{answer !== null && index === content.grammarAnswer ? '✓' : answer === index ? '×' : ''}</Text>
                </View>
              ))}
            </View>
            {answer !== null && (
              <View className={`answer-note ${answer === content.grammarAnswer ? 'is-correct' : ''}`}>
                <Text className='answer-note-title'>{answer === content.grammarAnswer ? '回答正确，语感很在线。' : '再看一眼语境，你就掌握了。'}</Text>
                <Text className='answer-note-text'>{content.grammarExplanation}</Text>
              </View>
            )}
          </View>
        )}

        {step === 2 && (
          <View className='exercise rise-in'>
            <Text className='exercise-kicker'>SPEAK & RESONATE</Text>
            <Text className='exercise-question'>先听，再让世界听见你。</Text>
            <View className='speaking-card'>
              <Text className='speaking-label'>FOLLOW THE NATIVE SPEAKER</Text>
              <Text className='speaking-phrase'>{content.speakingPhrase}</Text>
              <Text className='speaking-translation'>{content.speakingTranslation}</Text>
              <View className={`waveform ${recording ? 'is-recording' : ''}`}>
                {[18, 34, 52, 28, 68, 42, 76, 36, 58, 30, 48, 20].map((height, index) => <View key={index} className='wave-bar' style={{ height: `${height}px` }} />)}
              </View>
              <Button className='listen-button' onClick={() => playAudio(content.speakingPhrase)}><Text>▶</Text><Text>{played ? '再听一遍原声' : '播放原声示范'}</Text></Button>
            </View>
            <View className='recording-panel'>
              <Text className='recording-title'>轮到你了</Text>
              <Text className='recording-subtitle'>{recording ? '正在录音，自然地说出来…' : practiced ? '跟读已完成，给自己一点肯定。' : '录音回听，或完成后进行自我评价'}</Text>
              {recordedUrl && <Button className='playback-button' onClick={playRecording}>回听我的发音</Button>}
              {!recording ? (
                <Button className='record-button' onClick={startRecording}><View className='record-dot' /><Text>{practiced ? '重新录音' : '开始跟读录音'}</Text></Button>
              ) : (
                <Button className='record-button is-stop' onClick={stopRecording}><View className='stop-square' /><Text>结束录音</Text></Button>
              )}
              {played && !practiced && <Button className='self-check' onClick={() => setPracticed(true)}>已完成跟读，进行自我评价</Button>}
            </View>
          </View>
        )}

        {step === 3 && (
          <View className='exercise rise-in'>
            <Text className='exercise-kicker'>LISTEN FOR MEANING</Text>
            <Text className='exercise-question'>闭上眼睛，你听到了什么？</Text>
            <View className='listening-disc-wrap'>
              <View className={`listening-disc ${played ? 'is-playing' : ''}`} onClick={() => playAudio(content.listeningWord)}>
                <View className='disc-ring'><Text className='disc-symbol'>{played ? ')))' : '▶'}</Text></View>
              </View>
              <Text className='listening-instruction'>{played ? '再听一次，抓住关键词' : '轻触播放听力'}</Text>
            </View>
            <View className='option-list listening-options'>
              {content.listeningOptions.map((option, index) => (
                <View
                  key={option}
                  className={`option-item ${answer === index ? 'is-selected' : ''} ${answer !== null && index === content.listeningAnswer ? 'is-correct' : ''} ${answer === index && answer !== content.listeningAnswer ? 'is-wrong' : ''}`}
                  onClick={() => setAnswer(index)}
                >
                  <Text className='option-letter'>{String.fromCharCode(65 + index)}</Text>
                  <Text className='option-text'>{option}</Text>
                  <Text className='option-state'>{answer !== null && index === content.listeningAnswer ? '✓' : answer === index ? '×' : ''}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      <View className='lesson-footer'>
        <View className='lesson-encouragement'><Text>慢慢来，学习不是竞速。</Text><Text className='xp-label'>完成本课 +40 XP</Text></View>
        <Button className='primary-button lesson-next' onClick={nextStep}>
          {step === 0 ? (revealed ? '我记住了，继续' : '查看词义') : step === 3 ? '完成本课 · +40 XP' : answer !== null || step === 2 ? '继续' : '确认答案'}
        </Button>
      </View>
    </View>
  )
}
