import React, { useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import { assessmentApi } from '../lib/api'
import { useAuthStore } from '../stores/authStore'
import { AssessmentQuestion, QuizResult, SkillTest } from '../types'
import {
  Code2,
  Database,
  Monitor,
  Server,
  Brain,
  TrendingUp,
  Cpu,
  Zap,
  Shield,
  Cloud,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  Send,
  Award,
  Sparkles,
  RotateCcw,
} from 'lucide-react'

interface AssessmentPageProps {
  initialSkillId?: string | null
}

const ICON_MAP: Record<string, any> = {
  Code2,
  Database,
  Monitor,
  Server,
  Brain,
  TrendingUp,
  Cpu,
  Zap,
  Shield,
  Cloud,
}

const AssessmentPage: React.FC<AssessmentPageProps> = ({ initialSkillId }) => {
  const { refreshStudentAttributes } = useAuthStore()

  const [activeTab, setActiveTab] = useState<'skills' | 'coding'>('skills')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [skillsList, setSkillsList] = useState<SkillTest[]>([])

  // Quiz Taking State
  const [activeTest, setActiveTest] = useState<SkillTest | null>(null)
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([])
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [timeLeft, setTimeLeft] = useState(1200)
  const [quizSubmitting, setQuizSubmitting] = useState(false)
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null)

  // Two Phase Coding State
  const [selectedChallenge, setSelectedChallenge] = useState<any>(null)
  const [phase, setPhase] = useState<'phase1' | 'phase2'>('phase1')
  const [pseudocode, setPseudocode] = useState('')
  const [code, setCode] = useState('')
  const [codeOutput, setCodeOutput] = useState('')
  const [isRunningCode, setIsRunningCode] = useState(false)
  const [isSubmittingCode, setIsSubmittingCode] = useState(false)
  const [tabSwitches, setTabSwitches] = useState(0)
  const [integrityScore, setIntegrityScore] = useState(100)
  const [twoPhaseResult, setTwoPhaseResult] = useState<any>(null)

  const loadSkills = async () => {
    try {
      const data = await assessmentApi.listSkills()
      setSkillsList(data)

      if (initialSkillId) {
        const match = data.find(
          (s: SkillTest) =>
            s.id === initialSkillId ||
            s.skill_tag.toLowerCase() === initialSkillId.toLowerCase()
        )
        if (match) {
          handleStartTest(match)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }

  const loadChallenges = async () => {
    try {
      const list = await assessmentApi.listChallenges()
      if (list.length > 0) {
        setSelectedChallenge(list[0])
        setCode(list[0].starter_code || '')
      }
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadSkills()
    loadChallenges()
  }, [])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches((prev) => {
          const updated = prev + 1
          setIntegrityScore(Math.max(0, 100 - updated * 15))
          return updated
        })
      }
    }

    window.addEventListener('visibilitychange', handleVisibilityChange)
    return () => window.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [])

  useEffect(() => {
    if (!activeTest || quizResult) return
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleSubmitQuiz()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [activeTest, quizResult, answers])

  const handleStartTest = async (test: SkillTest) => {
    try {
      const qs = await assessmentApi.getQuestions(test.id)
      setActiveTest(test)
      setQuestions(qs)
      setCurrentQuestionIdx(0)
      setAnswers({})
      setTimeLeft(test.duration_mins * 60)
      setQuizResult(null)
    } catch (e) {
      alert('Could not start assessment.')
    }
  }

  const handleSelectOption = (questionId: number, optionIdx: number) => {
    setAnswers({ ...answers, [questionId]: optionIdx })
  }

  const handleSubmitQuiz = async () => {
    if (!activeTest) return
    setQuizSubmitting(true)
    try {
      const result = await assessmentApi.submitQuiz(activeTest.id, {
        answers,
        time_taken_seconds: activeTest.duration_mins * 60 - timeLeft,
      })
      setQuizResult(result)
      await refreshStudentAttributes()
      await loadSkills()
    } catch (e) {
      alert('Failed to submit assessment.')
    } finally {
      setQuizSubmitting(false)
    }
  }

  const handleRunPythonCode = async () => {
    if (!selectedChallenge) return
    setIsRunningCode(true)
    try {
      const res = await assessmentApi.runCode(selectedChallenge.id, {
        code,
        language: 'python',
      })
      setCodeOutput(res.output)
    } catch (e: any) {
      setCodeOutput(e.response?.data?.detail || 'Execution error.')
    } finally {
      setIsRunningCode(false)
    }
  }

  const handleSubmitTwoPhase = async () => {
    if (!selectedChallenge) return
    setIsSubmittingCode(true)
    try {
      const res = await assessmentApi.submitTwoPhase(selectedChallenge.id, {
        phase1_pseudocode: pseudocode,
        phase2_code: code,
        tab_switch_count: tabSwitches,
      })
      setTwoPhaseResult(res)
    } catch (e) {
      alert('Submission failed.')
    } finally {
      setIsSubmittingCode(false)
    }
  }

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const categories = [
    'All',
    'Core CS',
    'Software Engineering',
    'Programming Languages',
    'Artificial Intelligence',
    'Hardware & Systems',
    'Infrastructure & Security',
  ]
  const filteredSkills =
    selectedCategory === 'All'
      ? skillsList
      : skillsList.filter((s) =>
          s.category.toLowerCase().includes(selectedCategory.toLowerCase())
        )

  if (activeTest && !quizResult) {
    const currentQ = questions[currentQuestionIdx]
    const answeredCount = Object.keys(answers).length
    const progressPct =
      questions.length > 0 ? (answeredCount / questions.length) * 100 : 0

    return (
      <div>
        <div
          className="card-surface"
          style={{
            padding: '1.25rem 2rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '4px',
                  backgroundColor: `${activeTest.color}20`,
                  color: activeTest.color,
                  fontWeight: 700,
                }}
              >
                {activeTest.skill_tag}
              </span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {activeTest.title}
              </h2>
            </div>
            <p
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-secondary)',
                marginTop: '0.2rem',
              }}
            >
              Skill Verification Exam • Answer {questions.length} questions for
              Beginner (50%+), Intermediate (70%+), or Expert (85%+)
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                borderRadius: '8px',
                backgroundColor:
                  timeLeft < 300
                    ? 'rgba(239, 68, 68, 0.15)'
                    : 'var(--bg-base)',
                border: '1px solid var(--border-surface)',
                color: timeLeft < 300 ? '#EF4444' : 'var(--text-primary)',
              }}
            >
              <Clock style={{ width: '18px', height: '18px' }} />
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                }}
              >
                {formatTimer(timeLeft)}
              </span>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={handleSubmitQuiz}
              disabled={quizSubmitting}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Send style={{ width: '16px', height: '16px' }} />
              {quizSubmitting ? 'Evaluating...' : 'Submit Assessment'}
            </button>
          </div>
        </div>

        <div
          style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '3px',
            marginBottom: '1.5rem',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor: 'var(--accent-primary)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 280px',
            gap: '1.5rem',
          }}
        >
          <div
            className="card-surface"
            style={{ padding: '2rem', borderRadius: '14px' }}
          >
            {currentQ ? (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '1rem',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'var(--accent-primary)',
                    }}
                  >
                    QUESTION {currentQuestionIdx + 1} OF {questions.length}
                  </span>
                  <span
                    style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}
                  >
                    Difficulty: {currentQ.difficulty || 'Medium'}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: '1.15rem',
                    lineHeight: 1.6,
                    marginBottom: '1.5rem',
                    fontWeight: 600,
                  }}
                >
                  {currentQ.question}
                </h3>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    marginBottom: '2rem',
                  }}
                >
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = answers[currentQ.id] === idx
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(currentQ.id, idx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          padding: '1rem 1.25rem',
                          borderRadius: '10px',
                          border: isSelected
                            ? '2px solid var(--accent-primary)'
                            : '1px solid var(--border-surface)',
                          backgroundColor: isSelected
                            ? 'rgba(139, 92, 246, 0.12)'
                            : 'var(--bg-base)',
                          color: isSelected
                            ? 'var(--text-primary)'
                            : 'var(--text-secondary)',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            border: isSelected
                              ? '2px solid var(--accent-primary)'
                              : '1px solid var(--border-surface)',
                            backgroundColor: isSelected
                              ? 'var(--accent-primary)'
                              : 'transparent',
                            color: isSelected ? 'white' : 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {String.fromCharCode(65 + idx)}
                        </div>
                        <span style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>
                          {opt}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() =>
                      setCurrentQuestionIdx(
                        Math.max(0, currentQuestionIdx - 1)
                      )
                    }
                    disabled={currentQuestionIdx === 0}
                  >
                    ← Previous
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      if (currentQuestionIdx < questions.length - 1) {
                        setCurrentQuestionIdx(currentQuestionIdx + 1)
                      } else {
                        handleSubmitQuiz()
                      }
                    }}
                  >
                    {currentQuestionIdx < questions.length - 1
                      ? 'Next Question →'
                      : 'Finish & Submit'}
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div
            className="card-surface"
            style={{
              padding: '1.5rem',
              borderRadius: '14px',
              height: 'fit-content',
            }}
          >
            <h4
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                marginBottom: '1rem',
              }}
            >
              Question Palette
            </h4>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '0.5rem',
                marginBottom: '1.5rem',
              }}
            >
              {questions.map((q, i) => {
                const isAnswered = answers[q.id] !== undefined
                const isCurrent = currentQuestionIdx === i
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentQuestionIdx(i)}
                    style={{
                      height: '40px',
                      borderRadius: '8px',
                      border: isCurrent
                        ? '2px solid var(--accent-primary)'
                        : '1px solid var(--border-surface)',
                      backgroundColor: isAnswered
                        ? 'rgba(16, 185, 129, 0.2)'
                        : 'var(--bg-base)',
                      color: isAnswered
                        ? '#10B981'
                        : isCurrent
                        ? 'var(--accent-primary)'
                        : 'var(--text-secondary)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {i + 1}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveTest(null)}
              style={{ width: '100%', fontSize: '0.8rem' }}
            >
              Exit Test
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (quizResult) {
    const isExpert = quizResult.verified_level === 'EXPERT'
    const isIntermediate = quizResult.verified_level === 'INTERMEDIATE'

    return (
      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        <div
          className="card-surface"
          style={{
            padding: '2.5rem',
            borderRadius: '16px',
            marginBottom: '2rem',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: quizResult.verified_level
                ? 'rgba(16, 185, 129, 0.15)'
                : 'rgba(239, 68, 68, 0.15)',
              color: quizResult.verified_level ? '#10B981' : '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.25rem',
            }}
          >
            {quizResult.verified_level ? (
              <Award style={{ width: '42px', height: '42px' }} />
            ) : (
              <AlertTriangle style={{ width: '42px', height: '42px' }} />
            )}
          </div>

          <h2
            style={{
              fontSize: '2rem',
              fontWeight: 800,
              marginBottom: '0.5rem',
            }}
          >
            {quizResult.verified_level
              ? `${quizResult.skill_tag} Verified!`
              : 'Assessment Completed'}
          </h2>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '1rem',
              maxWidth: '550px',
              margin: '0 auto 1.5rem',
            }}
          >
            {quizResult.feedback}
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '2rem',
              marginBottom: '2rem',
            }}
          >
            <div
              style={{
                padding: '1rem 1.5rem',
                backgroundColor: 'var(--bg-base)',
                borderRadius: '10px',
                border: '1px solid var(--border-surface)',
              }}
            >
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Score
              </p>
              <p
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: 'var(--accent-primary)',
                }}
              >
                {quizResult.score} / {quizResult.total_questions}
              </p>
            </div>
            <div
              style={{
                padding: '1rem 1.5rem',
                backgroundColor: 'var(--bg-base)',
                borderRadius: '10px',
                border: '1px solid var(--border-surface)',
              }}
            >
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Accuracy
              </p>
              <p
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: '#06B6D4',
                }}
              >
                {quizResult.percentage}%
              </p>
            </div>
            <div
              style={{
                padding: '1rem 1.5rem',
                backgroundColor: 'var(--bg-base)',
                borderRadius: '10px',
                border: '1px solid var(--border-surface)',
              }}
            >
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Verified Tier
              </p>
              <p
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: isExpert
                    ? '#F59E0B'
                    : isIntermediate
                    ? '#8B5CF6'
                    : '#10B981',
                  marginTop: '0.35rem',
                }}
              >
                {quizResult.verified_level || 'Not Verified'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setQuizResult(null)
                setActiveTest(null)
              }}
            >
              Back to Skill Catalog
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                if (activeTest) handleStartTest(activeTest)
              }}
            >
              <RotateCcw
                style={{
                  width: '15px',
                  height: '15px',
                  marginRight: '0.4rem',
                }}
              />
              Reattempt Test
            </button>
          </div>
        </div>

        <h3
          style={{
            fontSize: '1.35rem',
            fontWeight: 700,
            marginBottom: '1rem',
          }}
        >
          Question Review & Explanations
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {quizResult.explanations.map((exp, idx) => (
            <div
              key={idx}
              className="card-surface"
              style={{
                padding: '1.25rem 1.5rem',
                borderRadius: '10px',
                borderLeft: exp.is_correct
                  ? '4px solid #10B981'
                  : '4px solid #EF4444',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.5rem',
                }}
              >
                {exp.is_correct ? (
                  <CheckCircle2
                    style={{ width: '18px', height: '18px', color: '#10B981' }}
                  />
                ) : (
                  <XCircle
                    style={{ width: '18px', height: '18px', color: '#EF4444' }}
                  />
                )}
                <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  Question {idx + 1}: {exp.question}
                </h4>
              </div>
              <p
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  marginTop: '0.35rem',
                }}
              >
                <strong>Explanation:</strong> {exp.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            Skills & Assessments Hub
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Take calibrated tests to verify skill tiers: Beginner (50%+),
            Intermediate (70%+), Expert (85%+)
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            backgroundColor: 'var(--bg-surface)',
            padding: '0.25rem',
            borderRadius: '8px',
            border: '1px solid var(--border-surface)',
          }}
        >
          <button
            type="button"
            className={activeTab === 'skills' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('skills')}
            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
          >
            Skill Tests ({skillsList.length})
          </button>
          <button
            type="button"
            className={activeTab === 'coding' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setActiveTab('coding')}
            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
          >
            Two-Phase Coding Challenge
          </button>
        </div>
      </div>

      {activeTab === 'skills' ? (
        <div>
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              overflowX: 'auto',
              paddingBottom: '0.5rem',
              marginBottom: '1.5rem',
            }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '9999px',
                  border:
                    selectedCategory === cat
                      ? '1px solid var(--accent-primary)'
                      : '1px solid var(--border-surface)',
                  backgroundColor:
                    selectedCategory === cat
                      ? 'rgba(139, 92, 246, 0.15)'
                      : 'var(--bg-surface)',
                  color:
                    selectedCategory === cat
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '1.25rem',
            }}
          >
            {filteredSkills.map((test) => {
              const IconComp = ICON_MAP[test.icon] || Code2
              const hasBadge = !!test.user_verified_level

              return (
                <div
                  key={test.id}
                  className="card-surface"
                  style={{
                    padding: '1.5rem',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '1rem',
                      }}
                    >
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '10px',
                          backgroundColor: `${test.color}20`,
                          color: test.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <IconComp style={{ width: '24px', height: '24px' }} />
                      </div>

                      {hasBadge ? (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.65rem',
                            borderRadius: '9999px',
                            fontWeight: 700,
                            backgroundColor:
                              test.user_verified_level === 'EXPERT'
                                ? 'rgba(245, 158, 11, 0.15)'
                                : test.user_verified_level === 'INTERMEDIATE'
                                ? 'rgba(139, 92, 246, 0.15)'
                                : 'rgba(16, 185, 129, 0.15)',
                            color:
                              test.user_verified_level === 'EXPERT'
                                ? '#F59E0B'
                                : test.user_verified_level === 'INTERMEDIATE'
                                ? '#8B5CF6'
                                : '#10B981',
                            border: `1px solid ${
                              test.user_verified_level === 'EXPERT'
                                ? 'rgba(245, 158, 11, 0.4)'
                                : test.user_verified_level === 'INTERMEDIATE'
                                ? 'rgba(139, 92, 246, 0.4)'
                                : 'rgba(16, 185, 129, 0.4)'
                            }`,
                          }}
                        >
                          ★ Verified: {test.user_verified_level}
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            backgroundColor: 'var(--bg-base)',
                          }}
                        >
                          Unverified
                        </span>
                      )}
                    </div>

                    <h3
                      style={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        marginBottom: '0.35rem',
                      }}
                    >
                      {test.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.5,
                        marginBottom: '1.25rem',
                      }}
                    >
                      {test.description}
                    </p>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '1rem',
                        fontSize: '0.78rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '1.25rem',
                        borderTop: '1px solid var(--border-surface)',
                        paddingTop: '0.75rem',
                      }}
                    >
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <Clock style={{ width: '14px', height: '14px' }} />{' '}
                        {test.duration_mins} mins
                      </span>
                      <span>•</span>
                      <span>{test.questions_count} MCQs</span>
                    </div>

                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleStartTest(test)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        fontSize: '0.875rem',
                      }}
                    >
                      {hasBadge
                        ? 'Level Up Assessment →'
                        : 'Start Verification Test →'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              className={phase === 'phase1' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setPhase('phase1')}
            >
              Phase 1: Pseudocode & Logic
            </button>
            <button
              type="button"
              className={phase === 'phase2' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setPhase('phase2')}
            >
              Phase 2: Live Python Code
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) 320px',
              gap: '1.5rem',
            }}
          >
            <div>
              {phase === 'phase1' ? (
                <div
                  className="card-surface"
                  style={{ padding: '1.5rem', borderRadius: '12px' }}
                >
                  <h3
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      marginBottom: '0.5rem',
                    }}
                  >
                    Phase 1: Algorithm & Pseudocode Design
                  </h3>
                  <p
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '1rem',
                    }}
                  >
                    Outline your time/space complexity and step-by-step logic.
                  </p>

                  <Editor
                    height="380px"
                    language="plaintext"
                    theme="vs-dark"
                    value={pseudocode}
                    onChange={(val) => setPseudocode(val || '')}
                    options={{ fontSize: 14, minimap: { enabled: false } }}
                  />

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setPhase('phase2')}
                    style={{ marginTop: '1rem' }}
                  >
                    Proceed to Phase 2 (Code Editor) →
                  </button>
                </div>
              ) : (
                <div
                  className="card-surface"
                  style={{ padding: '1.5rem', borderRadius: '12px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                      Phase 2: Python Code Editor
                    </h3>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleRunPythonCode}
                      disabled={isRunningCode}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                      }}
                    >
                      <Play style={{ width: '16px', height: '16px' }} />
                      {isRunningCode ? 'Running...' : 'Run Code'}
                    </button>
                  </div>

                  <Editor
                    height="380px"
                    language="python"
                    theme="vs-dark"
                    value={code}
                    onChange={(val) => setCode(val || '')}
                    options={{ fontSize: 14, minimap: { enabled: false } }}
                  />
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
            >
              <div
                className="card-surface"
                style={{ padding: '1.25rem', borderRadius: '12px' }}
              >
                <h4
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    marginBottom: '0.5rem',
                  }}
                >
                  Terminal Output
                </h4>
                <pre
                  style={{
                    backgroundColor: 'var(--bg-base)',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    minHeight: '120px',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    fontFamily: 'monospace',
                    color: '#10B981',
                  }}
                >
                  {codeOutput || 'Click "Run Code" to test execution'}
                </pre>
              </div>

              <div
                className="card-surface"
                style={{ padding: '1.25rem', borderRadius: '12px' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Shield
                    style={{
                      width: '20px',
                      height: '20px',
                      color: integrityScore >= 75 ? '#10B981' : '#EF4444',
                    }}
                  />
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                    Proctoring Monitor
                  </h4>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.85rem',
                    marginBottom: '0.4rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Tab Switches:
                  </span>
                  <strong
                    style={{
                      color:
                        tabSwitches > 2 ? '#EF4444' : 'var(--text-primary)',
                    }}
                  >
                    {tabSwitches} / 3 strikes
                  </strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.85rem',
                    marginBottom: '0.5rem',
                  }}
                >
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Integrity Score:
                  </span>
                  <strong
                    style={{
                      color: integrityScore >= 75 ? '#10B981' : '#EF4444',
                    }}
                  >
                    {integrityScore}%
                  </strong>
                </div>
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={handleSubmitTwoPhase}
                disabled={isSubmittingCode}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                }}
              >
                <Send style={{ width: '16px', height: '16px' }} />
                {isSubmittingCode ? 'Submitting...' : 'Submit Solution'}
              </button>

              {twoPhaseResult && (
                <div
                  style={{
                    padding: '0.85rem',
                    backgroundColor: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '8px',
                    color: '#10B981',
                    fontSize: '0.85rem',
                  }}
                >
                  ✓ {twoPhaseResult.message}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AssessmentPage
