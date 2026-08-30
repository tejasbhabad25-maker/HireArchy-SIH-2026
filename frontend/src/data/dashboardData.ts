export interface MetricItem {
  id: string
  title: string
  value: string
  change: string
  isPositive: boolean
  description: string
  sparkline: number[]
}

export interface PortfolioEntity {
  id: string
  initials: string
  name: string
  category: string
  role: string
  status: 'Active' | 'Warning' | 'Pending' | 'Error'
  score: number
  updatedAt: string
  tags: string[]
}

export interface InsightItem {
  id: string
  title: string
  summary: string
  recommendations: string[]
  severity: 'info' | 'warning' | 'critical'
}

export interface ActivityLog {
  id: string
  title: string
  summary: string
  timestamp: string
  type: 'verification' | 'job_match' | 'noc_approval' | 'system'
  iconColor: string
}

export interface QueueItem {
  id: string
  initials: string
  title: string
  subtitle: string
  countdown: string
  status: string
  badgeColor: string
}

export interface DistributionMetric {
  id: string
  category: string
  current: number
  total: number
  percentage: number
  color: string
}

export const METRIC_CARDS: MetricItem[] = [
  {
    id: 'm1',
    title: 'Verified Skills Index',
    value: '94.2%',
    change: '+8.4%',
    isPositive: true,
    description: 'vs. last assessment cycle',
    sparkline: [35, 45, 52, 48, 65, 78, 94],
  },
  {
    id: 'm2',
    title: 'Match Readiness Score',
    value: '88.5',
    change: '+12.1%',
    isPositive: true,
    description: 'Tier-1 company alignment',
    sparkline: [40, 50, 45, 60, 70, 82, 88],
  },
  {
    id: 'm3',
    title: 'Active Placement Drives',
    value: '42',
    change: '-4.2%',
    isPositive: false,
    description: '6 concluding this week',
    sparkline: [60, 58, 52, 49, 46, 44, 42],
  },
  {
    id: 'm4',
    title: 'NOC Verification Rate',
    value: '98.7%',
    change: '+3.8%',
    isPositive: true,
    description: 'Instant SHA-256 signing',
    sparkline: [80, 84, 88, 91, 95, 97, 99],
  },
]

export const PORTFOLIO_ENTITIES: PortfolioEntity[] = [
  {
    id: 'e1',
    initials: 'AS',
    name: 'Aarav Sharma',
    category: 'Full-Stack & Systems',
    role: 'Tier-1 Candidate',
    status: 'Active',
    score: 96,
    updatedAt: '2 hours ago',
    tags: ['React', 'FastAPI', 'Algorithms'],
  },
  {
    id: 'e2',
    initials: 'SJ',
    name: 'Sarah Jenkins',
    category: 'Lead Technical Recruiter',
    role: 'Google Talent Partner',
    status: 'Active',
    score: 98,
    updatedAt: '4 hours ago',
    tags: ['Distributed Systems', 'Cloud'],
  },
  {
    id: 'e3',
    initials: 'VM',
    name: 'Dr. Vikram Malhotra',
    category: 'TPO Central Ops',
    role: 'Placement Directorate',
    status: 'Pending',
    score: 89,
    updatedAt: 'Yesterday',
    tags: ['NOC Clearance', 'Audits'],
  },
  {
    id: 'e4',
    initials: 'PN',
    name: 'Prof. Priya Nair',
    category: 'Academia & Research',
    role: 'CS Faculty Board',
    status: 'Warning',
    score: 78,
    updatedAt: '3 days ago',
    tags: ['Curriculum', 'R&D'],
  },
]

export const INSIGHTS_CALLOUT: InsightItem = {
  id: 'ins-1',
  title: 'Strategic Talent & Readiness Insights',
  summary: 'AI Engine identified 3 high-leverage curriculum optimizations for placement drives this quarter.',
  recommendations: [
    'Add Distributed Caching (Redis/Kafka) module to boost Tier-1 match rates by +18%.',
    'Expedite 14 pending NOC clearance digital signatures before the Google on-campus drive.',
    'Schedule mock technical rounds for 28 candidates with LeetCode rating between 1700-1900.',
  ],
  severity: 'info',
}

export const ACTIVITY_TIMELINE: ActivityLog[] = [
  {
    id: 'act-1',
    title: 'Algorithm Skill Verified: Expert Tier',
    summary: 'Candidate cleared dynamic programming & graph benchmarks with 94% accuracy.',
    timestamp: '12 minutes ago',
    type: 'verification',
    iconColor: '#0284c7',
  },
  {
    id: 'act-2',
    title: 'Role Match: SDE II @ Microsoft',
    summary: 'Match readiness confidence computed at 91% based on verified skill matrix.',
    timestamp: '48 minutes ago',
    type: 'job_match',
    iconColor: '#10b981',
  },
  {
    id: 'act-3',
    title: 'SHA-256 NOC Certificate Generated',
    summary: 'Automated digital signature signed and sent to registrar for approval.',
    timestamp: '2 hours ago',
    type: 'noc_approval',
    iconColor: '#8b5cf6',
  },
  {
    id: 'act-4',
    title: 'Curriculum Competency Audit Complete',
    summary: 'Automated review of 120 CS undergraduate profiles against 2026 hiring trends.',
    timestamp: '5 hours ago',
    type: 'system',
    iconColor: '#f59e0b',
  },
]

export const UPCOMING_QUEUE: QueueItem[] = [
  {
    id: 'q1',
    initials: 'GO',
    title: 'Google Campus Placement Drive',
    subtitle: 'SWE Intern & Full-Time 2026',
    countdown: '2 days left',
    status: 'Scheduled',
    badgeColor: '#0284c7',
  },
  {
    id: 'q2',
    initials: 'MS',
    title: 'Microsoft Systems Verification',
    subtitle: 'Distributed Systems & Cloud',
    countdown: '4 days left',
    status: 'Pending Review',
    badgeColor: '#8b5cf6',
  },
  {
    id: 'q3',
    initials: 'AM',
    title: 'Amazon Assessment Batch #4',
    subtitle: 'Data Structures & System Design',
    countdown: '6 days left',
    status: 'Ready',
    badgeColor: '#10b981',
  },
  {
    id: 'q4',
    initials: 'UB',
    title: 'Uber NOC Digital Signing',
    subtitle: '12 Candidate Offers',
    countdown: '8 days left',
    status: 'Action Req',
    badgeColor: '#f59e0b',
  },
]

export const DISTRIBUTION_METRICS: DistributionMetric[] = [
  {
    id: 'd1',
    category: 'Cloud & Distributed Systems',
    current: 184,
    total: 220,
    percentage: 84,
    color: '#0284c7',
  },
  {
    id: 'd2',
    category: 'Full-Stack Architecture (React/Node)',
    current: 162,
    total: 200,
    percentage: 81,
    color: '#38bdf8',
  },
  {
    id: 'd3',
    category: 'Data Structures & Core Algorithms',
    current: 245,
    total: 260,
    percentage: 94,
    color: '#10b981',
  },
  {
    id: 'd4',
    category: 'AI / Machine Learning Engineering',
    current: 98,
    total: 150,
    percentage: 65,
    color: '#8b5cf6',
  },
]
