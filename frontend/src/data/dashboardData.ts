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
    title: 'Verified Skill Competencies',
    value: '94.2%',
    change: '+8.4%',
    isPositive: true,
    description: 'vs. last assessment cycle',
    sparkline: [35, 45, 52, 48, 65, 78, 94],
  },
  {
    id: 'm2',
    title: 'Technical Drive Match Score',
    value: '88.5',
    change: '+12.1%',
    isPositive: true,
    description: 'Google / Microsoft / Amazon alignment',
    sparkline: [40, 50, 45, 60, 70, 82, 88],
  },
  {
    id: 'm3',
    title: 'Active Placement & Intern Drives',
    value: '42',
    change: '+6.5%',
    isPositive: true,
    description: '18 Product + 12 Cloud + 12 Core Engg',
    sparkline: [28, 32, 36, 38, 40, 41, 42],
  },
  {
    id: 'm4',
    title: 'NOC Clearance Rate',
    value: '98.7%',
    change: '+3.8%',
    isPositive: true,
    description: 'SHA-256 Digital Seal Verified',
    sparkline: [80, 84, 88, 91, 95, 97, 99],
  },
]

export const PORTFOLIO_ENTITIES: PortfolioEntity[] = [
  {
    id: 'e1',
    initials: 'AS',
    name: 'Aarav Sharma',
    category: 'CSE & AI/ML Scholar',
    role: 'Tier-1 Candidate',
    status: 'Active',
    score: 96,
    updatedAt: '2 hours ago',
    tags: ['Full-Stack', 'DSA: EXPERT', 'FastAPI'],
  },
  {
    id: 'e2',
    initials: 'SJ',
    name: 'Sarah Jenkins',
    category: 'Lead Tech Recruiter',
    role: 'Google Cloud & AI Systems',
    status: 'Active',
    score: 98,
    updatedAt: '4 hours ago',
    tags: ['Distributed Systems', 'Cloud OA'],
  },
  {
    id: 'e3',
    initials: 'VM',
    name: 'Dr. Vikram Malhotra',
    category: 'Directorate of Placement & Training',
    role: 'Head of TPO',
    status: 'Pending',
    score: 89,
    updatedAt: 'Yesterday',
    tags: ['NOC Clearance', 'Placement Drives'],
  },
  {
    id: 'e4',
    initials: 'PN',
    name: 'Prof. Priya Nair',
    category: 'Dept. of Computer Science & AI',
    role: 'Dean of Academic Research',
    status: 'Warning',
    score: 78,
    updatedAt: '3 days ago',
    tags: ['Curriculum Gaps', 'FDP Sabbatical'],
  },
]

export const INSIGHTS_CALLOUT: InsightItem = {
  id: 'ins-1',
  title: 'Engineering Talent & Placement Intelligence Insights',
  summary: 'AI Engine identified 3 high-leverage skill improvements for upcoming campus placement drives.',
  recommendations: [
    'Add System Design and Microservices lab module to boost Google & Amazon drive match rates by +24%.',
    'Expedite 14 pending NOC digital signatures before the Microsoft IDC internship batch starts.',
    'Schedule Distributed Systems & Concurrency benchmarks for 28 candidates with Cloud knowledge gaps.',
  ],
  severity: 'info',
}

export const ACTIVITY_TIMELINE: ActivityLog[] = [
  {
    id: 'act-1',
    title: 'DSA Skill Benchmark Verified: Expert Tier',
    summary: 'Candidate cleared dynamic programming & graph traversal challenges at 98.4% accuracy.',
    timestamp: '12 minutes ago',
    type: 'verification',
    iconColor: '#0284c7',
  },
  {
    id: 'act-2',
    title: 'Role Match: Software Development Engineer @ Google',
    summary: 'Match readiness computed at 94% based on verified Full-Stack & Algorithms skill matrix.',
    timestamp: '48 minutes ago',
    type: 'job_match',
    iconColor: '#10b981',
  },
  {
    id: 'act-3',
    title: 'SHA-256 NOC Certificate Generated',
    summary: 'Industrial internship NOC signed for Microsoft IDC. Hash: 9f83c44298fc1c149a...',
    timestamp: '2 hours ago',
    type: 'noc_approval',
    iconColor: '#8b5cf6',
  },
  {
    id: 'act-4',
    title: 'Curriculum Competency Audit Complete',
    summary: 'Automated review of 240 engineering student profiles against Tier-1 product company benchmarks.',
    timestamp: '5 hours ago',
    type: 'system',
    iconColor: '#f59e0b',
  },
]

export const UPCOMING_QUEUE: QueueItem[] = [
  {
    id: 'q1',
    initials: 'GO',
    title: 'Google Cloud Software Engineering Drive',
    subtitle: 'SDE-I & Cloud Microservices 2026',
    countdown: '2 days left',
    status: 'Scheduled',
    badgeColor: '#0284c7',
  },
  {
    id: 'q2',
    initials: 'MS',
    title: 'Microsoft IDC Internship Qualifier',
    subtitle: 'Azure Systems & Developer Platforms',
    countdown: '4 days left',
    status: 'Pending Review',
    badgeColor: '#8b5cf6',
  },
  {
    id: 'q3',
    initials: 'AM',
    title: 'Amazon AWS Applied ML Scientist OA',
    subtitle: 'Deep Learning & Transformer Systems',
    countdown: '5 days left',
    status: 'Ready',
    badgeColor: '#10b981',
  },
  {
    id: 'q4',
    initials: 'TC',
    title: 'TCS Research IoT & Embedded Drive',
    subtitle: '12 Shortlisted Core Candidates',
    countdown: '7 days left',
    status: 'Action Req',
    badgeColor: '#f59e0b',
  },
]

export const DISTRIBUTION_METRICS: DistributionMetric[] = [
  {
    id: 'd1',
    category: 'Full-Stack Web & API Architecture',
    current: 195,
    total: 220,
    percentage: 88,
    color: '#0284c7',
  },
  {
    id: 'd2',
    category: 'Data Structures & Algorithms',
    current: 172,
    total: 200,
    percentage: 86,
    color: '#10b981',
  },
  {
    id: 'd3',
    category: 'AI / Machine Learning & PyTorch',
    current: 138,
    total: 180,
    percentage: 76,
    color: '#8b5cf6',
  },
  {
    id: 'd4',
    category: 'Cloud Computing & DevOps (Docker/K8s)',
    current: 114,
    total: 160,
    percentage: 71,
    color: '#f59e0b',
  },
]
