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

  const [voices, setVoices] = useState([])
  const currentUtteranceRef = useRef(null)
  const spokenQuestionIdsRef = useRef(new Set())
  const userInteractedRef = useRef(false)
  const pendingTextRef = useRef(null)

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

    const updateVoices = () => {
      const list = window.speechSynthesis.getVoices()
      if (list && list.length > 0) {
        setVoices(list)
        if (pendingTextRef.current && status === 'READY') {
          const txt = pendingTextRef.current
          pendingTextRef.current = null
          speakUtterance(txt)
        }
      }
    }

    updateVoices()
    window.speechSynthesis.onvoiceschanged = updateVoices

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [isSupported, status])

  useEffect(() => {
    const handleInteraction = () => {
      userInteractedRef.current = true
    }
    window.addEventListener('pointerdown', handleInteraction, { capture: true, once: true })
    window.addEventListener('keydown', handleInteraction, { capture: true, once: true })
    return () => {
      window.removeEventListener('pointerdown', handleInteraction, { capture: true })
      window.removeEventListener('keydown', handleInteraction, { capture: true })
    }
  }, [])

  const speakUtterance = useCallback(
    (text) => {
      if (!isSupported || !text || !voiceEnabled) return

      try {
        window.speechSynthesis.cancel()

        const utterance = new SpeechSynthesisUtterance(text)
        currentUtteranceRef.current = utterance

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
          setStatus('SPEAKING')
        }

        utterance.onend = () => {
          currentUtteranceRef.current = null
          setStatus('SPOKEN')
        }

        utterance.onpause = () => {
          setStatus('PAUSED')
        }

        utterance.onresume = () => {
          setStatus('SPEAKING')
        }

        utterance.onerror = (e) => {
          currentUtteranceRef.current = null
          if (e.error === 'not-allowed') {
            setStatus('BLOCKED')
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

    if (autoPlay) {
      spokenQuestionIdsRef.current.add(questionId)
      const list = window.speechSynthesis.getVoices()
      if (list.length === 0 && voices.length === 0) {
        pendingTextRef.current = questionText
        speakUtterance(questionText)
      } else {
        speakUtterance(questionText)
      }
    } else {
      setStatus('READY')
    }
  }, [questionId, questionText, autoPlay, disabled, isSupported, speakUtterance, voiceEnabled, voices.length])

  useEffect(() => {
    if (disabled && isSupported) {
      window.speechSynthesis.cancel()
      currentUtteranceRef.current = null
    }
  }, [disabled, isSupported])

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel()
        currentUtteranceRef.current = null
      }
    }
  }, [isSupported])

  const play = useCallback(() => {
    if (!isSupported || !questionText) return
    userInteractedRef.current = true
    spokenQuestionIdsRef.current.add(questionId)
    if (!voiceEnabled) {
      setVoiceEnabled(true)
      if (typeof window !== 'undefined') {
        localStorage.setItem('prepbuddy_voice_enabled', 'true')
      }
    }
    speakUtterance(questionText)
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
    setStatus((prev) => (prev === 'SPEAKING' || prev === 'PAUSED' ? 'SPOKEN' : prev))
  }, [isSupported])

  const enableVoice = useCallback(() => {
    userInteractedRef.current = true
    setVoiceEnabled(true)
    if (typeof window !== 'undefined') {
      localStorage.setItem('prepbuddy_voice_enabled', 'true')
    }
    if (questionText) {
      spokenQuestionIdsRef.current.add(questionId)
      speakUtterance(questionText)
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
        setStatus('DISABLED')
      } else {
        setStatus('READY')
        if (questionText) {
          spokenQuestionIdsRef.current.add(questionId)
          setTimeout(() => {
            speakUtterance(questionText)
          }, 50)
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
