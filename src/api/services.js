import client from './client';

// ── Patients ──────────────────────────────────────────────
export const getPatients = () => client.get('/api/patients');
export const getPatient = (id) => client.get(`/api/patients/${id}`);
export const createPatient = (data) => client.post('/api/patients', data);
export const updatePatient = (id, data) => client.put(`/api/patients/${id}`, data);

// ── Specialties ───────────────────────────────────────────
export const getSpecialties = () => client.get('/api/specialties');
export const createSpecialty = (data) => client.post('/api/specialties', data);

// ── Doctors ───────────────────────────────────────────────
export const getDoctors = () => client.get('/api/doctors');
export const getDoctor = (id) => client.get(`/api/doctors/${id}`);
export const createDoctor = (data) => client.post('/api/doctors', data);
export const updateDoctor = (id, data) => client.put(`/api/doctors/${id}`, data);

// ── Offices ───────────────────────────────────────────────
export const getOffices = () => client.get('/api/offices');
export const createOffice = (data) => client.post('/api/offices', data);
export const updateOffice = (id, data) => client.put(`/api/offices/${id}`, data);

// ── Appointment Types ─────────────────────────────────────
export const getAppointmentTypes = () => client.get('/api/appointment-types');
export const createAppointmentType = (data) => client.post('/api/appointment-types', data);

// ── Doctor Schedules ──────────────────────────────────────
export const getDoctorSchedules = (doctorId) => client.get(`/api/doctors/${doctorId}/schedules`);
export const createDoctorSchedule = (doctorId, data) => client.post(`/api/doctors/${doctorId}/schedules`, data);

// ── Appointments ──────────────────────────────────────────
export const getAppointments = () => client.get('/api/appointments');
export const getAppointment = (id) => client.get(`/api/appointments/${id}`);
export const createAppointment = (data) => client.post('/api/appointments', data);
export const confirmAppointment = (id) => client.put(`/api/appointments/${id}/confirm`);
export const cancelAppointment = (id, data) => client.put(`/api/appointments/${id}/cancel`, data);
export const completeAppointment = (id, data) => client.put(`/api/appointments/${id}/complete`, data);
export const noShowAppointment = (id) => client.put(`/api/appointments/${id}/no-show`);

// ── Availability ──────────────────────────────────────────
export const getAvailableSlots = (doctorId, date, appointmentTypeId) =>
  client.get(`/api/availability/doctors/${doctorId}`, { params: { date, appointmentTypeId } });

// ── Reports ───────────────────────────────────────────────
export const getOfficeOccupancy = (start, end) =>
  client.get('/api/reports/office-occupancy', { params: { start, end } });
export const getDoctorProductivity = () => client.get('/api/reports/doctor-productivity');
export const getNoShowPatients = (start, end) =>
  client.get('/api/reports/no-show-patients', { params: { start, end } });
