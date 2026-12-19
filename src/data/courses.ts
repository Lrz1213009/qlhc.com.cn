import { CommunityPost, Course, Language, LanguageOption, LessonContent, LearningGoal } from '../types'

export const LANGUAGES: LanguageOption[] = [
  { id: 'english', name: '英语', native: 'English', symbol: 'Aa', greeting: 'Hello, world.', scene: '伦敦 · 城市漫游' },
  { id: 'japanese', name: '日语', native: '日本語', symbol: 'あ', greeting: 'こんにちは。', scene: '京都 · 街巷漫步' },
  { id: 'korean', name: '韩语', native: '한국어', symbol: '한', greeting: '안녕하세요.', scene: '首尔 · 生活切片' }
]

const COURSE_CONTENT: Record<Language, Array<Pick<Course, 'level' | 'levelDetail' | 'title' | 'subtitle' | 'description' | 'skills'>>> = {
  english: [
    { level: 'A1', levelDetail: '入门', title: '英语第一步', subtitle: '从一声 Hello 开始', description: '掌握高频词句，完成自我介绍、点餐与问路等日常交流。', skills: ['基础词汇', '日常会话'] },
    { level: 'A2', levelDetail: '基础', title: '日常表达力', subtitle: '把生活说成英语', description: '围绕旅行、美食与社交场景，让简单表达更自然、更连贯。', skills: ['场景表达', '听力进阶'] },
    { level: 'B1', levelDetail: '进阶', title: '自信交流局', subtitle: '表达你的真实观点', description: '学习组织观点与讲述经历，在真实对话中更自如地回应。', skills: ['观点表达', '语法应用'] },
    { level: 'B2', levelDetail: '熟练', title: '职场影响力', subtitle: '让专业被世界听见', description: '覆盖会议讨论、邮件沟通与提案表达，建立职场语言影响力。', skills: ['商务沟通', '演讲表达'] }
  ],
  japanese: [
    { level: 'N5', levelDetail: '入门', title: '日语最初一里', subtitle: '从五十音到第一句话', description: '认识假名与基础句型，在自我介绍和购物场景中开口。', skills: ['五十音', '基础句型'] },
    { level: 'N4', levelDetail: '基础', title: '日式日常手账', subtitle: '读懂生活的细小片段', description: '掌握日常动词与助词，聊天气、计划、喜好和旅行见闻。', skills: ['助词运用', '生活会话'] },
    { level: 'N3', levelDetail: '进阶', title: '街巷自由行', subtitle: '听懂日剧中的自然表达', description: '进入更真实的语速与表达，理解委婉语气和上下文含义。', skills: ['自然语速', '场景理解'] },
    { level: 'N2', levelDetail: '熟练', title: '深度表达计划', subtitle: '在观点之间建立连接', description: '训练新闻阅读与观点陈述，准确表达假设、比较与态度。', skills: ['新闻阅读', '逻辑表达'] }
  ],
  korean: [
    { level: '1级', levelDetail: '入门', title: '韩语音节漫游', subtitle: '从 한글 开始读写', description: '理解韩文字母结构，学会基础问候、数字与日常物品表达。', skills: ['韩文字母', '基础发音'] },
    { level: '2级', levelDetail: '基础', title: '首尔生活切片', subtitle: '像当地人一样生活', description: '围绕 café、交通与约会场景，积累实用句型和地道表达。', skills: ['生活表达', '实用听力'] },
    { level: '3级', levelDetail: '进阶', title: '韩剧对白实验室', subtitle: '听懂语气里的情绪', description: '用经典对白训练语音语调，区分正式与非正式表达。', skills: ['语音语调', '口语连读'] },
    { level: '4级', levelDetail: '熟练', title: '观点表达现场', subtitle: '说出你的态度与理由', description: '讨论文化与社会话题，建立有逻辑的长段韩语表达。', skills: ['议题讨论', '长篇表达'] }
  ]
}

const THEMES: Course['theme'][] = ['forest', 'coral', 'ochre', 'slate']

export function getCourses(language: Language, progress: Record<string, number> = {}): Course[] {
  return COURSE_CONTENT[language].map((course, index) => {
    const id = `${language}-${index + 1}`
    return {
      ...course,
      id,
      language,
      lessons: 12 + index * 6,
      minutes: 12 + index * 3,
      progress: progress[id] ?? [12, 68, 24, 0][index],
      theme: THEMES[index]
    }
  })
}

export function getCourse(id: string | undefined, language: Language, progress: Record<string, number> = {}): Course {
  const courses = getCourses(language, progress)
  return courses.find(course => course.id === id) || courses[1]
}

export function getRecommendedCourse(language: Language, goal: LearningGoal, progress: Record<string, number> = {}): Course {
  const courses = getCourses(language, progress)
  const index = goal === 'exam' ? 2 : goal === 'career' ? 3 : 1
  return courses[index]
}

export const LESSONS: Record<Language, LessonContent> = {
  english: {
    word: 'serendipity', phonetic: '/ˌserənˈdɪpəti/', meaning: 'n. 意外发现美好事物的运气',
    example: 'Meeting her was pure serendipity.', exampleTranslation: '遇见她完全是美好的巧合。',
    grammarQuestion: 'If I ___ more time, I would learn another language.',
    grammarOptions: ['have', 'had', 'will have', 'would have'], grammarAnswer: 1,
    grammarExplanation: '第二条件句表示与现在事实相反的假设：If + 一般过去时，主句使用 would + 动词原形。',
    speakingPhrase: 'I would like a cup of coffee.', speakingTranslation: '我想要一杯咖啡。',
    listeningWord: 'serendipity', listeningOptions: ['突如其来的烦恼', '意外的幸运', '周密的计划', '久违的重逢'], listeningAnswer: 1
  },
  japanese: {
    word: '木漏れ日', phonetic: 'こもれび · komorebi', meaning: 'n. 从树叶缝隙间洒落的阳光',
    example: '木漏れ日がゆらゆら揺れている。', exampleTranslation: '斑驳的树影阳光轻轻摇曳。',
    grammarQuestion: '私は毎日、日本語 ___ 勉強します。',
    grammarOptions: ['を', 'が', 'に', 'で'], grammarAnswer: 0,
    grammarExplanation: '「を」接在宾语后，表示动作作用的对象。「日本語を勉強します」即“学习日语”。',
    speakingPhrase: 'はじめまして。よろしくお願いします。', speakingTranslation: '初次见面，请多关照。',
    listeningWord: 'ありがとう', listeningOptions: ['早上好', '谢谢', '再见', '对不起'], listeningAnswer: 1
  },
  korean: {
    word: '눈치', phonetic: 'nunchi', meaning: 'n. 眼力见；察觉气氛与他人情绪的能力',
    example: '눈치가 빠른 사람이에요.', exampleTranslation: '他是一个很会察言观色的人。',
    grammarQuestion: '저는 매일 한국어 ___ 공부해요.',
    grammarOptions: ['를', '가', '에', '에서'], grammarAnswer: 0,
    grammarExplanation: '「를」是宾格助词，接在闭音节名词后，表示动作的对象。「한국어를 공부해요」即“学习韩语”。',
    speakingPhrase: '처음 뵙겠습니다. 반갑습니다.', speakingTranslation: '初次见面，很高兴见到你。',
    listeningWord: '감사합니다', listeningOptions: ['谢谢', '你好', '没关系', '请稍等'], listeningAnswer: 0
  }
}

export const DEFAULT_POSTS: CommunityPost[] = [
  { id: 'post-1', author: '松本みゆき', avatar: 'み', language: 'japanese', time: '12 分钟前', content: '今天第一次完整听懂了日剧里的一段对白！把语速降到 0.75 倍练了三天，再听原速时突然觉得每个词都清晰了。', likes: 128, comments: 24, tag: '听力心得' },
  { id: 'post-2', author: 'Alex Chen', avatar: 'A', language: 'english', time: '35 分钟前', content: 'A tiny win today: I ordered coffee in English without rehearsing it in my head first. Progress is made of moments like this.', likes: 96, comments: 18, tag: '今日进步' },
  { id: 'post-3', author: '首尔小满', avatar: '한', language: 'korean', time: '1 小时前', content: '寻找每晚 9 点一起练韩语口语的学习搭子，每次 15 分钟，从自我介绍和日常分享开始。', likes: 64, comments: 31, tag: '寻找搭子' }
]

export const ACHIEVEMENTS = [
  { id: 'first', mark: '01', name: '启程', description: '完成第一堂课程' },
  { id: 'streak7', mark: '07', name: '七日之约', description: '连续学习 7 天' },
  { id: 'word100', mark: '百', name: '词汇收藏家', description: '累计掌握 100 个单词' },
  { id: 'social', mark: '友', name: '同路人', description: '发布第一篇社区动态' },
  { id: 'focus20', mark: '20', name: '节奏大师', description: '累计完成 20 堂课' },
  { id: 'polyglot', mark: '三', name: '多语探索者', description: '体验三种语言课程' }
]
