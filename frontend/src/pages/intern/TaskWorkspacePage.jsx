import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import {
  commitAndPush,
  ensureRepoForCareerTrack,
  getAssignedTasks,
  getRepoState,
  getWorkspace,
  saveWorkspace,
  submitPullRequest,
  upsertTaskFile,
} from '../../services/taskService'

const QUICK_PROMPTS = [
  'Show me hints for this task',
  'Why was my PR rejected?',
  'How do I use BillingDBConnector?',
]

function getMockResponse(prompt, activeTask, lastReview) {
  const p = prompt.toLowerCase()
  if (p.includes('billingdbconnector') || p.includes('connector')) {
    return 'Use BillingDBConnector in the service layer and wrap initialization in try/catch. Avoid DriverManager directly in this workflow.'
  }
  if (p.includes('rejected') || p.includes('pr')) {
    if (lastReview?.status === 'changes_requested') {
      return `Your last PR review requested changes: "${lastReview.feedback}". Address those before resubmitting.`
    }
    return 'If rejected, compare your code against the acceptance criteria and apply the hints before resubmitting.'
  }
  if (p.includes('hint')) {
    return activeTask?.hints?.join('\n\n') || 'No additional hints available for this task.'
  }
  return 'I can help with task hints, review feedback, and codebase patterns. Try one of the quick prompts above.'
}

function getFileLang(name) {
  if (!name) return 'Plain Text'
  const ext = name.split('.').pop().toLowerCase()
  return (
    {
      java: 'Java', js: 'JavaScript', jsx: 'JSX', ts: 'TypeScript',
      tsx: 'TSX', py: 'Python', md: 'Markdown', yaml: 'YAML',
      yml: 'YAML', json: 'JSON', xml: 'XML', sql: 'SQL', sh: 'Shell',
    }[ext] ?? 'Plain Text'
  )
}

function getFileExt(name) {
  if (!name) return ''
  return name.split('.').pop().toUpperCase()
}

function TaskWorkspacePage({ session }) {
  const profile = getStorageJson(getInternProfileKey(session.userId), null)
  const [tasks, setTasks] = useState([])
  const [activeTaskId, setActiveTaskId] = useState(null)
  const [workspace, setWorkspaceState] = useState(() => getWorkspace(session.userId))
  const [repo, setRepo] = useState(() => getRepoState(session.userId))
  const [selectedFile, setSelectedFile] = useState('README.md')
  const [openTabs, setOpenTabs] = useState([])
  const [editorValue, setEditorValue] = useState('')
  const [commitMessage, setCommitMessage] = useState('Implement task requirements')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([
    { id: 'seed', role: 'assistant', text: 'Unblock Me is online. Ask for hints or workflow guidance.' },
  ])
  const [isThinking, setIsThinking] = useState(false)
  const [sideSection, setSideSection] = useState('explorer')
  const [bottomTab, setBottomTab] = useState('chat')

  const gutterRef = useRef(null)
  const textareaRef = useRef(null)
  const chatLogRef = useRef(null)

  const hasPlan = Boolean(profile?.generatedPlan)

  useEffect(() => {
    async function hydrateWorkspace() {
      const trackRepo = await ensureRepoForCareerTrack(session.userId)
      const loadedTasks = await getAssignedTasks(session.userId)
      setRepo(trackRepo)
      setTasks(loadedTasks)
      const nextTaskId = workspace.activeTaskId || loadedTasks[0]?.taskId || null
      setActiveTaskId(nextTaskId)
      const nextTask = loadedTasks.find((t) => t.taskId === nextTaskId) ?? loadedTasks[0]
      if (!nextTask) return
      const codeForTask = trackRepo.files[nextTask.starterFile] ?? nextTask.starterCode
      const updatedRepo = upsertTaskFile(session.userId, nextTask.starterFile, codeForTask)
      setRepo(updatedRepo)
      setSelectedFile(nextTask.starterFile)
      setOpenTabs([nextTask.starterFile])
      setEditorValue(codeForTask)
      const nextWs = { ...workspace, activeTaskId: nextTask.taskId }
      saveWorkspace(session.userId, nextWs)
      setWorkspaceState(nextWs)
    }
    hydrateWorkspace()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.userId])

  useEffect(() => {
    if (chatLogRef.current) chatLogRef.current.scrollTop = chatLogRef.current.scrollHeight
  }, [chatMessages, isThinking])

  const activeTask = useMemo(() => tasks.find((t) => t.taskId === activeTaskId) ?? null, [tasks, activeTaskId])
  const explorerFiles = useMemo(() => Object.keys(repo.files), [repo.files])
  const lineCount = editorValue.split('\n').length

  if (!hasPlan) return <Navigate to="/intern/training-plan" replace />

  const toggleSide = (section) => setSideSection((prev) => (prev === section ? null : section))

  const handleSelectTask = (taskId) => {
    setActiveTaskId(taskId)
    const task = tasks.find((t) => t.taskId === taskId)
    if (!task) return
    const nextCode = repo.files[task.starterFile] ?? task.starterCode
    const updatedRepo = upsertTaskFile(session.userId, task.starterFile, nextCode)
    setRepo(updatedRepo)
    setSelectedFile(task.starterFile)
    setOpenTabs((c) => (c.includes(task.starterFile) ? c : [...c, task.starterFile]))
    setEditorValue(nextCode)
    const nextWs = { ...workspace, activeTaskId: taskId }
    saveWorkspace(session.userId, nextWs)
    setWorkspaceState(nextWs)
  }

  const handleSelectFile = (fileName) => {
    setSelectedFile(fileName)
    setOpenTabs((c) => (c.includes(fileName) ? c : [...c, fileName]))
    setEditorValue(repo.files[fileName] ?? '')
  }

  const handleCloseTab = (fileName, e) => {
    e.stopPropagation()
    setOpenTabs((c) => {
      const next = c.filter((t) => t !== fileName)
      if (selectedFile === fileName) {
        if (next.length > 0) {
          const nextFile = next[next.length - 1]
          setSelectedFile(nextFile)
          setEditorValue(repo.files[nextFile] ?? '')
        } else {
          setSelectedFile('')
          setEditorValue('')
        }
      }
      return next
    })
  }

  const handleEditorChange = (nextCode) => {
    setEditorValue(nextCode)
    setNotice('')
    setError('')
    if (!selectedFile) return
    const updatedRepo = upsertTaskFile(session.userId, selectedFile, nextCode)
    setRepo(updatedRepo)
  }

  const handleEditorScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  const handleCommit = () => {
    if (!selectedFile) { setError('Select a file before committing.'); return }
    if (!commitMessage.trim()) { setError('Please add a commit message before pushing.'); return }
    const commit = commitAndPush(session.userId, commitMessage, selectedFile)
    setRepo(getRepoState(session.userId))
    setNotice(`Committed ${commit.id?.slice(0, 7)} â€” ${commitMessage}`)
    setError('')
  }

  const handleSubmitPr = async () => {
    if (!activeTask) return
    try {
      setIsSubmitting(true)
      setError('')
      const latestRepo = getRepoState(session.userId)
      const taskCode = latestRepo.files[activeTask.starterFile] ?? ''
      const review = await submitPullRequest(session.userId, activeTask.taskId, activeTask.starterFile, taskCode)
      setRepo(getRepoState(session.userId))
      setWorkspaceState(getWorkspace(session.userId))
      setNotice(review.status === 'approved' ? 'PR approved! Well done.' : 'Changes requested â€” apply hints and resubmit.')
      setBottomTab('review')
    } catch {
      setError('Unable to submit pull request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitChatPrompt = async (prompt) => {
    if (!prompt.trim()) return
    setChatMessages((c) => [...c, { id: `u-${Date.now()}`, role: 'user', text: prompt }])
    setChatInput('')
    setIsThinking(true)
    await new Promise((r) => setTimeout(r, 1200))
    setChatMessages((c) => [
      ...c,
      { id: `a-${Date.now()}`, role: 'assistant', text: getMockResponse(prompt, activeTask, workspace.lastReview) },
    ])
    setIsThinking(false)
  }

  const handleChatSubmit = (e) => { e.preventDefault(); submitChatPrompt(chatInput) }

  const track = repo?.track ?? profile?.primaryTrack ?? 'Workspace'
  const reviewStatus = workspace.lastReview?.status
  const latestCommit = repo.commits.length > 0 ? repo.commits[repo.commits.length - 1] : null
  const pendingChanges = tasks.filter(
    (t) => repo.pullRequests?.some((p) => p.taskId === t.taskId && p.status === 'changes_requested')
  ).length

  return (
    <main className="page-shell page-shell--ide">
      <div className="ws-ide">

        {/* Titlebar */}
        <div className="ws-titlebar">
          <div className="ws-titlebar__tl">
            <span className="ws-tl ws-tl--red" />
            <span className="ws-tl ws-tl--yellow" />
            <span className="ws-tl ws-tl--green" />
          </div>
          <span className="ws-titlebar__app">DayZero IDE</span>
          <span className="ws-titlebar__sep">/</span>
          <span className="ws-titlebar__file">{selectedFile || 'No file open'}</span>
          <div className="ws-titlebar__spacer" />
          <span className="ws-titlebar__track">{track}</span>
        </div>

        {/* Body */}
        <div className="ws-body">

          {/* Activity bar */}
          <nav className="ws-actbar">
            <button
              className={`ws-act ${sideSection === 'explorer' ? 'ws-act--on' : ''}`}
              title="Explorer"
              onClick={() => toggleSide('explorer')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7a2 2 0 012-2h4l2 3h8a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
            </button>

            <button
              className={`ws-act ${sideSection === 'tasks' ? 'ws-act--on' : ''}`}
              title="Tasks"
              onClick={() => toggleSide('tasks')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <polyline points="7,10 10,13 17,7" />
              </svg>
              {pendingChanges > 0 && <span className="ws-act__badge">{pendingChanges}</span>}
            </button>

            <button
              className={`ws-act ${sideSection === 'scm' ? 'ws-act--on' : ''}`}
              title="Source Control"
              onClick={() => toggleSide('scm')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="6" r="3" />
                <path d="M6 9v6M6 9a6 6 0 006 6h0a3 3 0 003-3V9a3 3 0 013-3" />
              </svg>
              {repo.commits.length > 0 && <span className="ws-act__badge">{repo.commits.length}</span>}
            </button>

            <div className="ws-act__spacer" />

            <button
              className="ws-act"
              title="Unblock Me AI"
              onClick={() => { setSideSection(null); setBottomTab('chat') }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="6" width="18" height="13" rx="3" />
                <path d="M8 10h8M8 14h5M8 2v4M16 2v4" />
              </svg>
            </button>
          </nav>

          {/* Sidebar */}
          {sideSection && (
            <aside className="ws-sidebar">
              <div className="ws-sidebar__head">
                <span className="ws-sidebar__title">
                  {sideSection === 'explorer' && 'EXPLORER'}
                  {sideSection === 'tasks' && 'TASKS'}
                  {sideSection === 'scm' && 'SOURCE CONTROL'}
                </span>
                <button className="ws-sidebar__close" onClick={() => setSideSection(null)} aria-label="Close sidebar">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="ws-sidebar__body">

                {sideSection === 'explorer' && (
                  <div className="ws-explorer">
                    <div className="ws-expl__section">
                      <div className="ws-expl__section-head">
                        <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor"><polygon points="2,2 8,5 2,8" /></svg>
                        PROJECT FILES
                      </div>
                      {explorerFiles.length === 0 && <p className="ws-expl__empty">No files yet.</p>}
                      {explorerFiles.map((f) => (
                        <button
                          key={f}
                          className={`ws-expl__item ${selectedFile === f ? 'ws-expl__item--active' : ''}`}
                          onClick={() => handleSelectFile(f)}
                        >
                          <span className="ws-expl__ext">{getFileExt(f)}</span>
                          <span className="ws-expl__name">{f}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {sideSection === 'tasks' && (
                  <div className="ws-tasks-expl">
                    <div className="ws-expl__section-head">
                      <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor"><polygon points="2,2 8,5 2,8" /></svg>
                      ASSIGNED TASKS
                    </div>
                    {tasks.map((t) => {
                      const pr = repo.pullRequests?.find((p) => p.taskId === t.taskId)
                      return (
                        <button
                          key={t.taskId}
                          className={`ws-task-item ${t.taskId === activeTaskId ? 'ws-task-item--active' : ''} ${pr?.status === 'approved' ? 'ws-task-item--ok' : ''} ${pr?.status === 'changes_requested' ? 'ws-task-item--warn' : ''}`}
                          onClick={() => handleSelectTask(t.taskId)}
                        >
                          <span className="ws-task-item__day">Day {t.day}</span>
                          <span className="ws-task-item__title">{t.title}</span>
                          {pr?.status === 'approved' && <span className="ws-task-item__badge ws-task-item__badge--ok">OK</span>}
                          {pr?.status === 'changes_requested' && <span className="ws-task-item__badge ws-task-item__badge--warn">!</span>}
                        </button>
                      )
                    })}
                  </div>
                )}

                {sideSection === 'scm' && (
                  <div className="ws-scm-expl">
                    <div className="ws-scm-expl__commit-area">
                      {selectedFile && (
                        <div className="ws-scm-expl__staged">
                          <span className="ws-scm-expl__staged-label">STAGED CHANGES</span>
                          <div className="ws-scm-expl__file-row">
                            <span className="ws-scm-expl__ext">{getFileExt(selectedFile)}</span>
                            <span className="ws-scm-expl__file-name">{selectedFile}</span>
                            <span className="ws-scm-expl__state-badge">M</span>
                          </div>
                        </div>
                      )}
                      <input
                        className="ws-scm-expl__msg-input"
                        type="text"
                        value={commitMessage}
                        onChange={(e) => setCommitMessage(e.target.value)}
                        placeholder="Commit message..."
                      />
                      <button className="ws-scm-expl__commit-btn" onClick={handleCommit}>
                        Commit &amp; Push
                      </button>
                      <button className="ws-scm-expl__pr-btn" onClick={handleSubmitPr} disabled={isSubmitting}>
                        {isSubmitting ? 'Reviewing...' : 'Submit Pull Request'}
                      </button>
                    </div>
                    <div className="ws-expl__section-head" style={{ marginTop: '1rem' }}>
                      <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor"><polygon points="2,2 8,5 2,8" /></svg>
                      COMMIT LOG
                    </div>
                    {repo.commits.length === 0 && <p className="ws-expl__empty">No commits yet.</p>}
                    {repo.commits.slice().reverse().map((c) => (
                      <div key={c.id} className="ws-scm-expl__log-row">
                        <span className="ws-scm-expl__log-hash">{c.id?.slice(0, 7)}</span>
                        <span className="ws-scm-expl__log-msg">{c.message}</span>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            </aside>
          )}

          {/* Editor area */}
          <div className="ws-editor-area">

            {/* Tab bar */}
            <div className="ws-tabbar">
              {openTabs.length === 0 && <span className="ws-tabbar__empty">Open a file to start editing</span>}
              {openTabs.map((tab) => (
                <div
                  key={tab}
                  className={`ws-tab ${tab === selectedFile ? 'ws-tab--active' : ''}`}
                  onClick={() => handleSelectFile(tab)}
                >
                  <span className="ws-tab__ext">{getFileExt(tab)}</span>
                  <span className="ws-tab__name">{tab}</span>
                  <button
                    className="ws-tab__close"
                    onClick={(e) => handleCloseTab(tab, e)}
                    aria-label="Close tab"
                  >
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* Task banner */}
            {activeTask && (
              <div className="ws-task-banner">
                <div className="ws-task-banner__left">
                  <span className="ws-task-banner__day">Day {activeTask.day}</span>
                  <span className="ws-task-banner__title">{activeTask.title}</span>
                </div>
                {activeTask.acceptanceCriteria?.length > 0 && (
                  <div className="ws-task-banner__criteria">
                    {activeTask.acceptanceCriteria.map((c, i) => (
                      <span key={i} className="ws-task-banner__crit">+ {c}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Editor with line gutter */}
            <div className="ws-editor-wrap">
              <div className="ws-gutter" ref={gutterRef}>
                {Array.from({ length: lineCount }, (_, i) => (
                  <span key={i} className="ws-gutter__ln">{i + 1}</span>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                className="ws-editor-ta"
                value={editorValue}
                onChange={(e) => handleEditorChange(e.target.value)}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
            </div>

            {/* Bottom panel */}
            <div className="ws-bottom">
              <div className="ws-bottom-tabbar">
                <button
                  className={`ws-btab ${bottomTab === 'chat' ? 'ws-btab--active' : ''}`}
                  onClick={() => setBottomTab('chat')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="6" width="18" height="13" rx="3" />
                    <path d="M8 10h8M8 14h5M8 2v4M16 2v4" />
                  </svg>
                  Unblock Me
                </button>
                <button
                  className={`ws-btab ${bottomTab === 'scm' ? 'ws-btab--active' : ''}`}
                  onClick={() => setBottomTab('scm')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="6" cy="6" r="3" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="6" r="3" />
                    <path d="M6 9v6M6 9a6 6 0 006 6h0a3 3 0 003-3V9a3 3 0 013-3" />
                  </svg>
                  Source Control
                  {repo.commits.length > 0 && <span className="ws-btab__badge">{repo.commits.length}</span>}
                </button>
                <button
                  className={`ws-btab ${bottomTab === 'review' ? 'ws-btab--active' : ''}`}
                  onClick={() => setBottomTab('review')}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14,2 14,8 20,8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  AI Review
                  {reviewStatus && (
                    <span className={`ws-btab__dot ${reviewStatus === 'approved' ? 'ws-btab__dot--ok' : 'ws-btab__dot--warn'}`} />
                  )}
                </button>
                <div className="ws-bottom-tabbar__spacer" />
                {notice && <span className="ws-bottom-notice">{notice}</span>}
                {error && <span className="ws-bottom-error">{error}</span>}
              </div>

              <div className="ws-bottom-content">

                {bottomTab === 'chat' && (
                  <div className="ws-chat">
                    <div className="ws-chat__quick">
                      {QUICK_PROMPTS.map((p) => (
                        <button key={p} className="ws-chat__chip" onClick={() => submitChatPrompt(p)}>
                          {p}
                        </button>
                      ))}
                    </div>
                    <div className="ws-chat__log" ref={chatLogRef}>
                      {chatMessages.map((m) => (
                        <div key={m.id} className={`ws-chat__msg ws-chat__msg--${m.role}`}>
                          {m.role === 'assistant' && <span className="ws-chat__msg-bot">AI</span>}
                          <span className="ws-chat__msg-text">{m.text}</span>
                        </div>
                      ))}
                      {isThinking && (
                        <div className="ws-chat__thinking">
                          <span /><span /><span />
                        </div>
                      )}
                    </div>
                    <form className="ws-chat__form" onSubmit={handleChatSubmit}>
                      <input
                        className="ws-chat__input"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask Unblock Me anything about your task..."
                      />
                      <button className="ws-chat__send" type="submit" disabled={isThinking}>
                        Send
                      </button>
                    </form>
                  </div>
                )}

                {bottomTab === 'scm' && (
                  <div className="ws-scm">
                    <div className="ws-scm__actions">
                      <input
                        className="ws-scm__msg-input"
                        type="text"
                        value={commitMessage}
                        onChange={(e) => setCommitMessage(e.target.value)}
                        placeholder="Commit message..."
                      />
                      <button className="ws-scm__commit-btn" onClick={handleCommit}>
                        Commit &amp; Push
                      </button>
                      <button className="ws-scm__pr-btn" onClick={handleSubmitPr} disabled={isSubmitting}>
                        {isSubmitting ? 'Reviewing...' : 'Submit Pull Request'}
                      </button>
                    </div>
                    <div className="ws-scm__log">
                      {repo.commits.length === 0 && (
                        <p className="ws-scm__empty">No commits yet. Write some code and commit to get started.</p>
                      )}
                      {repo.commits.slice().reverse().map((c) => (
                        <div key={c.id} className="ws-scm__log-row">
                          <span className="ws-scm__log-hash">{c.id?.slice(0, 7)}</span>
                          <span className="ws-scm__log-msg">{c.message}</span>
                          <span className="ws-scm__log-file">{c.changedFile}</span>
                          <span className="ws-scm__log-date">{new Date(c.createdAt).toLocaleDateString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {bottomTab === 'review' && (
                  <div className="ws-review">
                    {!workspace.lastReview ? (
                      <div className="ws-review__empty">
                        <svg className="ws-review__empty-icon" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <polyline points="14,2 14,8 20,8" />
                        </svg>
                        <p>No review yet. Submit a pull request to receive AI feedback on your code.</p>
                      </div>
                    ) : (
                      <div className={`ws-review__card ${workspace.lastReview.status === 'approved' ? 'ws-review__card--ok' : 'ws-review__card--changes'}`}>
                        <div className="ws-review__card-header">
                          <span className="ws-review__badge">
                            {workspace.lastReview.status === 'approved' ? 'Approved' : 'Changes Requested'}
                          </span>
                          <span className="ws-review__reviewer">DayZero AI Reviewer</span>
                        </div>
                        <p className="ws-review__feedback">{workspace.lastReview.feedback}</p>
                        {workspace.lastReview.hints?.length > 0 && (
                          <ul className="ws-review__hints">
                            {workspace.lastReview.hints.map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div className="ws-statusbar">
          <span className="ws-statusbar__branch">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }}>
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="6" r="3" />
              <path d="M6 9v6M6 9a6 6 0 006 6h0a3 3 0 003-3V9a3 3 0 013-3" />
            </svg>
            main
          </span>
          <span className="ws-statusbar__div">|</span>
          <span className="ws-statusbar__file">{selectedFile || 'No file'}</span>
          {latestCommit && (
            <>
              <span className="ws-statusbar__div">|</span>
              <span className="ws-statusbar__commit">{latestCommit.id?.slice(0, 7)}</span>
            </>
          )}
          <div className="ws-statusbar__spacer" />
          {activeTask && <span className="ws-statusbar__task">Day {activeTask.day}: {activeTask.title}</span>}
          <span className="ws-statusbar__div">|</span>
          <span className="ws-statusbar__lines">Ln {lineCount}</span>
          <span className="ws-statusbar__div">|</span>
          <span className="ws-statusbar__lang">{getFileLang(selectedFile)}</span>
          <span className="ws-statusbar__div">|</span>
          <span className="ws-statusbar__commits">Commits: {repo.commits.length}</span>
          <span className="ws-statusbar__div">|</span>
          <span className="ws-statusbar__prs">PRs: {repo.pullRequests.length}</span>
        </div>

      </div>
    </main>
  )
}

export default TaskWorkspacePage
