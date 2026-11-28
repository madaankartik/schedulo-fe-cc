const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const TOKEN_KEY = 'schedulo_access_token';
const ROLE_KEY = 'schedulo_role';
const TEACHER_ID_KEY = 'schedulo_teacher_id';
const STUDENT_ID_KEY = 'schedulo_student_id';

export const getToken = () => window.localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => window.localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);
export const getRole = () => window.localStorage.getItem(ROLE_KEY);
export const setRole = (role) => window.localStorage.setItem(ROLE_KEY, role);
export const getTeacherId = () => window.localStorage.getItem(TEACHER_ID_KEY);
export const setTeacherId = (teacherId) => window.localStorage.setItem(TEACHER_ID_KEY, teacherId);
export const getStudentId = () => window.localStorage.getItem(STUDENT_ID_KEY);
export const setStudentId = (studentId) => window.localStorage.setItem(STUDENT_ID_KEY, studentId);
export const clearTeacherSession = () => {
  window.localStorage.removeItem(ROLE_KEY);
  window.localStorage.removeItem(TEACHER_ID_KEY);
};
export const clearStudentSession = () => {
  clearToken();
  window.localStorage.removeItem(ROLE_KEY);
  window.localStorage.removeItem(STUDENT_ID_KEY);
};

export async function authenticateStudent(email, accessCode) {
  const response = await fetch(`${API_URL}/api/v1/auth/student-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, access_code: accessCode }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Student access failed');
  setToken(data.access_token);
  setRole('student');
  setStudentId(data.student.id);
  return data;
}

export async function authenticate(path, payload) {
  const response = await fetch(`${API_URL}/api/v1/auth/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Authentication failed');
  setToken(data.access_token);
  setRole('admin');
  return data;
}

export async function getCurrentUser(token = getToken()) {
  if (!token) return null;
  const response = await fetch(`${API_URL}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) { clearToken(); return null; }
  return response.json();
}

export async function getMyOrganization(token = getToken()) {
  if (!token) return null;
  const response = await fetch(`${API_URL}/api/v1/organizations/me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error('Could not load your organization');
  return response.json();
}

export const googleLoginUrl = `${API_URL}/api/v1/auth/google/start`;
export { API_URL };
