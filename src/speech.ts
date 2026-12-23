/** 用瀏覽器內建的語音唸出文字（不會連到外部服務） */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string) {
  if (!canSpeak) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'zh-TW'
  u.rate = 0.85
  const voice = synth.getVoices().find((v) => v.lang === 'zh-TW') ?? synth.getVoices().find((v) => v.lang.startsWith('zh'))
  if (voice) u.voice = voice
  synth.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
