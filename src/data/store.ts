// Superior Colleges LMS - In-Memory Data Store

export type Role = 'super_admin' | 'city_admin' | 'campus_admin' | 'faculty' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  cityId?: string;
  campusId?: string;
  sectionIds?: string[];
  enrolledCourseIds?: string[];
  avatar?: string;
  active: boolean;
  createdAt: string;
}

export interface City {
  id: string;
  name: string;
  code: string;
}

export interface Campus {
  id: string;
  name: string;
  cityId: string;
  code: string;
  active: boolean;
}

export interface Section {
  id: string;
  name: string;
  campusId: string;
  cityId: string;
  grade?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  cityId: string;
  campusId: string;
  sectionIds: string[];
  facultyId: string;
  thumbnail?: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  videoUrl: string;
  videoDuration: number; // seconds
  order: number;
  resources?: { name: string; url: string }[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  id: string;
  courseId: string;
  lessonId: string;
  title: string;
  questions: Question[];
  passingScore: number; // percentage
  attemptLimit: number;
  timeLimitMinutes?: number;
}

export interface Assignment {
  id: string;
  courseId: string;
  quizId: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  enrolledBy: string;
}

export interface VideoProgress {
  id: string;
  studentId: string;
  lessonId: string;
  courseId: string;
  watchedSeconds: number;
  totalSeconds: number;
  completed: boolean; // >= 80%
  lastWatched: string;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  quizId: string;
  courseId: string;
  answers: number[];
  score: number;
  passed: boolean;
  attemptNumber: number;
  submittedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  studentId: string;
  assignmentId: string;
  courseId: string;
  fileUrl?: string;
  fileOriginalName?: string;
  text?: string;
  status: 'submitted' | 'graded' | 'returned';
  score?: number;
  feedback?: string;
  submittedAt: string;
  gradedAt?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'urgent';
  scope: 'global' | 'city' | 'campus' | 'section' | 'course' | 'individual';
  scopeId?: string;
  createdBy: string;
  createdAt: string;
  reads: string[]; // userIds who read it
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  timestamp: string;
}

// ─────────────────────────────────────────────
//  SEED DATA
// ─────────────────────────────────────────────

export const cities: City[] = [
  { id: 'c1', name: 'Karachi', code: 'KHI' },
  { id: 'c2', name: 'Lahore', code: 'LHE' },
  { id: 'c3', name: 'Islamabad', code: 'ISB' },
];

export const campuses: Campus[] = [
  { id: 'cp1', name: 'Superior College North', cityId: 'c1', code: 'SCN-KHI', active: true },
  { id: 'cp2', name: 'Superior College South', cityId: 'c1', code: 'SCS-KHI', active: true },
  { id: 'cp3', name: 'Superior College Main', cityId: 'c2', code: 'SCM-LHE', active: true },
  { id: 'cp4', name: 'Superior College Blue Area', cityId: 'c3', code: 'SCB-ISB', active: true },
];

export const sections: Section[] = [
  { id: 's1', name: 'FSc Pre-Medical A', campusId: 'cp1', cityId: 'c1' },
  { id: 's2', name: 'FSc Pre-Medical B', campusId: 'cp1', cityId: 'c1' },
  { id: 's3', name: 'FSc Pre-Engineering A', campusId: 'cp1', cityId: 'c1' },
  { id: 's4', name: 'ICS Section A', campusId: 'cp2', cityId: 'c1' },
  { id: 's5', name: 'Commerce Section A', campusId: 'cp3', cityId: 'c2' },
  { id: 's6', name: 'Arts Section A', campusId: 'cp4', cityId: 'c3' },
];

export const users: User[] = [
  {
    id: 'u1', name: 'Dr. Zafar Ahmed', email: 'admin@superior.edu.pk',
    password: 'admin123', role: 'super_admin',
    active: true, createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'u2', name: 'Ms. Ayesha Khan', email: 'karachi@superior.edu.pk',
    password: 'city123', role: 'city_admin', cityId: 'c1',
    active: true, createdAt: '2024-01-02T00:00:00Z'
  },
  {
    id: 'u3', name: 'Mr. Hassan Ali', email: 'campus@superior.edu.pk',
    password: 'campus123', role: 'campus_admin', cityId: 'c1', campusId: 'cp1',
    active: true, createdAt: '2024-01-03T00:00:00Z'
  },
  {
    id: 'u4', name: 'Prof. Bilal Chaudhry', email: 'faculty@superior.edu.pk',
    password: 'faculty123', role: 'faculty', cityId: 'c1', campusId: 'cp1',
    sectionIds: ['s1', 's2'],
    active: true, createdAt: '2024-01-04T00:00:00Z'
  },
  {
    id: 'u5', name: 'Sara Malik', email: 'student@superior.edu.pk',
    password: 'student123', role: 'student', cityId: 'c1', campusId: 'cp1',
    sectionIds: ['s1'], enrolledCourseIds: ['cr1'],
    active: true, createdAt: '2024-01-05T00:00:00Z'
  },
  {
    id: 'u6', name: 'Ahmed Raza', email: 'ahmed@superior.edu.pk',
    password: 'student123', role: 'student', cityId: 'c1', campusId: 'cp1',
    sectionIds: ['s1'], enrolledCourseIds: ['cr1'],
    active: true, createdAt: '2024-01-06T00:00:00Z'
  },
  {
    id: 'u7', name: 'Dr. Sadia Noor', email: 'sadia@superior.edu.pk',
    password: 'faculty123', role: 'faculty', cityId: 'c2', campusId: 'cp3',
    sectionIds: ['s5'],
    active: true, createdAt: '2024-01-07T00:00:00Z'
  },
  {
    id: 'u8', name: 'Lahore Campus Head', email: 'lahore@superior.edu.pk',
    password: 'city123', role: 'city_admin', cityId: 'c2',
    active: true, createdAt: '2024-01-08T00:00:00Z'
  },
];

export const courses: Course[] = [
  {
    id: 'cr1', title: 'Biology XI - Cell Structure & Functions',
    description: 'A comprehensive course on cell biology covering structure, organelles, and cellular processes for FSc Pre-Medical students.',
    cityId: 'c1', campusId: 'cp1', sectionIds: ['s1', 's2'],
    facultyId: 'u4', status: 'published',
    thumbnail: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f3?w=400&q=80',
    createdAt: '2024-02-01T00:00:00Z'
  },
  {
    id: 'cr2', title: 'Physics XI - Mechanics & Motion',
    description: 'Covers Newton\'s laws, kinematics, dynamics and energy conservation for FSc Pre-Engineering.',
    cityId: 'c1', campusId: 'cp1', sectionIds: ['s3'],
    facultyId: 'u4', status: 'published',
    thumbnail: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&q=80',
    createdAt: '2024-02-05T00:00:00Z'
  },
  {
    id: 'cr3', title: 'Mathematics XI - Calculus Fundamentals',
    description: 'Introduction to limits, derivatives, and integrals for pre-engineering students.',
    cityId: 'c2', campusId: 'cp3', sectionIds: ['s5'],
    facultyId: 'u7', status: 'published',
    thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80',
    createdAt: '2024-02-10T00:00:00Z'
  },
];

export const lessons: Lesson[] = [
  {
    id: 'l1', courseId: 'cr1', title: 'Introduction to the Cell',
    description: 'Overview of cell theory, prokaryotic vs eukaryotic cells.',
    videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8',
    videoDuration: 600, order: 1,
    resources: [{ name: 'Cell Theory Notes.pdf', url: '#' }]
  },
  {
    id: 'l2', courseId: 'cr1', title: 'Cell Organelles',
    description: 'Detailed study of mitochondria, nucleus, endoplasmic reticulum.',
    videoUrl: 'https://www.youtube.com/embed/46ZXl-V4qwY',
    videoDuration: 720, order: 2,
    resources: [{ name: 'Organelles Diagram.pdf', url: '#' }]
  },
  {
    id: 'l3', courseId: 'cr1', title: 'Cell Membrane & Transport',
    description: 'Phospholipid bilayer, osmosis, diffusion, active transport.',
    videoUrl: 'https://www.youtube.com/embed/Ptml6nmevtw',
    videoDuration: 540, order: 3,
  },
  {
    id: 'l4', courseId: 'cr2', title: 'Newton\'s Laws of Motion',
    description: 'First, second, and third laws with real-world applications.',
    videoUrl: 'https://www.youtube.com/embed/kKKM8Y-u7ds',
    videoDuration: 660, order: 1,
  },
  {
    id: 'l5', courseId: 'cr3', title: 'Limits and Continuity',
    description: 'Understanding limits algebraically and graphically.',
    videoUrl: 'https://www.youtube.com/embed/riXcZT2ICjA',
    videoDuration: 800, order: 1,
  },
];

export const quizzes: Quiz[] = [
  {
    id: 'q1', courseId: 'cr1', lessonId: 'l1',
    title: 'Quiz: Introduction to the Cell',
    passingScore: 60, attemptLimit: 3, timeLimitMinutes: 15,
    questions: [
      { id: 'qq1', text: 'Who proposed the modern cell theory?', options: ['Robert Hooke', 'Schleiden & Schwann', 'Louis Pasteur', 'Charles Darwin'], correctIndex: 1 },
      { id: 'qq2', text: 'Which type of cell has no membrane-bound nucleus?', options: ['Eukaryotic', 'Animal', 'Prokaryotic', 'Plant'], correctIndex: 2 },
      { id: 'qq3', text: 'What is the unit of life?', options: ['Tissue', 'Organ', 'Cell', 'Organism'], correctIndex: 2 },
      { id: 'qq4', text: 'Which organelle is called the powerhouse of the cell?', options: ['Ribosome', 'Nucleus', 'Mitochondria', 'Vacuole'], correctIndex: 2 },
      { id: 'qq5', text: 'Cell wall is present in:', options: ['Animal cells', 'Plant cells', 'Blood cells', 'Nerve cells'], correctIndex: 1 },
    ]
  },
  {
    id: 'q2', courseId: 'cr1', lessonId: 'l2',
    title: 'Quiz: Cell Organelles',
    passingScore: 60, attemptLimit: 3, timeLimitMinutes: 20,
    questions: [
      { id: 'qq6', text: 'Which organelle synthesizes proteins?', options: ['Golgi body', 'Ribosome', 'Lysosome', 'Vacuole'], correctIndex: 1 },
      { id: 'qq7', text: 'The nucleus contains:', options: ['Chlorophyll', 'DNA', 'ATP', 'Lipids'], correctIndex: 1 },
      { id: 'qq8', text: 'Golgi apparatus is involved in:', options: ['Protein synthesis', 'Energy production', 'Packaging & secretion', 'DNA replication'], correctIndex: 2 },
      { id: 'qq9', text: 'Which organelle contains digestive enzymes?', options: ['Mitochondria', 'Ribosome', 'Lysosome', 'Nucleus'], correctIndex: 2 },
      { id: 'qq10', text: 'Chloroplasts are found in:', options: ['Animal cells', 'Fungi', 'Plant cells', 'Bacteria'], correctIndex: 2 },
    ]
  },
  {
    id: 'q3', courseId: 'cr2', lessonId: 'l4',
    title: 'Quiz: Newton\'s Laws',
    passingScore: 60, attemptLimit: 3, timeLimitMinutes: 15,
    questions: [
      { id: 'qq11', text: 'Newton\'s first law is also called the law of:', options: ['Acceleration', 'Inertia', 'Action-Reaction', 'Gravity'], correctIndex: 1 },
      { id: 'qq12', text: 'F = ma represents Newton\'s:', options: ['First Law', 'Second Law', 'Third Law', 'Law of Gravitation'], correctIndex: 1 },
      { id: 'qq13', text: 'Which law states equal and opposite reactions?', options: ['1st Law', '2nd Law', '3rd Law', 'Law of Conservation'], correctIndex: 2 },
      { id: 'qq14', text: 'Unit of force is:', options: ['Joule', 'Watt', 'Newton', 'Pascal'], correctIndex: 2 },
      { id: 'qq15', text: 'Mass is a measure of:', options: ['Volume', 'Weight', 'Inertia', 'Density'], correctIndex: 2 },
    ]
  },
];

export const assignments: Assignment[] = [
  {
    id: 'a1', courseId: 'cr1', quizId: 'q1',
    title: 'Cell Theory Research Assignment',
    description: 'Write a 500-word essay on the historical development of cell theory. Include contributions of at least 3 scientists. Submit as a PDF or Word document.',
    dueDate: '2024-12-30T23:59:00Z', maxScore: 100
  },
  {
    id: 'a2', courseId: 'cr1', quizId: 'q2',
    title: 'Organelles Diagram Assignment',
    description: 'Draw and label a detailed diagram of an animal cell and a plant cell. Indicate the function of each organelle. Submit as an image file.',
    dueDate: '2024-12-31T23:59:00Z', maxScore: 100
  },
  {
    id: 'a3', courseId: 'cr2', quizId: 'q3',
    title: 'Newton\'s Laws Real-World Application',
    description: 'Identify and explain 3 real-world examples for each of Newton\'s three laws. Submit a written report.',
    dueDate: '2024-12-31T23:59:00Z', maxScore: 100
  },
];

export const enrollments: Enrollment[] = [
  { id: 'e1', studentId: 'u5', courseId: 'cr1', enrolledAt: '2024-02-01T00:00:00Z', enrolledBy: 'u4' },
  { id: 'e2', studentId: 'u6', courseId: 'cr1', enrolledAt: '2024-02-01T00:00:00Z', enrolledBy: 'u4' },
];

export const videoProgress: VideoProgress[] = [
  { id: 'vp1', studentId: 'u5', lessonId: 'l1', courseId: 'cr1', watchedSeconds: 540, totalSeconds: 600, completed: true, lastWatched: '2024-11-01T10:00:00Z' },
  { id: 'vp2', studentId: 'u5', lessonId: 'l2', courseId: 'cr1', watchedSeconds: 200, totalSeconds: 720, completed: false, lastWatched: '2024-11-02T10:00:00Z' },
];

export const quizAttempts: QuizAttempt[] = [
  { id: 'qa1', studentId: 'u5', quizId: 'q1', courseId: 'cr1', answers: [1, 2, 2, 2, 1], score: 80, passed: true, attemptNumber: 1, submittedAt: '2024-11-01T11:00:00Z' },
];

export const assignmentSubmissions: AssignmentSubmission[] = [];

export const notifications: Notification[] = [
  {
    id: 'n1', title: 'Welcome to Superior LMS',
    message: 'All campuses are now live on the new LMS platform. Please complete your profile and begin your courses.',
    type: 'info', scope: 'global', createdBy: 'u1',
    createdAt: '2024-11-01T08:00:00Z', reads: []
  },
  {
    id: 'n2', title: 'Midterm Schedule Released',
    message: 'The midterm examination schedule has been released. Please check the notice board on your campus.',
    type: 'urgent', scope: 'city', scopeId: 'c1', createdBy: 'u2',
    createdAt: '2024-11-10T09:00:00Z', reads: []
  },
  {
    id: 'n3', title: 'Quiz Deadline Reminder',
    message: 'Reminder: Complete the Cell Biology quizzes before this Friday.',
    type: 'warning', scope: 'course', scopeId: 'cr1', createdBy: 'u4',
    createdAt: '2024-11-15T09:00:00Z', reads: []
  },
];

export const auditLogs: AuditLog[] = [
  { id: 'al1', userId: 'u1', action: 'CREATE', entity: 'User', entityId: 'u5', details: 'Created student Sara Malik', timestamp: '2024-01-05T00:00:00Z' },
  { id: 'al2', userId: 'u4', action: 'ENROLL', entity: 'Enrollment', entityId: 'e1', details: 'Enrolled Sara Malik in Biology XI', timestamp: '2024-02-01T00:00:00Z' },
  { id: 'al3', userId: 'u5', action: 'SUBMIT', entity: 'QuizAttempt', entityId: 'qa1', details: 'Sara Malik submitted Quiz: Introduction to the Cell - Score: 80%', timestamp: '2024-11-01T11:00:00Z' },
];
