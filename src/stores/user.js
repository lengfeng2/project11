import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || '{}'))

  function login(username, password) {
    return new Promise((resolve, reject) => {
      if (username === 'admin' && password === '123456') {
        const mockToken = 'mock-token-' + Date.now()
        const mockUserInfo = {
          id: 1,
          username: 'admin',
          nickname: '管理员',
          avatar: '',
          role: 'admin'
        }
        token.value = mockToken
        userInfo.value = mockUserInfo
        localStorage.setItem('token', mockToken)
        localStorage.setItem('userInfo', JSON.stringify(mockUserInfo))
        resolve(mockUserInfo)
      } else {
        reject(new Error('用户名或密码错误'))
      }
    })
  }

  function logout() {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return {
    token,
    userInfo,
    login,
    logout
  }
})
