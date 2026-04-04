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
  videoDuration: number;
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
  passingScore: number;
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
  referencePdfData?: string;       // base64 data URL of reference PDF/image screenshot
  referencePdfName?: string;       // original filename of the reference
  referencePdfType?: string;       // MIME type e.g. 'application/pdf' or 'image/png'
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
  completed: boolean;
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
  filePdfData?: string;            // base64 data URL of student uploaded PDF
  filePdfType?: string;            // MIME type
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
  reads: string[];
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
//  SEED DATA - Real Superior Colleges Data
// ─────────────────────────────────────────────

export const cities: City[] = [
  { id: 'z1',  name: 'Lahore Zone',            code: 'LHE' },
  { id: 'z2',  name: 'Sialkot Zone',           code: 'SKT' },
  { id: 'z3',  name: 'Gujranwala Zone',        code: 'GWL' },
  { id: 'z4',  name: 'DG-Khan Zone',           code: 'DGK' },
  { id: 'z5',  name: 'Bahawalpur Zone',        code: 'BWP' },
  { id: 'z6',  name: 'Okara Zone',             code: 'OKR' },
  { id: 'z7',  name: 'Sargodha Zone',          code: 'SGD' },
  { id: 'z8',  name: 'Faisalabad Zone',        code: 'FSD' },
  { id: 'z9',  name: 'Rawalpindi Zone',        code: 'RWP' },
  { id: 'z10', name: 'Khyber Pakhtunkhwa Zone', code: 'KPK' },
];

export const campuses: Campus[] = [
  // Lahore Zone
  { id: 'cp101', name: 'Superior College Lahore Main Campus',        cityId: 'z1', code: 'LHE-001', active: true },
  { id: 'cp102', name: 'Superior College Women Campus Lahore',       cityId: 'z1', code: 'LHE-002', active: true },
  { id: 'cp103', name: 'Superior College Multan Road Lahore',        cityId: 'z1', code: 'LHE-003', active: true },
  { id: 'cp104', name: 'Superior College Township Lahore',           cityId: 'z1', code: 'LHE-004', active: true },
  { id: 'cp105', name: 'Superior College Shahdara (Ravi Campus)',    cityId: 'z1', code: 'LHE-005', active: true },
  { id: 'cp106', name: 'Superior College Raiwind Lahore',            cityId: 'z1', code: 'LHE-006', active: true },
  { id: 'cp107', name: 'Superior College Shalamar Lahore',           cityId: 'z1', code: 'LHE-007', active: true },
  { id: 'cp108', name: 'Superior College Manawa, Lahore',            cityId: 'z1', code: 'LHE-008', active: true },
  { id: 'cp109', name: 'Superior College Wapda Town Lahore',         cityId: 'z1', code: 'LHE-009', active: true },
  { id: 'cp110', name: 'Superior College Canal Road Lahore',         cityId: 'z1', code: 'LHE-010', active: true },
  { id: 'cp111', name: 'Superior College Manga Campus Lahore',       cityId: 'z1', code: 'LHE-011', active: true },
  { id: 'cp112', name: 'Superior College Pak Arab Lahore',           cityId: 'z1', code: 'LHE-012', active: true },
  { id: 'cp113', name: 'Superior College Kahna Nu',                  cityId: 'z1', code: 'LHE-013', active: true },
  { id: 'cp114', name: 'Superior College Fateh Garh Lahore',         cityId: 'z1', code: 'LHE-014', active: true },
  { id: 'cp115', name: 'Superior College Kanganpur',                 cityId: 'z1', code: 'LHE-015', active: true },
  { id: 'cp116', name: 'Superior College Muridkay',                  cityId: 'z1', code: 'LHE-016', active: true },
  { id: 'cp117', name: 'Superior College Kot Radha Kishan',          cityId: 'z1', code: 'LHE-017', active: true },
  { id: 'cp118', name: 'Superior College DHA Phase 10 Lahore',       cityId: 'z1', code: 'LHE-018', active: true },
  // Sialkot Zone
  { id: 'cp201', name: 'Superior College Sialkot',                        cityId: 'z2', code: 'SKT-001', active: true },
  { id: 'cp202', name: 'Superior College Sialkot Gondal Campus',          cityId: 'z2', code: 'SKT-002', active: true },
  { id: 'cp203', name: 'Superior College Daska',                          cityId: 'z2', code: 'SKT-003', active: true },
  { id: 'cp204', name: 'Superior College Pasroor',                        cityId: 'z2', code: 'SKT-004', active: true },
  { id: 'cp205', name: 'Superior College Sambrial',                       cityId: 'z2', code: 'SKT-005', active: true },
  { id: 'cp206', name: 'Superior College Kingra Sialkot',                 cityId: 'z2', code: 'SKT-006', active: true },
  { id: 'cp207', name: 'Superior College HariPur',                        cityId: 'z2', code: 'SKT-007', active: true },
  { id: 'cp208', name: 'Superior College Chawinda',                       cityId: 'z2', code: 'SKT-008', active: true },
  { id: 'cp209', name: 'Superior College Qila Kallar Wala',               cityId: 'z2', code: 'SKT-009', active: true },
  { id: 'cp210', name: 'Superior College Near Imtiaz Mart Noul Mor Sialkot', cityId: 'z2', code: 'SKT-010', active: true },
  // Gujranwala Zone
  { id: 'cp301', name: 'Superior College Gujranwala',             cityId: 'z3', code: 'GWL-001', active: true },
  { id: 'cp302', name: 'Superior College Mandi Bahaudin',         cityId: 'z3', code: 'GWL-002', active: true },
  { id: 'cp303', name: 'Superior College Wazirabad',              cityId: 'z3', code: 'GWL-003', active: true },
  { id: 'cp304', name: 'Superior College Phalia',                 cityId: 'z3', code: 'GWL-004', active: true },
  { id: 'cp305', name: 'Superior College Tariq Abad Gujranwala',  cityId: 'z3', code: 'GWL-005', active: true },
  { id: 'cp306', name: 'Superior College Gujrat',                 cityId: 'z3', code: 'GWL-006', active: true },
  { id: 'cp307', name: 'Superior College Kotla Arab Ali Khan',    cityId: 'z3', code: 'GWL-007', active: true },
  { id: 'cp308', name: 'Superior College Jalal Pur Jattan',       cityId: 'z3', code: 'GWL-008', active: true },
  { id: 'cp309', name: 'Superior College Mangowal',               cityId: 'z3', code: 'GWL-009', active: true },
  { id: 'cp310', name: 'Superior College Wadala Sindhuwan',       cityId: 'z3', code: 'GWL-010', active: true },
  // DG-Khan Zone
  { id: 'cp401', name: 'Superior College D.G Khan',               cityId: 'z4', code: 'DGK-001', active: true },
  { id: 'cp402', name: 'Superior College Layyah',                 cityId: 'z4', code: 'DGK-002', active: true },
  { id: 'cp403', name: 'Superior College Chowk Server Shaheed',   cityId: 'z4', code: 'DGK-003', active: true },
  { id: 'cp404', name: 'Superior College Jampur',                 cityId: 'z4', code: 'DGK-004', active: true },
  { id: 'cp405', name: 'Superior College Sanawan',                cityId: 'z4', code: 'DGK-005', active: true },
  { id: 'cp406', name: 'Superior College Karor Lal e San',        cityId: 'z4', code: 'DGK-006', active: true },
  // Bahawalpur Zone
  { id: 'cp501', name: 'Superior College Bahawalpur',             cityId: 'z5', code: 'BWP-001', active: true },
  { id: 'cp502', name: 'Superior College Rahimyar Khan',          cityId: 'z5', code: 'BWP-002', active: true },
  { id: 'cp503', name: 'Superior College Vehari',                 cityId: 'z5', code: 'BWP-003', active: true },
  { id: 'cp504', name: 'Superior College Luddan',                 cityId: 'z5', code: 'BWP-004', active: true },
  { id: 'cp505', name: 'Superior College Multan',                 cityId: 'z5', code: 'BWP-005', active: true },
  { id: 'cp506', name: 'Superior College Garh Morre',             cityId: 'z5', code: 'BWP-006', active: true },
  { id: 'cp507', name: 'Superior College Abdul Hakim',            cityId: 'z5', code: 'BWP-007', active: true },
  { id: 'cp508', name: 'Superior College Hasilpur',               cityId: 'z5', code: 'BWP-008', active: true },
  { id: 'cp509', name: 'Superior College Khanpur',                cityId: 'z5', code: 'BWP-009', active: true },
  { id: 'cp510', name: 'Superior College Ahmadpur East',          cityId: 'z5', code: 'BWP-010', active: true },
  { id: 'cp511', name: 'Superior College Borewala',               cityId: 'z5', code: 'BWP-011', active: true },
  { id: 'cp512', name: 'Superior College Jahanian',               cityId: 'z5', code: 'BWP-012', active: true },
  { id: 'cp513', name: 'Superior College Kabirwala',              cityId: 'z5', code: 'BWP-013', active: true },
  { id: 'cp514', name: 'Superior College Bodla Sant',             cityId: 'z5', code: 'BWP-014', active: true },
  { id: 'cp515', name: 'Superior College Haroonabad',             cityId: 'z5', code: 'BWP-015', active: true },
  // Okara Zone
  { id: 'cp601', name: 'Superior College Okara',                  cityId: 'z6', code: 'OKR-001', active: true },
  { id: 'cp602', name: 'Superior College Pattoki',                cityId: 'z6', code: 'OKR-002', active: true },
  { id: 'cp603', name: 'Superior College Depalpur',               cityId: 'z6', code: 'OKR-003', active: true },
  { id: 'cp604', name: 'Superior College Arifwala',               cityId: 'z6', code: 'OKR-004', active: true },
  { id: 'cp605', name: 'Superior College Mian Channu',            cityId: 'z6', code: 'OKR-005', active: true },
  { id: 'cp606', name: 'Superior College Renala Khurd',           cityId: 'z6', code: 'OKR-006', active: true },
  { id: 'cp607', name: 'Superior College Tandlianwala',           cityId: 'z6', code: 'OKR-007', active: true },
  { id: 'cp608', name: 'Superior College Chuchak Bahma Bala',     cityId: 'z6', code: 'OKR-008', active: true },
  { id: 'cp609', name: 'Superior College Chichawatni',            cityId: 'z6', code: 'OKR-009', active: true },
  { id: 'cp610', name: 'Superior College Gaggo Mandi',            cityId: 'z6', code: 'OKR-010', active: true },
  // Sargodha Zone
  { id: 'cp701', name: 'Superior College Sargodha',               cityId: 'z7', code: 'SGD-001', active: true },
  { id: 'cp702', name: 'Superior College Jauharabad',             cityId: 'z7', code: 'SGD-002', active: true },
  { id: 'cp703', name: 'Superior College Silanwali',              cityId: 'z7', code: 'SGD-003', active: true },
  { id: 'cp704', name: 'Superior College Kot Momin',              cityId: 'z7', code: 'SGD-004', active: true },
  { id: 'cp705', name: 'Superior College Mianwali',               cityId: 'z7', code: 'SGD-005', active: true },
  { id: 'cp706', name: 'Superior College Quaidabad',              cityId: 'z7', code: 'SGD-006', active: true },
  { id: 'cp707', name: 'Superior College Pipplan',                cityId: 'z7', code: 'SGD-007', active: true },
  { id: 'cp708', name: 'Superior College Bhalwal',                cityId: 'z7', code: 'SGD-008', active: true },
  { id: 'cp709', name: 'Superior College Bhera',                  cityId: 'z7', code: 'SGD-009', active: true },
  { id: 'cp710', name: 'Superior College Kamar Mushani',          cityId: 'z7', code: 'SGD-010', active: true },
  { id: 'cp711', name: 'Superior College Noorpur Thal',           cityId: 'z7', code: 'SGD-011', active: true },
  { id: 'cp712', name: 'Superior College Malakwal',               cityId: 'z7', code: 'SGD-012', active: true },
  { id: 'cp713', name: 'Superior College Lalian',                 cityId: 'z7', code: 'SGD-013', active: true },
  { id: 'cp714', name: 'Superior College Gojra MBD',              cityId: 'z7', code: 'SGD-014', active: true },
  { id: 'cp715', name: 'Superior College Shahpur',                cityId: 'z7', code: 'SGD-015', active: true },
  { id: 'cp716', name: 'Superior College Sahiwal Sargodha',       cityId: 'z7', code: 'SGD-016', active: true },
  // Faisalabad Zone
  { id: 'cp801', name: 'Superior College Faisalabad',             cityId: 'z8', code: 'FSD-001', active: true },
  { id: 'cp802', name: 'Superior College Faisalabad City Campus', cityId: 'z8', code: 'FSD-002', active: true },
  { id: 'cp803', name: 'Superior College Jhang',                  cityId: 'z8', code: 'FSD-003', active: true },
  { id: 'cp804', name: 'Superior College Toba Tek Singh',         cityId: 'z8', code: 'FSD-004', active: true },
  { id: 'cp805', name: 'Superior College Muridwala',              cityId: 'z8', code: 'FSD-005', active: true },
  { id: 'cp806', name: 'Superior College Chiniot',                cityId: 'z8', code: 'FSD-006', active: true },
  { id: 'cp807', name: 'Superior College Faisalabad SGD Road',    cityId: 'z8', code: 'FSD-007', active: true },
  { id: 'cp808', name: 'Superior College Shahkot',                cityId: 'z8', code: 'FSD-008', active: true },
  { id: 'cp809', name: 'Superior College Jaranwala',              cityId: 'z8', code: 'FSD-009', active: true },
  { id: 'cp810', name: 'Superior College Sheikhupura',            cityId: 'z8', code: 'FSD-010', active: true },
  { id: 'cp811', name: 'Superior College Manawala',               cityId: 'z8', code: 'FSD-011', active: true },
  { id: 'cp812', name: 'Superior College Khurrianwala',           cityId: 'z8', code: 'FSD-012', active: true },
  { id: 'cp813', name: 'Superior College Pindi Bhattian',         cityId: 'z8', code: 'FSD-013', active: true },
  { id: 'cp814', name: 'Superior College Kamalia',                cityId: 'z8', code: 'FSD-014', active: true },
  { id: 'cp815', name: 'Superior College Samundri',               cityId: 'z8', code: 'FSD-015', active: true },
  { id: 'cp816', name: 'Superior College Digikot',                cityId: 'z8', code: 'FSD-016', active: true },
  // Rawalpindi Zone
  { id: 'cp901', name: 'Superior College Rawalpindi',             cityId: 'z9', code: 'RWP-001', active: true },
  { id: 'cp902', name: 'Superior College Talagang',               cityId: 'z9', code: 'RWP-002', active: true },
  { id: 'cp903', name: 'Superior College Islamabad',              cityId: 'z9', code: 'RWP-003', active: true },
  { id: 'cp904', name: 'Superior College Chakri (RWP)',           cityId: 'z9', code: 'RWP-004', active: true },
  { id: 'cp905', name: 'Superior College Pind Sultani Basal',     cityId: 'z9', code: 'RWP-005', active: true },
  { id: 'cp906', name: 'Superior College Isb Chak Shahzad',       cityId: 'z9', code: 'RWP-006', active: true },
  { id: 'cp907', name: 'Superior College Tulsa Chowk Lalazar RWP', cityId: 'z9', code: 'RWP-007', active: true },
  { id: 'cp908', name: 'Superior College Pindi Gheb',             cityId: 'z9', code: 'RWP-008', active: true },
  { id: 'cp909', name: 'Superior College Sohawa',                 cityId: 'z9', code: 'RWP-009', active: true },
  { id: 'cp910', name: 'Superior College Fateh Jang',             cityId: 'z9', code: 'RWP-010', active: true },
  { id: 'cp911', name: 'Superior College Jand',                   cityId: 'z9', code: 'RWP-011', active: true },
  { id: 'cp912', name: 'Superior College Jehlum',                 cityId: 'z9', code: 'RWP-012', active: true },
  { id: 'cp913', name: 'Superior College Hazroo',                 cityId: 'z9', code: 'RWP-013', active: true },
  { id: 'cp914', name: 'Superior College Rawalpindi Adyala Road', cityId: 'z9', code: 'RWP-014', active: true },
  { id: 'cp915', name: 'Superior College Wah Cantt',              cityId: 'z9', code: 'RWP-015', active: true },
  // KPK Zone
  { id: 'cp1001', name: 'Superior College Peshawar',              cityId: 'z10', code: 'KPK-001', active: true },
  { id: 'cp1002', name: 'Superior College Charsadda',             cityId: 'z10', code: 'KPK-002', active: true },
];

export const sections: Section[] = [
  { id: 's1',  name: 'FSc Pre-Medical A',    campusId: 'cp101', cityId: 'z1' },
  { id: 's2',  name: 'FSc Pre-Medical B',    campusId: 'cp101', cityId: 'z1' },
  { id: 's3',  name: 'FSc Pre-Engineering A', campusId: 'cp101', cityId: 'z1' },
  { id: 's4',  name: 'FSc Pre-Engineering B', campusId: 'cp101', cityId: 'z1' },
  { id: 's5',  name: 'ICS Section A',         campusId: 'cp102', cityId: 'z1' },
  { id: 's6',  name: 'ICS Section B',         campusId: 'cp102', cityId: 'z1' },
  { id: 's7',  name: 'Commerce Section A',    campusId: 'cp103', cityId: 'z1' },
  { id: 's8',  name: 'Arts Section A',        campusId: 'cp201', cityId: 'z2' },
  { id: 's9',  name: 'FSc Pre-Medical A',     campusId: 'cp301', cityId: 'z3' },
  { id: 's10', name: 'FSc Pre-Engineering A', campusId: 'cp501', cityId: 'z5' },
  { id: 's11', name: 'ICS Section A',         campusId: 'cp701', cityId: 'z7' },
  { id: 's12', name: 'Commerce Section A',    campusId: 'cp801', cityId: 'z8' },
  { id: 's13', name: 'FSc Pre-Medical A',     campusId: 'cp901', cityId: 'z9' },
  { id: 's14', name: 'ICS Section A',         campusId: 'cp1001', cityId: 'z10' },
];

export const users: User[] = [
  { id: 'u1', name: 'Dr. Zafar Ahmed', email: 'admin@superior.edu.pk', password: 'admin123', role: 'super_admin', active: true, createdAt: '2024-01-01T00:00:00Z' },
  { id: 'u2', name: 'Ms. Ayesha Khan', email: 'lahore@superior.edu.pk', password: 'city123', role: 'city_admin', cityId: 'z1', active: true, createdAt: '2024-01-02T00:00:00Z' },
  { id: 'u3', name: 'Mr. Hassan Ali', email: 'campus@superior.edu.pk', password: 'campus123', role: 'campus_admin', cityId: 'z1', campusId: 'cp101', active: true, createdAt: '2024-01-03T00:00:00Z' },
  { id: 'u4', name: 'Prof. Bilal Chaudhry', email: 'faculty@superior.edu.pk', password: 'faculty123', role: 'faculty', cityId: 'z1', campusId: 'cp101', sectionIds: ['s1', 's2'], active: true, createdAt: '2024-01-04T00:00:00Z' },
  { id: 'u5', name: 'Sara Malik', email: 'student@superior.edu.pk', password: 'student123', role: 'student', cityId: 'z1', campusId: 'cp101', sectionIds: ['s1'], enrolledCourseIds: ['cr1'], active: true, createdAt: '2024-01-05T00:00:00Z' },
  { id: 'u6', name: 'Ahmed Raza', email: 'ahmed@superior.edu.pk', password: 'student123', role: 'student', cityId: 'z1', campusId: 'cp101', sectionIds: ['s1'], enrolledCourseIds: ['cr1'], active: true, createdAt: '2024-01-06T00:00:00Z' },
  { id: 'u7', name: 'Dr. Sadia Noor', email: 'sadia@superior.edu.pk', password: 'faculty123', role: 'faculty', cityId: 'z8', campusId: 'cp801', sectionIds: ['s12'], active: true, createdAt: '2024-01-07T00:00:00Z' },
];

export const courses: Course[] = [
  { id: 'cr1', title: 'Biology XI - Cell Structure & Functions', description: 'A comprehensive course on cell biology covering structure, organelles, and cellular processes for FSc Pre-Medical students.', cityId: 'z1', campusId: 'cp101', sectionIds: ['s1', 's2'], facultyId: 'u4', status: 'published', thumbnail: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f3?w=400&q=80', createdAt: '2024-02-01T00:00:00Z' },
  { id: 'cr2', title: 'Physics XI - Mechanics & Motion', description: "Covers Newton's laws, kinematics, dynamics and energy conservation for FSc Pre-Engineering.", cityId: 'z1', campusId: 'cp101', sectionIds: ['s3'], facultyId: 'u4', status: 'published', thumbnail: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=400&q=80', createdAt: '2024-02-05T00:00:00Z' },
  { id: 'cr3', title: 'Mathematics XI - Calculus Fundamentals', description: 'Introduction to limits, derivatives, and integrals for pre-engineering students.', cityId: 'z8', campusId: 'cp801', sectionIds: ['s12'], facultyId: 'u7', status: 'published', thumbnail: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&q=80', createdAt: '2024-02-10T00:00:00Z' },
];

export const lessons: Lesson[] = [
  { id: 'l1', courseId: 'cr1', title: 'Introduction to the Cell', description: 'Overview of cell theory, prokaryotic vs eukaryotic cells.', videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8', videoDuration: 600, order: 1, resources: [{ name: 'Cell Theory Notes.pdf', url: '#' }] },
  { id: 'l2', courseId: 'cr1', title: 'Cell Organelles', description: 'Detailed study of mitochondria, nucleus, endoplasmic reticulum.', videoUrl: 'https://www.youtube.com/embed/46ZXl-V4qwY', videoDuration: 720, order: 2, resources: [{ name: 'Organelles Diagram.pdf', url: '#' }] },
  { id: 'l3', courseId: 'cr1', title: 'Cell Membrane & Transport', description: 'Phospholipid bilayer, osmosis, diffusion, active transport.', videoUrl: 'https://www.youtube.com/embed/Ptml6nmevtw', videoDuration: 540, order: 3 },
  { id: 'l4', courseId: 'cr2', title: "Newton's Laws of Motion", description: "First, second, and third laws with real-world applications.", videoUrl: 'https://www.youtube.com/embed/kKKM8Y-u7ds', videoDuration: 660, order: 1 },
  { id: 'l5', courseId: 'cr3', title: 'Limits and Continuity', description: 'Understanding limits algebraically and graphically.', videoUrl: 'https://www.youtube.com/embed/riXcZT2ICjA', videoDuration: 800, order: 1 },
];

export const quizzes: Quiz[] = [
  { id: 'q1', courseId: 'cr1', lessonId: 'l1', title: 'Quiz: Introduction to the Cell', passingScore: 60, attemptLimit: 3, timeLimitMinutes: 15, questions: [
    { id: 'qq1', text: 'Who proposed the modern cell theory?', options: ['Robert Hooke', 'Schleiden & Schwann', 'Louis Pasteur', 'Charles Darwin'], correctIndex: 1 },
    { id: 'qq2', text: 'Which type of cell has no membrane-bound nucleus?', options: ['Eukaryotic', 'Animal', 'Prokaryotic', 'Plant'], correctIndex: 2 },
    { id: 'qq3', text: 'What is the unit of life?', options: ['Tissue', 'Organ', 'Cell', 'Organism'], correctIndex: 2 },
    { id: 'qq4', text: 'Which organelle is called the powerhouse of the cell?', options: ['Ribosome', 'Nucleus', 'Mitochondria', 'Vacuole'], correctIndex: 2 },
    { id: 'qq5', text: 'Cell wall is present in:', options: ['Animal cells', 'Plant cells', 'Blood cells', 'Nerve cells'], correctIndex: 1 },
  ]},
  { id: 'q2', courseId: 'cr1', lessonId: 'l2', title: 'Quiz: Cell Organelles', passingScore: 60, attemptLimit: 3, timeLimitMinutes: 20, questions: [
    { id: 'qq6', text: 'Which organelle synthesizes proteins?', options: ['Golgi body', 'Ribosome', 'Lysosome', 'Vacuole'], correctIndex: 1 },
    { id: 'qq7', text: 'The nucleus contains:', options: ['Chlorophyll', 'DNA', 'ATP', 'Lipids'], correctIndex: 1 },
    { id: 'qq8', text: 'Golgi apparatus is involved in:', options: ['Protein synthesis', 'Energy production', 'Packaging & secretion', 'DNA replication'], correctIndex: 2 },
    { id: 'qq9', text: 'Which organelle contains digestive enzymes?', options: ['Mitochondria', 'Ribosome', 'Lysosome', 'Nucleus'], correctIndex: 2 },
    { id: 'qq10', text: 'Chloroplasts are found in:', options: ['Animal cells', 'Fungi', 'Plant cells', 'Bacteria'], correctIndex: 2 },
  ]},
];

export const assignments: Assignment[] = [
  { id: 'a1', courseId: 'cr1', quizId: 'q1', title: 'Cell Theory Research Assignment', description: 'Write a 500-word essay on the historical development of cell theory. Include contributions of at least 3 scientists. Submit as a PDF or Word document.', dueDate: '2024-12-30T23:59:00Z', maxScore: 100 },
  { id: 'a2', courseId: 'cr1', quizId: 'q2', title: 'Organelles Diagram Assignment', description: 'Draw and label a detailed diagram of an animal cell and a plant cell. Indicate the function of each organelle.', dueDate: '2024-12-31T23:59:00Z', maxScore: 100 },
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
  { id: 'n1', title: 'Welcome to Superior LMS', message: 'All campuses are now live on the new LMS platform. Please complete your profile and begin your courses.', type: 'info', scope: 'global', createdBy: 'u1', createdAt: '2024-11-01T08:00:00Z', reads: [] },
  { id: 'n2', title: 'Midterm Schedule Released', message: 'The midterm examination schedule has been released. Please check the notice board on your campus.', type: 'urgent', scope: 'city', scopeId: 'z1', createdBy: 'u2', createdAt: '2024-11-10T09:00:00Z', reads: [] },
];

export const auditLogs: AuditLog[] = [
  { id: 'al1', userId: 'u1', action: 'CREATE', entity: 'User', entityId: 'u5', details: 'Created student Sara Malik', timestamp: '2024-01-05T00:00:00Z' },
  { id: 'al2', userId: 'u4', action: 'ENROLL', entity: 'Enrollment', entityId: 'e1', details: 'Enrolled Sara Malik in Biology XI', timestamp: '2024-02-01T00:00:00Z' },
];
