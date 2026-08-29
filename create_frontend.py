import os

os.makedirs('frontend/src', exist_ok=True)

app_tsx = '''import { useState } from 'react'
import { 
  LayoutDashboard, User, Briefcase, FileCode2, FileCheck, BarChart3,
  Bell, Search, LogOut, TrendingUp, Users, Activity,
  MapPin, Clock, CheckCircle, Upload, Code2, Database, Cpu, Monitor, Server
} from 'lucide-react'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [theme, setTheme] = useState('theme-neon')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [activeTest, setActiveTest] = useState(null)
  const [testAnswers, setTestAnswers] = useState({})
  const [testSubmitted, setTestSubmitted] = useState(false)
  const [testScore, setTestScore] = useState(0)

  const themes = [
    { name: 'theme-neon', color1: '#8B5CF6', color2: '#EC4899' },
    { name: 'theme-mint', color1: '#10B981', color2: '#34D399' },
    { name: 'theme-cyan', color1: '#06B6D4', color2: '#38BDF8' },
    { name: 'theme-amber', color1: '#F59E0B', color2: '#FBBF24' },
    { name: 'theme-coral', color1: '#F97316', color2: '#FB923C' },
  ]

  const skillTests = [
    { id: 'dsa', name: 'Data Structures and Algorithms', icon: Code2, duration: 60, questions: 20, color: '#8B5CF6' },
    { id: 'cp', name: 'Competitive Programming', icon: TrendingUp, duration: 90, questions: 15, color: '#06B6D4' },
    { id: 'dbms', name: 'Database Management', icon: Database, duration: 45, questions: 25, color: '#10B981' },
    { id: 'frontend', name: 'Frontend Development', icon: Monitor, duration: 60, questions: 20, color: '#F59E0B' },
    { id: 'backend', name: 'Backend Development', icon: Server, duration: 60, questions: 20, color: '#F97316' },
    { id: 'vlsi', name: 'VLSI Design', icon: Cpu, duration: 45, questions: 15, color: '#EC4899' },
    { id: 'embedded', name: 'Embedded Systems', icon: Cpu, duration: 45, questions: 15, color: '#34D399' },
  ]

  const testQuestions = {
    dsa: [
      { id: 1, q: 'What is the time complexity of binary search?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1 },
      { id: 2, q: 'Which data structure uses LIFO principle?', options: ['Queue', 'Stack', 'Array', 'Linked List'], answer: 1 },
      { id: 3, q: 'What is the best case time complexity of quicksort?', options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)'], answer: 1 },
      { id: 4, q: 'Which sorting algorithm is stable?', options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'], answer: 2 },
      { id: 5, q: 'What is the space complexity of DFS on a graph?', options: ['O(1)', 'O(V)', 'O(E)', 'O(V+E)'], answer: 1 },
    ],
    dbms: [
      { id: 1, q: 'Which normal form eliminates transitive dependency?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: 2 },
      { id: 2, q: 'What does ACID stand for?', options: ['Atomicity, Consistency, Isolation, Durability', 'Accuracy, Completeness, Integrity, Durability', 'Atomicity, Completeness, Isolation, Durability', 'None of these'], answer: 0 },
      { id: 3, q: 'Which SQL command is used to remove a table?', options: ['DELETE', 'DROP', 'REMOVE', 'TRUNCATE'], answer: 1 },
    ],
    frontend: [
      { id: 1, q: 'What does CSS stand for?', options: ['Cascading Style Sheets', 'Creative Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'], answer: 0 },
      { id: 2, q: 'Which hook is used for side effects in React?', options: ['useState', 'useEffect', 'useContext', 'useReducer'], answer: 1 },
      { id: 3, q: 'What is the virtual DOM?', options: ['A copy of the real DOM', 'A JavaScript object', 'A browser API', 'None of these'], answer: 1 },
    ],
    vlsi: [
      { id: 1, q: 'What does VLSI stand for?', options: ['Very Large Scale Integration', 'Very Large System Integration', 'Very Large Scale Implementation', 'None of these'], answer: 0 },
      { id: 2, q: 'Which language is commonly used for VLSI design?', options: ['Python', 'Verilog', 'Java', 'C++'], answer: 1 },
      { id: 3, q: 'What is the basic building block of digital circuits?', options: ['Transistor', 'Resistor', 'Capacitor', 'Inductor'], answer: 0 },
    ],
    embedded: [
      { id: 1, q: 'What does embedded system mean?', options: ['A computer system within a larger system', 'A standalone PC', 'A server', 'None of these'], answer: 0 },
      { id: 2, q: 'Which microcontroller is commonly used in embedded systems?', options: ['Arduino', 'Intel i7', 'AMD Ryzen', 'None of these'], answer: 0 },
    ],
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'jobs', label: 'Jobs', icon: Briefcase },
    { id: 'tests', label: 'Skill Tests', icon: FileCode2 },
    { id: 'noc', label: 'NOC Requests', icon: FileCheck },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ]

  const jobs = [
    { id: 1, title: 'Software Engineer', company: 'Google', location: 'Bangalore', cgpa: '7.5', salary: '25-35 LPA', skills: ['DSA', 'Python', 'System Design'] },
    { id: 2, title: 'VLSI Design Engineer', company: 'Intel', location: 'Hyderabad', cgpa: '8.0', salary: '20-30 LPA', skills: ['VLSI', 'Verilog', 'Embedded'] },
    { id: 3, title: 'Frontend Developer', company: 'Amazon', location: 'Mumbai', cgpa: '7.0', salary: '18-25 LPA', skills: ['React', 'JavaScript', 'CSS'] },
    { id: 4, title: 'Database Engineer', company: 'Oracle', location: 'Pune', cgpa: '7.5', salary: '15-22 LPA', skills: ['DBMS', 'SQL', 'Python'] },
  ]

  const tpoStats = [
    { title: 'Total Students', value: '500', icon: Users, color: '#8B5CF6' },
    { title: 'Placed Students', value: '350', icon: Briefcase, color: '#10B981' },
    { title: 'Placement Rate', value: '70%', icon: TrendingUp, color: '#06B6D4' },
    { title: 'Active Jobs', value: '35', icon: FileCheck, color: '#F59E0B' },
  ]

  const handleTestSubmit = () => {
    const questions = testQuestions[activeTest] || []
    let score = 0
    questions.forEach(q => {
      if (testAnswers[q.id] === q.answer) score++
    })
    setTestScore(score)
    setTestSubmitted(true)
  }

  const renderTest = () => {
    if (!activeTest) {
      return (
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>Skill Assessment Tests</h1>
          <p style={{ color: '#A0A6B2', marginBottom: '32px' }}>Choose a test to assess your skills</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {skillTests.map((test) => (
              <div key={test.id} style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <test.icon style={{ width: '24px', height: '24px', color: test.color }} />
                  <h3 style={{ fontSize: '18px' }}>{test.name}</h3>
                </div>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '14px', color: '#A0A6B2' }}>{test.duration} min</span>
                  <span style={{ fontSize: '14px', color: '#A0A6B2' }}>{test.questions} questions</span>
                </div>
                <button className="btn-primary" onClick={() => { setActiveTest(test.id); setTestSubmitted(false); setTestAnswers({}) }}>
                  Start Test
                </button>
              </div>
            ))}
          </div>
        </div>
      )
    }

    const questions = testQuestions[activeTest] || []
    const test = skillTests.find(t => t.id === activeTest)

    if (testSubmitted) {
      return (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <CheckCircle style={{ width: '64px', height: '64px', color: '#10B981', marginBottom: '24px' }} />
          <h1 style={{ fontSize: '32px', marginBottom: '16px' }}>Test Completed!</h1>
          <p style={{ fontSize: '20px', marginBottom: '8px' }}>
            Score: {testScore} / {questions.length}
          </p>
          <p style={{ fontSize: '24px', fontWeight: 'bold', color: testScore >= questions.length * 0.6 ? '#10B981' : '#EF4444' }}>
            {Math.round(testScore / questions.length * 100)}%
          </p>
          <button className="btn-primary" style={{ marginTop: '24px' }} onClick={() => setActiveTest(null)}>
            Back to Tests
          </button>
        </div>
      )
    }

    return (
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>{test?.name}</h1>
        <p style={{ color: '#A0A6B2', marginBottom: '24px' }}>Answer all questions</p>
        {questions.map((q) => (
          <div key={q.id} style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px', marginBottom: '16px' }}>
            <p style={{ fontSize: '16px', fontWeight: '500', marginBottom: '16px' }}>
              {q.id}. {q.q}
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              {q.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setTestAnswers({ ...testAnswers, [q.id]: idx })}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: testAnswers[q.id] === idx ? '2px solid var(--accent-primary)' : '1px solid #2E3440',
                    backgroundColor: testAnswers[q.id] === idx ? '#181A1D' : 'transparent',
                    color: testAnswers[q.id] === idx ? 'var(--accent-primary)' : '#A0A6B2',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '14px'
                  }}
                >
                  {String.fromCharCode(65 + idx)}. {option}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button className="btn-primary" onClick={handleTestSubmit} style={{ width: '100%' }}>
          Submit Test
        </button>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className={theme} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#181A1D', padding: '20px' }}>
        <div style={{ backgroundColor: '#20242A', padding: '40px', borderRadius: '16px', border: '1px solid #2E3440', width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '8px' }}>
              <span className="accent-text">Hire</span>Archy
            </h1>
            <p style={{ color: '#A0A6B2', fontSize: '14px' }}>Unified Academia-Industry Intelligence and Placement Ecosystem</p>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: '#A0A6B2', marginBottom: '8px', fontSize: '14px' }}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ width: '100%', padding: '12px 16px', backgroundColor: '#181A1D', border: '1px solid #2E3440', borderRadius: '8px', color: '#FFFFFF', fontSize: '16px' }} />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', color: '#A0A6B2', marginBottom: '8px', fontSize: '14px' }}>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="********" style={{ width: '100%', padding: '12px 16px', backgroundColor: '#181A1D', border: '1px solid #2E3440', borderRadius: '8px', color: '#FFFFFF', fontSize: '16px' }} />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', color: '#A0A6B2', marginBottom: '8px', fontSize: '14px' }}>Select Role</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {[{ value: 'STUDENT', label: 'Student' }, { value: 'COMPANY', label: 'Company' }, { value: 'TPO', label: 'TPO' }, { value: 'ACADEMICIAN', label: 'Academician' }].map((r) => (
                <button key={r.value} onClick={() => setRole(r.value)} style={{ padding: '12px', borderRadius: '8px', border: role === r.value ? '2px solid var(--accent-primary)' : '1px solid #2E3440', backgroundColor: role === r.value ? '#181A1D' : 'transparent', color: role === r.value ? 'var(--accent-primary)' : '#A0A6B2', cursor: 'pointer', fontSize: '14px', fontWeight: role === r.value ? '600' : '400' }}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={() => setIsLoggedIn(true)} className="btn-primary" style={{ width: '100%', marginBottom: '12px' }}>Sign In</button>
          <button className="btn-secondary" style={{ width: '100%' }}>Create Account</button>
        </div>
      </div>
    )
  }

  return (
    <div className={theme} style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#181A1D', color: '#FFFFFF' }}>
      <div style={{ width: '250px', backgroundColor: '#20242A', borderRight: '1px solid #2E3440', padding: '24px 0', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', left: 0, top: 0 }}>
        <div style={{ padding: '0 24px', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}><span className="accent-text">Hire</span>Archy</h1>
          <p style={{ fontSize: '12px', color: '#A0A6B2', marginTop: '4px' }}>{role}</p>
        </div>
        <nav style={{ flex: 1 }}>
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setCurrentPage(item.id)} style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '12px 24px', background: currentPage === item.id ? '#181A1D' : 'transparent', border: 'none', borderRight: currentPage === item.id ? '3px solid var(--accent-primary)' : '3px solid transparent', color: currentPage === item.id ? '#FFFFFF' : '#A0A6B2', cursor: 'pointer', fontSize: '14px', marginBottom: '4px' }}>
              <item.icon style={{ width: '20px', height: '20px', marginRight: '12px' }} />
              {item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: '24px', borderTop: '1px solid #2E3440' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            {themes.map((t) => (
              <button key={t.name} onClick={() => setTheme(t.name)} style={{ width: '24px', height: '24px', borderRadius: '50%', background: `linear-gradient(135deg, ${t.color1}, ${t.color2})`, border: theme === t.name ? '2px solid white' : '2px solid transparent', cursor: 'pointer' }} />
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginLeft: '250px', flex: 1 }}>
        <div style={{ backgroundColor: '#20242A', borderBottom: '1px solid #2E3440', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Search style={{ width: '20px', height: '20px', color: '#A0A6B2' }} />
            <input placeholder="Search..." style={{ backgroundColor: 'transparent', border: 'none', color: '#FFFFFF', fontSize: '14px', outline: 'none', width: '300px' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Bell style={{ width: '20px', height: '20px', color: '#A0A6B2', cursor: 'pointer' }} />
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {email.charAt(0).toUpperCase() || 'U'}
            </div>
            <button onClick={() => setIsLoggedIn(false)} style={{ background: 'transparent', border: 'none', color: '#A0A6B2', cursor: 'pointer' }}>
              <LogOut style={{ width: '20px', height: '20px' }} />
            </button>
          </div>
        </div>

        <div style={{ padding: '40px' }}>
          {currentPage === 'dashboard' && (
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>
                {role === 'TPO' ? 'TPO Dashboard' : 'Dashboard'}
              </h1>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                {tpoStats.map((stat, i) => (
                  <div key={i} style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <p style={{ color: '#A0A6B2', fontSize: '14px' }}>{stat.title}</p>
                        <p style={{ fontSize: '32px', fontWeight: 'bold', marginTop: '8px' }}>{stat.value}</p>
                      </div>
                      <stat.icon style={{ width: '32px', height: '32px', color: stat.color }} />
                    </div>
                  </div>
                ))}
              </div>

              {role === 'TPO' && (
                <>
                  <div style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                    <h3 style={{ marginBottom: '16px' }}>Branch-wise Placement</h3>
                    {[{ branch: 'CSE', placed: 150, total: 200 }, { branch: 'IT', placed: 80, total: 120 }, { branch: 'ECE', placed: 70, total: 100 }, { branch: 'EEE', placed: 50, total: 80 }].map((b, i) => (
                      <div key={i} style={{ marginBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span>{b.branch}</span>
                          <span>{b.placed}/{b.total}</span>
                        </div>
                        <div style={{ width: '100%', height: '8px', backgroundColor: '#181A1D', borderRadius: '4px' }}>
                          <div style={{ width: `${(b.placed / b.total) * 100}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '4px' }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px' }}>
                    <h3 style={{ marginBottom: '16px' }}>Pending NOC Requests</h3>
                    {[{ id: 1, student: 'John Doe', company: 'Google' }, { id: 2, student: 'Jane Smith', company: 'Microsoft' }].map((req) => (
                      <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#181A1D', borderRadius: '8px', marginBottom: '8px' }}>
                        <div>
                          <p style={{ fontWeight: '500' }}>{req.student}</p>
                          <p style={{ fontSize: '12px', color: '#A0A6B2' }}>{req.company}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#10B981', color: 'white', cursor: 'pointer' }}>Approve</button>
                          <button style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#EF4444', color: 'white', cursor: 'pointer' }}>Reject</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {currentPage === 'jobs' && (
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>Job Listings</h1>
              {jobs.map((job) => (
                <div key={job.id} style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '24px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <h3 style={{ fontSize: '20px', marginBottom: '4px' }}>{job.title}</h3>
                      <p style={{ color: 'var(--accent-primary)', fontWeight: '500' }}>{job.company}</p>
                    </div>
                    <span style={{ padding: '4px 12px', borderRadius: '9999px', backgroundColor: '#181A1D', border: '1px solid #2E3440', fontSize: '14px', color: '#A0A6B2' }}>{job.salary}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', marginTop: '12px', marginBottom: '16px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: '#A0A6B2' }}>
                      <MapPin style={{ width: '16px', height: '16px' }} /> {job.location}
                    </span>
                    <span style={{ fontSize: '14px', color: '#A0A6B2' }}>Min CGPA: {job.cgpa}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {job.skills.map((skill) => (
                      <span key={skill} style={{ padding: '4px 12px', borderRadius: '9999px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', fontSize: '12px', color: 'white' }}>{skill}</span>
                    ))}
                  </div>
                  <button className="btn-primary">Apply Now</button>
                </div>
              ))}
            </div>
          )}

          {currentPage === 'tests' && renderTest()}

          {currentPage === 'profile' && (
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>Student Profile</h1>
              <div style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 'bold' }}>
                    {email.charAt(0).toUpperCase() || 'J'}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '24px' }}>John Doe</h2>
                    <p style={{ color: '#A0A6B2' }}>{email || 'john@example.com'}</p>
                    <p style={{ color: 'var(--accent-primary)', marginTop: '4px' }}>{role}</p>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  {[{ label: 'Branch', value: 'Computer Science' }, { label: 'CGPA', value: '8.5' }, { label: 'Passing Year', value: '2024' }, { label: 'Backlogs', value: '0' }].map((item, i) => (
                    <div key={i} style={{ backgroundColor: '#181A1D', padding: '16px', borderRadius: '8px' }}>
                      <p style={{ color: '#A0A6B2', fontSize: '14px' }}>{item.label}</p>
                      <p style={{ fontSize: '18px', fontWeight: '500', marginTop: '4px' }}>{item.value}</p>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: '24px' }}>
                  <h3 style={{ marginBottom: '12px' }}>Skills</h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['DSA', 'Python', 'DBMS', 'React', 'SQL'].map((skill) => (
                      <span key={skill} style={{ padding: '8px 16px', borderRadius: '9999px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', color: 'white', fontSize: '14px' }}>{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentPage === 'noc' && (
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>NOC Requests</h1>
              <div style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '32px', marginBottom: '24px' }}>
                <h3 style={{ marginBottom: '16px' }}>New Request</h3>
                <input placeholder="Company Name" style={{ width: '100%', padding: '12px 16px', backgroundColor: '#181A1D', border: '1px solid #2E3440', borderRadius: '8px', color: '#FFFFFF', marginBottom: '16px' }} />
                <button className="btn-primary">Submit Request</button>
              </div>
              {[{ company: 'Google', status: 'APPROVED' }, { company: 'Microsoft', status: 'PENDING' }].map((req, i) => (
                <div key={i} style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '20px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ fontSize: '16px', fontWeight: '500' }}>{req.company}</p>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: req.status === 'APPROVED' ? '#10B981' : '#F59E0B' }}>
                    {req.status === 'APPROVED' ? <CheckCircle style={{ width: '20px', height: '20px' }} /> : <Clock style={{ width: '20px', height: '20px' }} />}
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {currentPage === 'analytics' && (
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '24px' }}>Analytics</h1>
              <div style={{ backgroundColor: '#20242A', border: '1px solid #2E3440', borderRadius: '12px', padding: '32px' }}>
                <h3 style={{ marginBottom: '24px' }}>Placement Statistics</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                  {[{ label: 'Total Students', value: '500', color: '#8B5CF6' }, { label: 'Placed', value: '350', color: '#10B981' }, { label: 'Placement Rate', value: '70%', color: '#06B6D4' }].map((stat, i) => (
                    <div key={i} style={{ textAlign: 'center', padding: '24px', backgroundColor: '#181A1D', borderRadius: '8px' }}>
                      <p style={{ color: '#A0A6B2', fontSize: '14px' }}>{stat.label}</p>
                      <p style={{ fontSize: '36px', fontWeight: 'bold', color: stat.color }}>{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
'''

# Write with UTF-8 encoding
with open('frontend/src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(app_tsx)

print("DONE! Frontend created successfully!")
print("All special characters removed for compatibility.")
print("Now run: cd frontend && npm run dev")