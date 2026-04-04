import { Hono } from 'hono'
import { getSessionUser } from './auth'
import {
  cities, campuses, sections, courses, lessons,
  quizzes, assignments, enrollments, videoProgress,
  quizAttempts, assignmentSubmissions, notifications,
  users, auditLogs,
  type User, type VideoProgress, type QuizAttempt,
  type AssignmentSubmission, type Enrollment, type AuditLog,
  type Notification
} from '../data/store'

const api = new Hono()

// ── Auth Middleware ──────────────────────────────────────
api.use('*', async (c, next) => {
  const sessionId = c.req.header('x-session-id') || ''
  const user = getSessionUser(sessionId)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  c.set('user', user)
  await next()
})

// ── Cities ───────────────────────────────────────────────
api.get('/cities', (c) => c.json(cities))

api.post('/cities', async (c) => {
  const user = c.get('user') as User
  if (user.role !== 'super_admin') return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const newCity = { id: 'z' + Date.now(), name: body.name, code: body.code || body.name.substring(0,3).toUpperCase() }
  cities.push(newCity)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'City', entityId: newCity.id, details: `Created city/zone: ${newCity.name}`, timestamp: new Date().toISOString() })
  return c.json(newCity, 201)
})

api.patch('/cities/:id', async (c) => {
  const user = c.get('user') as User
  if (user.role !== 'super_admin') return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = cities.findIndex(z => z.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(cities[idx], body)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'UPDATE', entity: 'City', entityId: id, details: `Updated city/zone: ${cities[idx].name}`, timestamp: new Date().toISOString() })
  return c.json(cities[idx])
})

api.delete('/cities/:id', async (c) => {
  const user = c.get('user') as User
  if (user.role !== 'super_admin') return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = cities.findIndex(z => z.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  cities.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'City', entityId: id, details: `Deleted city/zone id: ${id}`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Campuses ─────────────────────────────────────────────
api.get('/campuses', (c) => {
  const user = c.get('user') as User
  if (user.role === 'super_admin') return c.json(campuses)
  return c.json(campuses.filter(cp => cp.cityId === user.cityId))
})

api.post('/campuses', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const cityId = user.role === 'super_admin' ? body.cityId : user.cityId
  const city = cities.find(z => z.id === cityId)
  if (!city) return c.json({ error: 'City not found' }, 404)
  const campusCount = campuses.filter(cp => cp.cityId === cityId).length + 1
  const newCampus = { id: 'cp' + Date.now(), name: body.name, cityId, code: body.code || city.code + '-' + String(campusCount).padStart(3,'0'), active: true }
  campuses.push(newCampus)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'Campus', entityId: newCampus.id, details: `Created campus: ${newCampus.name}`, timestamp: new Date().toISOString() })
  return c.json(newCampus, 201)
})

api.patch('/campuses/:id', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = campuses.findIndex(cp => cp.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(campuses[idx], body)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'UPDATE', entity: 'Campus', entityId: id, details: `Updated campus: ${campuses[idx].name}`, timestamp: new Date().toISOString() })
  return c.json(campuses[idx])
})

api.delete('/campuses/:id', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = campuses.findIndex(cp => cp.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  campuses.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'Campus', entityId: id, details: `Deleted campus id: ${id}`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Sections ─────────────────────────────────────────────
api.get('/sections', (c) => {
  const user = c.get('user') as User
  if (user.role === 'super_admin') return c.json(sections)
  if (user.role === 'city_admin') return c.json(sections.filter(s => s.cityId === user.cityId))
  if (user.role === 'campus_admin') return c.json(sections.filter(s => s.campusId === user.campusId))
  return c.json(sections.filter(s => user.sectionIds?.includes(s.id)))
})

api.post('/sections', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin','campus_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const campus = campuses.find(cp => cp.id === body.campusId)
  if (!campus) return c.json({ error: 'Campus not found' }, 404)
  const newSection = { id: 's' + Date.now(), name: body.name, campusId: body.campusId, cityId: campus.cityId, grade: body.grade || '' }
  sections.push(newSection)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'Section', entityId: newSection.id, details: `Created section: ${newSection.name} in campus ${campus.name}`, timestamp: new Date().toISOString() })
  return c.json(newSection, 201)
})

api.patch('/sections/:id', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin','campus_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = sections.findIndex(s => s.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(sections[idx], body)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'UPDATE', entity: 'Section', entityId: id, details: `Updated section: ${sections[idx].name}`, timestamp: new Date().toISOString() })
  return c.json(sections[idx])
})

api.delete('/sections/:id', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin','city_admin','campus_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = sections.findIndex(s => s.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  sections.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'Section', entityId: id, details: `Deleted section id: ${id}`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Users ─────────────────────────────────────────────────
api.get('/users', (c) => {
  const user = c.get('user') as User
  const safeUsers = users.map(({ password: _, ...u }) => u)
  if (user.role === 'super_admin') return c.json(safeUsers)
  if (user.role === 'city_admin') return c.json(safeUsers.filter(u => u.cityId === user.cityId))
  if (user.role === 'campus_admin') return c.json(safeUsers.filter(u => u.campusId === user.campusId))
  return c.json([])
})

api.post('/users', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'city_admin', 'campus_admin', 'faculty'].includes(user.role)) {
    return c.json({ error: 'Forbidden' }, 403)
  }
  const body = await c.req.json()
  const newUser: User = {
    id: 'u' + Date.now(),
    ...body,
    active: true,
    createdAt: new Date().toISOString()
  }
  users.push(newUser)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'User', entityId: newUser.id, details: `Created ${newUser.role} ${newUser.name}`, timestamp: new Date().toISOString() })
  const { password: _, ...safe } = newUser
  return c.json(safe, 201)
})

api.patch('/users/:id', async (c) => {
  const user = c.get('user') as User
  const id = c.req.param('id')
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(users[idx], body)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'UPDATE', entity: 'User', entityId: id, details: `Updated user ${id}`, timestamp: new Date().toISOString() })
  const { password: _, ...safe } = users[idx]
  return c.json(safe)
})

// ── Courses ───────────────────────────────────────────────
api.get('/courses', (c) => {
  const user = c.get('user') as User
  if (user.role === 'super_admin') return c.json(courses)
  if (user.role === 'city_admin') return c.json(courses.filter(cr => cr.cityId === user.cityId))
  if (user.role === 'campus_admin') return c.json(courses.filter(cr => cr.campusId === user.campusId))
  if (user.role === 'faculty') return c.json(courses.filter(cr => cr.facultyId === user.id))
  // Student: only enrolled courses
  const enrolled = enrollments.filter(e => e.studentId === user.id).map(e => e.courseId)
  return c.json(courses.filter(cr => enrolled.includes(cr.id)))
})

api.post('/courses', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'campus_admin', 'faculty'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const newCourse = { id: 'cr' + Date.now(), ...body, createdAt: new Date().toISOString() }
  courses.push(newCourse)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'Course', entityId: newCourse.id, details: `Created course "${newCourse.title}"`, timestamp: new Date().toISOString() })
  return c.json(newCourse, 201)
})

api.patch('/courses/:id', async (c) => {
  const user = c.get('user') as User
  const id = c.req.param('id')
  const idx = courses.findIndex(cr => cr.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(courses[idx], body)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'UPDATE', entity: 'Course', entityId: id, details: `Updated course status to "${body.status}"`, timestamp: new Date().toISOString() })
  return c.json(courses[idx])
})

// ── Lessons ───────────────────────────────────────────────
api.get('/courses/:courseId/lessons', (c) => {
  const courseId = c.req.param('courseId')
  return c.json(lessons.filter(l => l.courseId === courseId).sort((a, b) => a.order - b.order))
})

api.post('/courses/:courseId/lessons', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const courseId = c.req.param('courseId')
  const body = await c.req.json()
  const maxOrder = lessons.filter(l => l.courseId === courseId).reduce((m, l) => Math.max(m, l.order), 0)
  const newLesson = { id: 'l' + Date.now(), courseId, ...body, order: body.order || maxOrder + 1 }
  lessons.push(newLesson)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'Lesson', entityId: newLesson.id, details: `Added lesson "${newLesson.title}" to course ${courseId}`, timestamp: new Date().toISOString() })
  return c.json(newLesson, 201)
})

api.patch('/lessons/:id', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = lessons.findIndex(l => l.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const body = await c.req.json()
  Object.assign(lessons[idx], body)
  return c.json(lessons[idx])
})

api.delete('/lessons/:id', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = lessons.findIndex(l => l.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const lessonTitle = lessons[idx].title
  lessons.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'Lesson', entityId: id, details: `Deleted lesson "${lessonTitle}"`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Quizzes ───────────────────────────────────────────────
api.get('/courses/:courseId/quizzes', (c) => {
  const courseId = c.req.param('courseId')
  return c.json(quizzes.filter(q => q.courseId === courseId))
})

api.post('/courses/:courseId/quizzes', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const courseId = c.req.param('courseId')
  const body = await c.req.json()
  const newQuiz = { id: 'q' + Date.now(), courseId, ...body }
  quizzes.push(newQuiz)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'CREATE', entity: 'Quiz', entityId: newQuiz.id, details: `Created quiz "${newQuiz.title}" for course ${courseId}`, timestamp: new Date().toISOString() })
  return c.json(newQuiz, 201)
})

api.delete('/quizzes/:id', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = quizzes.findIndex(q => q.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const quizTitle = quizzes[idx].title
  quizzes.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'Quiz', entityId: id, details: `Deleted quiz "${quizTitle}"`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Assignments ───────────────────────────────────────────
api.get('/courses/:courseId/assignments', (c) => {
  const courseId = c.req.param('courseId')
  return c.json(assignments.filter(a => a.courseId === courseId))
})

api.post('/courses/:courseId/assignments', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const courseId = c.req.param('courseId')
  const body = await c.req.json()
  const newAssignment = { id: 'a' + Date.now(), courseId, ...body }
  assignments.push(newAssignment)
  return c.json(newAssignment, 201)
})

api.delete('/courses/:courseId/assignments/:assignmentId', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const assignmentId = c.req.param('assignmentId')
  const idx = assignments.findIndex(a => a.id === assignmentId)
  if (idx === -1) return c.json({ error: 'Assignment not found' }, 404)
  assignments.splice(idx, 1)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'DELETE', entity: 'Assignment', entityId: assignmentId, details: `${user.name} deleted assignment ${assignmentId}`, timestamp: new Date().toISOString() })
  return c.json({ success: true })
})

// ── Video Progress ─────────────────────────────────────────
api.post('/progress/video', async (c) => {
  const user = c.get('user') as User
  const { lessonId, courseId, watchedSeconds, totalSeconds } = await c.req.json()
  const existing = videoProgress.find(vp => vp.studentId === user.id && vp.lessonId === lessonId)
  const completed = watchedSeconds / totalSeconds >= 0.8
  if (existing) {
    existing.watchedSeconds = Math.max(existing.watchedSeconds, watchedSeconds)
    existing.completed = existing.watchedSeconds / existing.totalSeconds >= 0.8
    existing.lastWatched = new Date().toISOString()
    return c.json(existing)
  }
  const newProgress: VideoProgress = {
    id: 'vp' + Date.now(), studentId: user.id, lessonId, courseId,
    watchedSeconds, totalSeconds, completed, lastWatched: new Date().toISOString()
  }
  videoProgress.push(newProgress)
  return c.json(newProgress, 201)
})

api.get('/progress/video/:courseId', (c) => {
  const user = c.get('user') as User
  const courseId = c.req.param('courseId')
  return c.json(videoProgress.filter(vp => vp.studentId === user.id && vp.courseId === courseId))
})

// ── Quiz Attempts ─────────────────────────────────────────
api.get('/quiz-attempts/:quizId', (c) => {
  const user = c.get('user') as User
  const quizId = c.req.param('quizId')
  if (user.role === 'student') {
    return c.json(quizAttempts.filter(qa => qa.quizId === quizId && qa.studentId === user.id))
  }
  return c.json(quizAttempts.filter(qa => qa.quizId === quizId))
})

api.post('/quiz-attempts', async (c) => {
  const user = c.get('user') as User
  if (user.role !== 'student') return c.json({ error: 'Forbidden' }, 403)
  const { quizId, courseId, answers } = await c.req.json()
  
  const quiz = quizzes.find(q => q.id === quizId)
  if (!quiz) return c.json({ error: 'Quiz not found' }, 404)
  
  // Check attempt limit
  const prev = quizAttempts.filter(qa => qa.quizId === quizId && qa.studentId === user.id)
  if (prev.length >= quiz.attemptLimit) return c.json({ error: 'Attempt limit reached' }, 400)
  
  // Check video progress gate
  const vp = videoProgress.find(v => v.studentId === user.id && v.lessonId === quiz.lessonId)
  if (!vp || !vp.completed) return c.json({ error: 'Must watch 80% of the video first' }, 400)
  
  // Auto-grade
  let correct = 0
  answers.forEach((ans: number, i: number) => {
    if (quiz.questions[i] && ans === quiz.questions[i].correctIndex) correct++
  })
  const score = Math.round((correct / quiz.questions.length) * 100)
  const passed = score >= quiz.passingScore
  
  const attempt: QuizAttempt = {
    id: 'qa' + Date.now(), studentId: user.id, quizId, courseId,
    answers, score, passed, attemptNumber: prev.length + 1,
    submittedAt: new Date().toISOString()
  }
  quizAttempts.push(attempt)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'SUBMIT', entity: 'QuizAttempt', entityId: attempt.id, details: `${user.name} submitted quiz ${quizId} - Score: ${score}%`, timestamp: new Date().toISOString() })
  return c.json(attempt, 201)
})

// ── Assignment Submissions ────────────────────────────────
api.get('/submissions', (c) => {
  const user = c.get('user') as User
  if (user.role === 'student') return c.json(assignmentSubmissions.filter(s => s.studentId === user.id))
  if (user.role === 'faculty') {
    const myCourseIds = courses.filter(cr => cr.facultyId === user.id).map(cr => cr.id)
    return c.json(assignmentSubmissions.filter(s => myCourseIds.includes(s.courseId)))
  }
  return c.json(assignmentSubmissions)
})

api.post('/submissions', async (c) => {
  const user = c.get('user') as User
  if (user.role !== 'student') return c.json({ error: 'Forbidden' }, 403)
  const { assignmentId, courseId, text, fileOriginalName, filePdfData, filePdfType } = await c.req.json()
  
  // Check quiz gate
  const assignment = assignments.find(a => a.id === assignmentId)
  if (!assignment) return c.json({ error: 'Assignment not found' }, 404)
  const passed = quizAttempts.some(qa => qa.quizId === assignment.quizId && qa.studentId === user.id && qa.passed)
  if (!passed) return c.json({ error: 'Must pass the quiz first' }, 400)
  
  const sub: AssignmentSubmission = {
    id: 'sub' + Date.now(), studentId: user.id, assignmentId, courseId,
    text, fileOriginalName, filePdfData, filePdfType, status: 'submitted',
    submittedAt: new Date().toISOString()
  }
  assignmentSubmissions.push(sub)
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'SUBMIT', entity: 'Assignment', entityId: sub.id, details: `${user.name} submitted assignment ${assignmentId}${fileOriginalName ? ' with file: ' + fileOriginalName : ''}`, timestamp: new Date().toISOString() })
  return c.json(sub, 201)
})

api.patch('/submissions/:id/grade', async (c) => {
  const user = c.get('user') as User
  if (!['faculty', 'campus_admin', 'super_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = assignmentSubmissions.findIndex(s => s.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  const { score, feedback, status } = await c.req.json()
  Object.assign(assignmentSubmissions[idx], { score, feedback, status, gradedAt: new Date().toISOString() })
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'GRADE', entity: 'AssignmentSubmission', entityId: id, details: `Graded submission ${id}: ${score} pts - ${status}`, timestamp: new Date().toISOString() })
  return c.json(assignmentSubmissions[idx])
})

// ── Enrollments ───────────────────────────────────────────
api.get('/enrollments', (c) => {
  const user = c.get('user') as User
  if (user.role === 'student') return c.json(enrollments.filter(e => e.studentId === user.id))
  return c.json(enrollments)
})

api.post('/enrollments', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'campus_admin', 'faculty'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const { studentId, courseId } = await c.req.json()
  if (enrollments.some(e => e.studentId === studentId && e.courseId === courseId)) {
    return c.json({ error: 'Already enrolled' }, 400)
  }
  const enrollment: Enrollment = { id: 'e' + Date.now(), studentId, courseId, enrolledAt: new Date().toISOString(), enrolledBy: user.id }
  enrollments.push(enrollment)
  
  // Update student's enrolledCourseIds
  const student = users.find(u => u.id === studentId)
  if (student) {
    if (!student.enrolledCourseIds) student.enrolledCourseIds = []
    if (!student.enrolledCourseIds.includes(courseId)) student.enrolledCourseIds.push(courseId)
  }
  auditLogs.push({ id: 'al' + Date.now(), userId: user.id, action: 'ENROLL', entity: 'Enrollment', entityId: enrollment.id, details: `Enrolled student ${studentId} in course ${courseId}`, timestamp: new Date().toISOString() })
  return c.json(enrollment, 201)
})

api.delete('/enrollments/:id', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'campus_admin', 'faculty'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const id = c.req.param('id')
  const idx = enrollments.findIndex(e => e.id === id)
  if (idx === -1) return c.json({ error: 'Not found' }, 404)
  enrollments.splice(idx, 1)
  return c.json({ success: true })
})

// ── Notifications ─────────────────────────────────────────
api.get('/notifications', (c) => {
  const user = c.get('user') as User
  const userNotifs = notifications.filter(n => {
    if (n.scope === 'global') return true
    if (n.scope === 'city' && n.scopeId === user.cityId) return true
    if (n.scope === 'campus' && n.scopeId === user.campusId) return true
    if (n.scope === 'section' && user.sectionIds?.includes(n.scopeId || '')) return true
    if (n.scope === 'course' && user.enrolledCourseIds?.includes(n.scopeId || '')) return true
    if (n.scope === 'individual' && n.scopeId === user.id) return true
    return false
  })
  return c.json(userNotifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
})

api.post('/notifications', async (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'city_admin', 'campus_admin', 'faculty'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  const body = await c.req.json()
  const newNotif: Notification = { id: 'n' + Date.now(), ...body, createdBy: user.id, createdAt: new Date().toISOString(), reads: [] }
  notifications.push(newNotif)
  return c.json(newNotif, 201)
})

api.post('/notifications/:id/read', async (c) => {
  const user = c.get('user') as User
  const id = c.req.param('id')
  const notif = notifications.find(n => n.id === id)
  if (notif && !notif.reads.includes(user.id)) notif.reads.push(user.id)
  return c.json({ success: true })
})

// ── Audit Logs ────────────────────────────────────────────
api.get('/audit-logs', (c) => {
  const user = c.get('user') as User
  if (!['super_admin', 'campus_admin'].includes(user.role)) return c.json({ error: 'Forbidden' }, 403)
  return c.json(auditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()))
})

// ── Dashboard Stats ───────────────────────────────────────
api.get('/stats', (c) => {
  const user = c.get('user') as User
  
  const scopedCampuses = user.role === 'super_admin' ? campuses :
    campuses.filter(cp => cp.cityId === user.cityId)
  
  const scopedUsers = user.role === 'super_admin' ? users :
    users.filter(u => u.cityId === user.cityId)
  
  const scopedCourses = user.role === 'super_admin' ? courses :
    user.role === 'city_admin' ? courses.filter(cr => cr.cityId === user.cityId) :
    user.role === 'campus_admin' ? courses.filter(cr => cr.campusId === user.campusId) :
    courses.filter(cr => cr.facultyId === user.id)
  
  const stats = {
    totalCampuses: scopedCampuses.filter(cp => cp.active).length,
    totalStudents: scopedUsers.filter(u => u.role === 'student' && u.active).length,
    totalFaculty: scopedUsers.filter(u => u.role === 'faculty' && u.active).length,
    totalCourses: scopedCourses.filter(cr => cr.status === 'published').length,
    totalEnrollments: enrollments.length,
    quizPassRate: quizAttempts.length > 0
      ? Math.round((quizAttempts.filter(qa => qa.passed).length / quizAttempts.length) * 100) : 0,
    videoCompletionRate: videoProgress.length > 0
      ? Math.round((videoProgress.filter(vp => vp.completed).length / videoProgress.length) * 100) : 0,
    pendingSubmissions: assignmentSubmissions.filter(s => s.status === 'submitted').length,
    recentActivity: auditLogs.slice(-5).reverse(),
  }
  return c.json(stats)
})

// ── Student Progress ──────────────────────────────────────
api.get('/my-progress', (c) => {
  const user = c.get('user') as User
  if (user.role !== 'student') return c.json({ error: 'Forbidden' }, 403)
  
  const myEnrollments = enrollments.filter(e => e.studentId === user.id)
  const progress = myEnrollments.map(en => {
    const course = courses.find(cr => cr.id === en.courseId)
    const courseLessons = lessons.filter(l => l.courseId === en.courseId)
    const myVideoProgress = videoProgress.filter(vp => vp.studentId === user.id && vp.courseId === en.courseId)
    const myQuizAttempts = quizAttempts.filter(qa => qa.studentId === user.id && qa.courseId === en.courseId)
    const mySubmissions = assignmentSubmissions.filter(s => s.studentId === user.id && s.courseId === en.courseId)
    
    const completedLessons = myVideoProgress.filter(vp => vp.completed).length
    const totalLessons = courseLessons.length
    const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0
    
    return {
      enrollment: en,
      course,
      totalLessons,
      completedLessons,
      overallProgress,
      quizzesPassed: myQuizAttempts.filter(qa => qa.passed).length,
      assignmentsSubmitted: mySubmissions.length,
      assignmentsGraded: mySubmissions.filter(s => s.status === 'graded').length,
    }
  })
  return c.json(progress)
})

export default api
