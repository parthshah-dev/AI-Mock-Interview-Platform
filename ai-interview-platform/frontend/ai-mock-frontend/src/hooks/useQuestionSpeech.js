import { useState, useEffect, useRef, useCallback } from 'react'

export function useQuestionSpeech({
  questionText = '',
  questionId = '',
  disabled = false,
  autoPlay = true,
} = {}) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window

  const [voiceEnabled, setVoiceEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('prepbuddy_voice_enabled')
      return saved !== 'false'
    }
    return true
  })

  const [status, setStatus] = useState(() => {
    if (!isSupported) return 'UNSUPPORTED'
    if (typeof window !== 'undefined' && localStorage.getItem('prepbuddy_voice_enabled') === 'false') {
      return 'DISABLED'
    }
    return 'READY'
  })

  const [voices, setVoices] = useState(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const list = window.speechSynthesis.getVoices()
      if (list && list.length > 0) return list
    }
    return []
  })

  const [voicesLoaded, setVoicesLoaded] = useState(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const list = window.speechSynthesis.getVoices()
      return Boolean(list && list.length > 0)
    }
    return false
  })

  const currentUtteranceRef = useRef(null)
  const spokenQuestionIdsRef = useRef(new Set())
  const pendingSpeechRef = useRef(null)
  const isSpeakingRef = useRef(false)

  const pickVoice = useCallback((voiceList) => {
    if (!voiceList || voiceList.length === 0) return null
    const englishVoices = voiceList.filter(
      (v) =>
        v.lang &&
        (v.lang.startsWith('en') ||
          v.lang.includes('US') ||
          v.lang.includes('GB') ||
          v.lang.includes('en-'))
    )
    const premium = englishVoices.find((v) =>
      /Google|Natural|Samantha|Daniel|Karen|Moira|Victoria|Alex|Jenny|Guy/i.test(v.name)
    )
    if (premium) return premium
    const defaultEn = englishVoices.find((v) => v.default)
    if (defaultEn) return defaultEn
    if (englishVoices.length > 0) return englishVoices[0]
    return voiceList[0]
  }, [])

  useEffect(() => {
    if (!isSupported) return

    const handleVoicesChanged = () => {
      const list = window.speechSynthesis.getVoices()
      if (list && list.length > 0) {
        setVoices(list)
        setVoicesLoaded(true)
      }
    }

    handleVoicesChanged()
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged

    const fallbackTimer = setTimeout(() => {
      setVoicesLoaded(true)
    }, 200)

    return () => {
      clearTimeout(fallbackTimer)
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [isSupported])

  const speakUtterance = useCallback(
    (text, targetId = null) => {
      if (!isSupported || !text || !voiceEnabled) return

      try {
        window.speechSynthesis.cancel()

        const utterance = new SpeechSynthesisUtterance(text)
        currentUtteranceRef.current = utterance
        if (typeof window !== 'undefined') {
          window.__activeInterviewUtterance = utterance
        }

        const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices()
        const voice = pickVoice(availableVoices)
        if (voice) {
          utterance.voice = voice
          utterance.lang = voice.lang || 'en-US'
        } else {
          utterance.lang = 'en-US'
        }
        utterance.rate = 0.95
        utterance.pitch = 1.0
        utterance.volume = 1.0

        utterance.onstart = () => {
          isSpeakingRef.current = true
          setStatus('SPEAKING')
          if (targetId) {
            spokenQuestionIdsRef.current.add(targetId)
          }
          pendingSpeechRef.current = null
        }

        utterance.onend = () => {
          isSpeakingRef.current = false
          currentUtteranceRef.current = null
          if (typeof window !== 'undefined') {
            window.__activeInterviewUtterance = null
          }
          setStatus('SPOKEN')
        }

        utterance.onpause = () => {
          setStatus('PAUSED')
        }

        utterance.onresume = () => {
          setStatus('SPEAKING')
        }

        utterance.onerror = (e) => {
          isSpeakingRef.current = false
          currentUtteranceRef.current = null
          if (typeof window !== 'undefined') {
            window.__activeInterviewUtterance = null
          }
          if (e.error === 'not-allowed') {
            setStatus('BLOCKED')
            if (targetId) {
              spokenQuestionIdsRef.current.delete(targetId)
              pendingSpeechRef.current = { text, targetId }
            }
          } else if (e.error === 'interrupted' || e.error === 'canceled') {
            setStatus((prev) => (prev === 'SPEAKING' ? 'READY' : prev))
          } else {
            setStatus('ERROR')
          }
        }

        window.speechSynthesis.speak(utterance)

        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume()
        }
      } catch {
        setStatus('ERROR')
      }
    },
    [isSupported, voices, pickVoice, voiceEnabled]
  )

  useEffect(() => {
    const handleUserInteraction = () => {
      if (pendingSpeechRef.current && !isSpeakingRef.current) {
        const item = pendingSpeechRef.current
        pendingSpeechRef.current = null
        speakUtterance(item.text, item.targetId)
      }
    }

    window.addEventListener('pointerdown', handleUserInteraction, { capture: true })
    window.addEventListener('keydown', handleUserInteraction, { capture: true })

    return () => {
      window.removeEventListener('pointerdown', handleUserInteraction, { capture: true })
      window.removeEventListener('keydown', handleUserInteraction, { capture: true })
    }
  }, [speakUtterance])

  useEffect(() => {
    if (!isSupported) {
      setStatus('UNSUPPORTED')
      return
    }

    if (!voiceEnabled) {
      setStatus('DISABLED')
      return
    }

    if (disabled || !questionText || !questionId) {
      return
    }

    if (spokenQuestionIdsRef.current.has(questionId)) {
      return
    }

    if (!voicesLoaded && voices.length === 0) {
      pendingSpeechRef.current = { text: questionText, targetId: questionId }
      return
    }

    if (autoPlay) {
      pendingSpeechRef.current = { text: questionText, targetId: questionId }
      speakUtterance(questionText, questionId)
    } else {
      setStatus('READY')
    }
  }, [questionId, questionText, autoPlay, disabled, isSupported, speakUtterance, voiceEnabled, voicesLoaded, voices.length])

  useEffect(() => {
    if (disabled && isSupported) {
      window.speechSynthesis.cancel()
      currentUtteranceRef.current = null
      isSpeakingRef.current = false
      if (questionId && status !== 'SPOKEN') {
        spokenQuestionIdsRef.current.delete(questionId)
      }
    }
  }, [disabled, isSupported, questionId, status])

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel()
        currentUtteranceRef.current = null
        isSpeakingRef.current = false
      }
    }
  }, [isSupported])

  const play = useCallback(() => {
    if (!isSupported || !questionText) return
    if (!voiceEnabled) {
      setVoiceEnabled(true)
      if (typeof window !== 'undefined') {
        localStorage.setItem('prepbuddy_voice_enabled', 'true')
      }
    }
    pendingSpeechRef.current = null
    speakUtterance(questionText, questionId)
  }, [isSupported, questionText, questionId, speakUtterance, voiceEnabled])

  const pause = useCallback(() => {
    if (!isSupported) return
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause()
      setStatus('PAUSED')
    }
  }, [isSupported])

  const resume = useCallback(() => {
    if (!isSupported) return
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setStatus('SPEAKING')
    } else {
      play()
    }
  }, [isSupported, play])

  const stop = useCallback(() => {
    if (!isSupported) return
    window.speechSynthesis.cancel()
    currentUtteranceRef.current = null
    pendingSpeechRef.current = null
    isSpeakingRef.current = false
    setStatus('SPOKEN')
  }, [isSupported])

  const enableVoice = useCallback(() => {
    setVoiceEnabled(true)
    if (typeof window !== 'undefined') {
      localStorage.setItem('prepbuddy_voice_enabled', 'true')
    }
    if (questionText) {
      pendingSpeechRef.current = null
      speakUtterance(questionText, questionId)
    }
  }, [questionText, questionId, speakUtterance])

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev
      if (typeof window !== 'undefined') {
        localStorage.setItem('prepbuddy_voice_enabled', String(next))
      }
      if (!next) {
        if (isSupported) {
          window.speechSynthesis.cancel()
        }
        currentUtteranceRef.current = null
        pendingSpeechRef.current = null
        isSpeakingRef.current = false
        setStatus('DISABLED')
      } else {
        setStatus('READY')
        if (questionText) {
          speakUtterance(questionText, questionId)
        }
      }
      return next
    })
  }, [isSupported, questionText, questionId, speakUtterance])

  return {
    status,
    voiceEnabled,
    isSpeaking: status === 'SPEAKING',
    isPaused: status === 'PAUSED',
    isBlocked: status === 'BLOCKED',
    isSpoken: status === 'SPOKEN',
    isUnsupported: status === 'UNSUPPORTED',
    isReady: status === 'READY',
    isDisabled: !voiceEnabled,
    play,
    pause,
    resume,
    stop,
    enableVoice,
    toggleVoice,
    voices,
  }
}
