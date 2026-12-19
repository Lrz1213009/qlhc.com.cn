import { Button, Input, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { getRegisteredUser, saveRegisteredUser, saveUser } from '../../utils/storage'
import './index.scss'

type AuthMode = 'login' | 'register'

export default function Login() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [name, setName] = useState('')
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')

  function switchMode(value: AuthMode) {
    setMode(value)
    setPassword('')
  }

  function submit() {
    const normalizedAccount = account.trim()
    if (mode === 'register' && !name.trim()) {
      Taro.showToast({ title: '请填写你的昵称', icon: 'none' })
      return
    }
    if (!normalizedAccount) {
      Taro.showToast({ title: '请输入手机号或邮箱', icon: 'none' })
      return
    }
    if (password.length < 6) {
      Taro.showToast({ title: '密码至少需要 6 位', icon: 'none' })
      return
    }

    if (mode === 'register') {
      const existing = getRegisteredUser()
      if (existing?.account === normalizedAccount) {
        Taro.showToast({ title: '账号已注册，请直接登录', icon: 'none' })
        return
      }
      const registered = { name: name.trim(), account: normalizedAccount, password }
      saveRegisteredUser(registered)
      saveUser({ name: registered.name, account: registered.account })
      Taro.showToast({ title: '注册成功，欢迎来到语流', icon: 'none' })
    } else {
      const registered = getRegisteredUser()
      if (!registered || registered.account !== normalizedAccount) {
        Taro.showToast({ title: '账号尚未注册，请先创建账号', icon: 'none' })
        return
      }
      if (registered.password !== password) {
        Taro.showToast({ title: '密码不正确，请重试', icon: 'none' })
        return
      }
      saveUser({ name: registered.name, account: registered.account })
      Taro.showToast({ title: `欢迎回来，${registered.name}`, icon: 'none' })
    }
    Taro.redirectTo({ url: '/pages/profile/index' })
  }

  return (
    <View className='auth-page'>
      <View className='auth-topbar'>
        <Text className='auth-back' onClick={() => Taro.navigateBack().catch(() => Taro.redirectTo({ url: '/pages/profile/index' }))}>‹</Text>
        <Text className='auth-brand'>LINGO / FLOW</Text>
        <Text className='auth-back-placeholder' />
      </View>

      <View className='auth-visual'>
        <View className='auth-orbit' />
        <View className='language-note note-english'><Text>Hello.</Text><Text className='note-caption'>ENGLISH</Text></View>
        <View className='language-note note-japanese'><Text>こんにちは</Text><Text className='note-caption'>日本語</Text></View>
        <View className='language-note note-korean'><Text>안녕</Text><Text className='note-caption'>한국어</Text></View>
      </View>

      <View className='auth-panel'>
        <Text className='eyebrow'>YOUR JOURNEY STARTS HERE</Text>
        <Text className='auth-title'>{mode === 'login' ? '欢迎回来。' : '从第一句话开始。'}</Text>
        <Text className='auth-subtitle'>{mode === 'login' ? '继续你的语言学习旅程，每一步都在这里。' : '创建本地体验账号，记录每一次小小进步。'}</Text>

        <View className='auth-tabs'>
          <View className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`} onClick={() => switchMode('login')}>登录</View>
          <View className={`auth-tab ${mode === 'register' ? 'is-active' : ''}`} onClick={() => switchMode('register')}>注册</View>
        </View>

        <View className='auth-form'>
          {mode === 'register' && (
            <View className='form-field'>
              <Text className='field-label'>你的昵称</Text>
              <Input className='field-input' value={name} maxlength={16} placeholder='希望我们怎么称呼你？' placeholderClass='field-placeholder' onInput={event => setName(event.detail.value)} />
            </View>
          )}
          <View className='form-field'>
            <Text className='field-label'>手机号 / 邮箱</Text>
            <Input className='field-input' value={account} placeholder='输入你的账号' placeholderClass='field-placeholder' onInput={event => setAccount(event.detail.value)} />
          </View>
          <View className='form-field'>
            <Text className='field-label'>密码</Text>
            <Input className='field-input' password value={password} placeholder='至少 6 位字符' placeholderClass='field-placeholder' onInput={event => setPassword(event.detail.value)} />
          </View>
        </View>

        <Button className='primary-button auth-submit' onClick={submit}>{mode === 'login' ? '登录并继续学习' : '创建账号，开始学习'}<Text className='submit-arrow'>↗</Text></Button>
        <Text className='auth-privacy'>本地体验账号 · 数据仅保存在当前设备</Text>
        <View className='auth-switch-hint'>
          <Text>{mode === 'login' ? '第一次来到语流？' : '已经有账号了？'}</Text>
          <Text className='inline-link' onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? ' 创建账号' : ' 立即登录'}</Text>
        </View>
      </View>
    </View>
  )
}
