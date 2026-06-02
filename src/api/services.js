const BASE_URL = 'http://localhost:8080';

const buildUrl = (path, params) => {
  const url = new URL(path, BASE_URL);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, value);
      }
    });
  }

  return url.toString();
};

const parseJson = async (response) => {
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

const request = async (path, options = {}) => {
  const hasBody = Object.prototype.hasOwnProperty.call(options, 'body');
  const token = localStorage.getItem('token');
  const headers = {
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const response = await fetch(buildUrl(path, options.params), {
    method: options.method || 'GET',
    headers,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });
  const data = await parseJson(response);

  if (!response.ok) {
    throw new Error(data?.message || 'Error en la solicitud');
  }

  return data;
};

const writeRequest = (path, method, data = {}) =>
  request(path, { method, body: data });

// Auth
export const login = (data) => writeRequest('/api/auth/login', 'POST', data);

// Users
export const createUser = (data) => writeRequest('/api/users', 'POST', data);
export const getRoles = () => request('/api/users/roles');

// Patients
export const getPatients = () => request('/api/patients');
export const getPatient = (id) => request(`/api/patients/${id}`);
export const searchPatients = (q) => request('/api/patients/search', { params: { q } });
export const createPatient = (data) => writeRequest('/api/patients', 'POST', data);
export const updatePatient = (id, data) => writeRequest(`/api/patients/${id}`, 'PUT', data);

// Specialties
export const getSpecialties = () => request('/api/specialties');
export const createSpecialty = (data) => writeRequest('/api/specialties', 'POST', data);
export const updateSpecialty = (id, data) => writeRequest(`/api/specialties/${id}`, 'PUT', data);
export const deactivateSpecialty = (id) => request(`/api/specialties/${id}/desactivar`, { method: 'PATCH' });

// Doctors
export const getDoctors = () => request('/api/doctors');
export const getDoctor = (id) => request(`/api/doctors/${id}`);
export const searchDoctors = (q) => request('/api/doctors/search', { params: { q } });
export const createDoctor = (data) => writeRequest('/api/doctors', 'POST', data);
export const updateDoctor = (id, data) => writeRequest(`/api/doctors/${id}`, 'PUT', data);

// Offices
export const getOffices = () => request('/api/offices');
export const createOffice = (data) => writeRequest('/api/offices', 'POST', data);
export const updateOffice = (id, data) => writeRequest(`/api/offices/${id}`, 'PUT', data);

// Appointment Types
export const getAppointmentTypes = () => request('/api/appointment-types');
export const createAppointmentType = (data) => writeRequest('/api/appointment-types', 'POST', data);
export const updateAppointmentType = (id, data) => writeRequest(`/api/appointment-types/${id}`, 'PUT', data);
export const deactivateAppointmentType = (id) => request(`/api/appointment-types/${id}/desactivar`, { method: 'PATCH' });

// Doctor Schedules
export const getDoctorSchedules = (doctorId) => request(`/api/doctors/${doctorId}/schedules`);
export const createDoctorSchedule = (doctorId, data) =>
  writeRequest(`/api/doctors/${doctorId}/schedules`, 'POST', data);
export const updateDoctorSchedule = (doctorId, scheduleId, data) =>
  writeRequest(`/api/doctors/${doctorId}/schedules/${scheduleId}`, 'PUT', data);
export const deleteDoctorSchedule = (doctorId, scheduleId) =>
  request(`/api/doctors/${doctorId}/schedules/${scheduleId}`, { method: 'DELETE' });

// Appointments
export const getAppointments = (status) => request('/api/appointments', { params: { status } });
export const getAppointment = (id) => request(`/api/appointments/${id}`);
export const createAppointment = (data) => writeRequest('/api/appointments', 'POST', data);
export const confirmAppointment = (id) => writeRequest(`/api/appointments/${id}/confirm`, 'PUT');
export const cancelAppointment = (id, data) => writeRequest(`/api/appointments/${id}/cancel`, 'PUT', data);
export const completeAppointment = (id, data) => writeRequest(`/api/appointments/${id}/complete`, 'PUT', data);
export const noShowAppointment = (id) => writeRequest(`/api/appointments/${id}/no-show`, 'PUT');

// Availability
export const getAvailableSlots = (doctorId, date, appointmentTypeId) =>
  request(`/api/availability/doctors/${doctorId}`, { params: { date, appointmentTypeId } });

// Reports
export const getOfficeOccupancy = (start, end) =>
  request('/api/reports/office-occupancy', { params: { start, end } });
export const getDoctorProductivity = () => request('/api/reports/doctor-productivity');
export const getNoShowPatients = (start, end) =>
  request('/api/reports/no-show-patients', { params: { start, end } });
