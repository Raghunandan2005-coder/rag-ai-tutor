import { useState, useRef, useEffect } from 'react'
import './App.css'

const BASE_URL = 'http://127.0.0.1:8000'
const BACKEND_URL = BASE_URL + '/run'
const CREATE_SESSION_URL =
  BASE_URL + '/apps/AITutor/users/user1/sessions'

const APP_NAME = 'AITutor'
const USER_ID = 'user1'

const suggestionList = [
  'Explain this chapter in simple words',
  'Summarize the key points from my study material',
  'Give me a quick revision of the topic',
  'What should I focus on in this lesson?',
]

const learningModules = [
  {
    title: 'Concept Builder',
    icon: '🧠',
    accent: 'purple',
    text: 'Clear explanations for difficult topics.',
  },
  {
    title: 'Smart Quiz',
    icon: '✅',
    accent: 'green',
    text: 'Practice and check what you understand.',
  },
  {
    title: 'Voice Input',
    icon: '🎤',
    accent: 'blue',
    text: 'Ask questions using your voice.',
  },
]

function extractTextFromResponse(data) {
  console.log('Full response:', JSON.stringify(data, null, 2))

  if (Array.isArray(data)) {
    console.log('Response is an array with length:', data.length)

    for (let i = data.length - 1; i >= 0; i--) {
      const item = data[i]

      if (item?.output?.text) {
        return item.output.text
      }

      if (item?.output && typeof item.output === 'string') {
        return item.output
      }

      if (typeof item === 'string') {
        return item
      }

      if (item?.text) {
        return item.text
      }

      if (
        item?.content?.parts &&
        Array.isArray(item.content.parts)
      ) {
        const text = item.content.parts
          .map((part) => part.text || '')
          .join('')

        if (text) {
          return text
        }
      }
    }
  }

  if (data?.events && Array.isArray(data.events)) {
    for (let i = data.events.length - 1; i >= 0; i--) {
      const event = data.events[i]

      if (event?.output?.text) {
        return event.output.text
      }

      if (event?.output) {
        if (typeof event.output === 'string') {
          return event.output
        }

        if (event.output.text) {
          return event.output.text
        }
      }

      if (
        event?.content?.parts &&
        Array.isArray(event.content.parts)
      ) {
        const text = event.content.parts
          .map((part) => part.text || '')
          .join('')

        if (text) {
          return text
        }
      }
    }
  }

  if (data?.output?.text) {
    return data.output.text
  }

  if (data?.output) {
    if (typeof data.output === 'string') {
      return data.output
    }

    if (data.output.text) {
      return data.output.text
    }
  }

  const textFromContent =
    data?.content?.parts
      ?.map((part) => part.text || '')
      .join('')

  if (textFromContent) {
    return textFromContent
  }

  const textFromResult =
    data?.result?.content?.parts
      ?.map((part) => part.text || '')
      .join('')

  if (textFromResult) {
    return textFromResult
  }

  const textFromOutput =
    data?.output?.text || data?.text

  if (textFromOutput) {
    return textFromOutput
  }

  console.warn(
    'Could not extract text from response.',
    data
  )

  return 'No response returned by the backend.'
}

function generateSessionId() {
  return `session_${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 8)}`
}

async function createSession() {
  let sessionId = generateSessionId()

  console.log(
    'Creating ADK session:',
    sessionId
  )

  try {
    const response = await fetch(
      CREATE_SESSION_URL,
      {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
        }),
      }
    )

    if (response.status === 409) {
      console.warn(
        'Session collision detected. Generating another session ID.'
      )

      sessionId = generateSessionId()

      const retryResponse = await fetch(
        CREATE_SESSION_URL,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId,
          }),
        }
      )

      if (!retryResponse.ok) {
        const errorText =
          await retryResponse.text()

        throw new Error(
          `Session creation failed: ${retryResponse.status} ${errorText}`
        )
      }

      const retryData =
        await retryResponse.json()

      console.log(
        'Session created after retry:',
        retryData
      )

      return retryData.id || sessionId
    }

    if (!response.ok) {
      const errorText =
        await response.text()

      throw new Error(
        `Session creation failed: ${response.status} ${errorText}`
      )
    }

    const data =
      await response.json()

    console.log(
      'Session created successfully:',
      data
    )

    return data.id || sessionId
  } catch (error) {
    console.error(
      'CREATE SESSION ERROR:',
      error
    )

    throw error
  }
}

function ChatMessage({ message }) {
  const isUser =
    message.role === 'user'

  return (
    <div
      className={`chat-message ${
        isUser
          ? 'user'
          : 'assistant'
      }`}
    >
      <div className="message-avatar">
        {isUser ? '👤' : '🎧'}
      </div>

      <div className="message-content">
        <div className="message-text">
          {message.text}
        </div>
      </div>
    </div>
  )
}

function ChatHistory({ messages }) {
  const messagesEndRef =
    useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages])

  return (
    <div className="chat-history">
      {messages.length === 0 ? (
        <div className="empty-chat">
          <p>
            Start a conversation with your AI Tutor! 🎧
          </p>

          <p>
            Ask any question about your study material.
          </p>
        </div>
      ) : (
        <>
          {messages.map(
            (message, index) => (
              <ChatMessage
                key={index}
                message={message}
              />
            )
          )}

          <div ref={messagesEndRef} />
        </>
      )}
    </div>
  )
}

function ChatInput({
  onSendMessage,
  loading,
  messages,
}) {
  const [question, setQuestion] =
    useState('')

  const [isListening, setIsListening] =
    useState(false)

  async function handleSendMessage() {
    if (!question.trim()) {
      return
    }

    const userMessage =
      question.trim()

    setQuestion('')

    await onSendMessage(
      userMessage
    )
  }

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      alert(
        'Speech recognition is not supported in this browser.'
      )

      return
    }

    const recognition =
      new SpeechRecognition()

    recognition.lang = 'en-US'
    recognition.interimResults = false

    recognition.onstart = () =>
      setIsListening(true)

    recognition.onend = () =>
      setIsListening(false)

    recognition.onerror = () =>
      setIsListening(false)

    recognition.onresult = (
      event
    ) => {
      const transcript =
        event.results[0][0]
          .transcript

      setQuestion(transcript)
    }

    recognition.start()
  }

  function handleKeyPress(e) {
    if (
      e.key === 'Enter' &&
      !loading &&
      question.trim()
    ) {
      handleSendMessage()
    }
  }

  return (
    <div className="chat-input-section">
      {messages.length === 0 && (
        <div className="quick-prompts">
          {suggestionList.map(
            (item) => (
              <button
                key={item}
                className="prompt-chip"
                onClick={() =>
                  setQuestion(item)
                }
                disabled={loading}
              >
                {item}
              </button>
            )
          )}
        </div>
      )}

      <div className="input-area">
        <input
          className="question-input"
          type="text"
          placeholder="Ask your question..."
          value={question}
          onChange={(e) =>
            setQuestion(e.target.value)
          }
          onKeyDown={handleKeyPress}
          disabled={loading}
        />

        <button
          className="voice-button"
          onClick={startVoiceInput}
          disabled={loading}
          aria-label="Use voice input"
        >
          {isListening
            ? '🎙️'
            : '🎤'}
        </button>

        <button
          className="send-button"
          onClick={handleSendMessage}
          disabled={
            loading ||
            !question.trim()
          }
        >
          {loading
            ? '⏳'
            : '➤'}
        </button>
      </div>
    </div>
  )
}

function App() {
  const [messages, setMessages] =
    useState([])

  const [loading, setLoading] =
    useState(false)

  const [sessionId, setSessionId] =
    useState(null)

  const [sessionLoading, setSessionLoading] =
    useState(true)

  const [sessionError, setSessionError] =
    useState(null)

  useEffect(() => {
    let mounted = true

    async function initializeSession() {
      try {
        setSessionLoading(true)
        setSessionError(null)

        const newSessionId =
          await createSession()

        if (mounted) {
          console.log(
            'Using session:',
            newSessionId
          )

          setSessionId(
            newSessionId
          )
        }
      } catch (error) {
        console.error(
          'Session initialization failed:',
          error
        )

        if (mounted) {
          setSessionError(
            'Unable to create an AI Tutor session. Please restart the frontend.'
          )
        }
      } finally {
        if (mounted) {
          setSessionLoading(false)
        }
      }
    }

    initializeSession()

    return () => {
      mounted = false
    }
  }, [])

  async function handleSendMessage(
    userMessage
  ) {
    if (!sessionId) {
      console.error(
        'No session ID available.'
      )

      const errorMessage = {
        role: 'assistant',
        text:
          'AI Tutor session is not ready yet. Please wait a moment and try again.',
      }

      setMessages((prev) => [
        ...prev,
        errorMessage,
      ])

      return
    }

    const newUserMessage = {
      role: 'user',
      text: userMessage,
    }

    setMessages((prev) => [
      ...prev,
      newUserMessage,
    ])

    setLoading(true)

    try {
      console.log(
        'Sending message using session:',
        sessionId
      )

      const response =
        await fetch(
          BACKEND_URL,
          {
            method: 'POST',

            headers: {
              'Content-Type':
                'application/json',
            },

            body: JSON.stringify({
              appName:
                APP_NAME,

              userId:
                USER_ID,

              sessionId:
                sessionId,

              newMessage: {
                parts: [
                  {
                    text:
                      userMessage,
                  },
                ],

                role:
                  'user',
              },

              streaming:
                false,
            }),
          }
        )

      if (!response.ok) {
        const errorText =
          await response.text()

        throw new Error(
          `Backend error ${response.status}: ${errorText}`
        )
      }

      const data =
        await response.json()

      console.log(
        'BACKEND RESPONSE:',
        data
      )

      const extractedText =
        extractTextFromResponse(
          data
        )

      const assistantMessage = {
        role: 'assistant',
        text: extractedText,
      }

      setMessages((prev) => [
        ...prev,
        assistantMessage,
      ])
    } catch (error) {
      console.error(
        'MESSAGE ERROR:',
        error
      )

      const errorMessage = {
        role: 'assistant',
        text:
          'Sorry, something went wrong while connecting to the backend. Please try again.',
      }

      setMessages((prev) => [
        ...prev,
        errorMessage,
      ])
    } finally {
      setLoading(false)
    }
  }

  if (sessionLoading) {
    return (
      <div className="app-shell">
        <div className="empty-chat">
          <h2>
            🎧 Starting AI Tutor...
          </h2>

          <p>
            Creating your learning session.
          </p>
        </div>
      </div>
    )
  }

  if (sessionError) {
    return (
      <div className="app-shell">
        <div className="empty-chat">
          <h2>
            ⚠️ AI Tutor session error
          </h2>

          <p>
            {sessionError}
          </p>

          <p>
            Check that your ADK backend is running on
            <strong> 127.0.0.1:8000</strong>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand-block">
          <div className="logo-badge">
            🎧
          </div>

          <div>
            <p className="eyebrow">
              Student learning companion
            </p>

            <h1>
              AI Tutor
            </h1>
          </div>
        </div>

        <div className="status-group">
          <span className="status-pill active">
            Voice Input
          </span>

          <span className="status-pill">
            RAG enabled
          </span>
        </div>
      </div>

      {messages.length === 0 && (
        <>
          <div className="hero-card">
            <div className="hero-copy">
              <p className="header-label">
                Welcome student
              </p>

              <h2>
                Learn faster with AI-powered explanations.
              </h2>

              <p className="subtitle">
                Ask anything from your study material
                and get simple, grounded answers.
              </p>
            </div>

            <div className="hero-metrics">
              <div className="metric-card purple">
                <strong>
                  24/7
                </strong>

                <span>
                  Study support
                </span>
              </div>

              <div className="metric-card green">
                <strong>
                  Voice
                </strong>

                <span>
                  Speech input
                </span>
              </div>

              <div className="metric-card blue">
                <strong>
                  Smart
                </strong>

                <span>
                  Course-aware
                </span>
              </div>
            </div>
          </div>

          <div className="module-grid">
            {learningModules.map(
              (module) => (
                <div
                  key={module.title}
                  className={`module-card ${module.accent}`}
                >
                  <span className="module-icon">
                    {module.icon}
                  </span>

                  <h3>
                    {module.title}
                  </h3>

                  <p>
                    {module.text}
                  </p>
                </div>
              )
            )}
          </div>
        </>
      )}

      {messages.length > 0 && (
        <ChatHistory
          messages={messages}
        />
      )}

      <ChatInput
        onSendMessage={
          handleSendMessage
        }
        loading={loading}
        messages={messages}
      />
    </div>
  )
}

export default App