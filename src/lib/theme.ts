/**
 * 深淺色的唯一依據是 <html data-theme>，React 不保存狀態，
 * 所以重新整理、熱更新或換頁都不會把偏好蓋掉。
 */
export const THEME_KEY = 'theme'

/** 放在 <head>，在第一次繪製前套用偏好；之後跟著系統與其他分頁更新。 */
export const themeScript = `(function(){var d=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)');function a(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}d.dataset.theme=t==='dark'||t==='light'?t:m.matches?'dark':'light'}a();m.addEventListener('change',a);addEventListener('storage',a);try{if(sessionStorage.getItem('motion')==='paused')d.dataset.motion='paused';if(sessionStorage.getItem('hao-title'))d.dataset.seen='1'}catch(e){}})()`

export function toggleTheme() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = next
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    // 私密模式等情況無法儲存時，仍然切換目前頁面。
  }
}
