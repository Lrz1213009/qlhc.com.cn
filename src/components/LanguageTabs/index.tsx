import { Text, View } from '@tarojs/components'
import { LANGUAGES } from '../../data/courses'
import { Language } from '../../types'
import './index.scss'

interface Props {
  value: Language
  onChange: (language: Language) => void
}

export default function LanguageTabs({ value, onChange }: Props) {
  return (
    <View className='language-tabs'>
      {LANGUAGES.map(language => (
        <View
          key={language.id}
          className={`language-tab ${value === language.id ? 'is-active' : ''}`}
          onClick={() => onChange(language.id)}
        >
          <Text className='language-tab-symbol'>{language.symbol}</Text>
          <Text>{language.name}</Text>
        </View>
      ))}
    </View>
  )
}
