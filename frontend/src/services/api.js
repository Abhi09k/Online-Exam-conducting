import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (studentData) => api.post('/auth/register', studentData),
  getMe: () => api.get('/auth/me'),
};

export const examAPI = {
  getAll: () => api.get('/exams'),
  getById: (id) => api.get(`/exams/${id}`),
  create: (examData) => api.post('/exams', examData),
  update: (id, examData) => api.put(`/exams/${id}`, examData),
  delete: (id) => api.delete(`/exams/${id}`),
};
// Add these to the existing API exports

export const eligibleCandidateAPI = {
  add: (examId, candidateData) => api.post('/eligible-candidates', { examId, ...candidateData }),
  getByExam: (examId) => api.get(`/eligible-candidates/exam/${examId}`),
  remove: (candidateId) => api.delete(`/eligible-candidates/${candidateId}`),
  bulkAdd: (examId, studentIds) => api.post('/eligible-candidates/bulk', { examId, studentIds })
};

export const onlineExamAPI = {
  start: (examId) => api.post('/online-exam/start', { examId }),
  submitAnswer: (attemptId, questionIndex, selectedAnswer) => 
    api.post('/online-exam/submit-answer', { attemptId, questionIndex, selectedAnswer }),
  submitExam: (attemptId) => api.post('/online-exam/submit-exam', { attemptId }),
  getAttempt: (attemptId) => api.get(`/online-exam/attempt/${attemptId}`),
  getMyAttempts: () => api.get('/online-exam/my-attempts'),
  getResults: (examId) => api.get(`/online-exam/results/${examId}`)
};

export const hallTicketAPI = {
  generate: (studentId, examId) => api.post('/halltickets/generate', { studentId, examId }),
  getByStudent: (studentId) => api.get(`/halltickets/student/${studentId}`),
  getAll: () => api.get('/halltickets'),
  verify: (qrData) => api.post('/halltickets/verify', { qrData }),
  getById: (id) => api.get(`/halltickets/${id}`),
};

export const studentAPI = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  update: (id, studentData) => api.put(`/students/${id}`, studentData),
  delete: (id) => api.delete(`/students/${id}`),
};

export default api;