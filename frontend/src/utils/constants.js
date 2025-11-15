// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Exam Types
export const EXAM_TYPES = {
  MIDTERM: 'midterm',
  FINAL: 'final',
  QUIZ: 'quiz',
  ASSIGNMENT: 'assignment'
};

// Courses
export const COURSES = {
  BSC_CS: 'B.Sc Computer Science',
  BCA: 'BCA',
  MSC_CS: 'M.Sc Computer Science',
  BTECH_CS: 'B.Tech Computer Science',
  MTECH_CS: 'M.Tech Computer Science',
  OTHER: 'Other'
};

// Semesters
export const SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester'
];

// Exam Durations (in minutes)
export const EXAM_DURATIONS = [
  30, 45, 60, 90, 120, 150, 180
];

// Question Types
export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  SHORT_ANSWER: 'short_answer',
  ESSAY: 'essay'
};

// Hall Ticket Status
export const TICKET_STATUS = {
  ACTIVE: 'active',
  USED: 'used',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled'
};

// Validation Patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  STUDENT_ID: /^[A-Z0-9]{6,12}$/,
  ROLL_NUMBER: /^[A-Z0-9]{3,15}$/
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  SETTINGS: 'app_settings'
};

// Default Pagination
export const PAGINATION = {
  PAGE_SIZE: 10,
  PAGE_SIZES: [5, 10, 25, 50]
};

// Export all constants as default
// eslint-disable-next-line import/no-anonymous-default-export
export default {
  API_BASE_URL,
  EXAM_TYPES,
  COURSES,
  SEMESTERS,
  EXAM_DURATIONS,
  QUESTION_TYPES,
  TICKET_STATUS,
  VALIDATION_PATTERNS,
  STORAGE_KEYS,
  PAGINATION
};