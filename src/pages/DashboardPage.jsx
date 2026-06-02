import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAppointments, getDoctors, getDoctorSchedules } from '../api/services';
import { getRole, getUsername } from '../utils/auth';

const todayKey = () => new Date().toISOString().slice(0, 10);

const upcomingAppointments = (appointments) =>
  appointments
    .filter(appointment => new Date(appointment.startAt) >= new Date())
    .sort((left, right) => new Date(left.startAt) - new Date(right.startAt))
    .slice(0, 5);

export default function DashboardPage() {
  const role = getRole();
  const username = getUsername();
  const [appointments, setAppointments] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const appointmentData = await getAppointments();
        setAppointments(appointmentData);

        if (role === 'DOCTOR') {
          const doctors = await getDoctors();
          const currentDoctor = doctors.find(item => item.email?.toLowerCase() === username.toLowerCase());
          setDoctor(currentDoctor || null);

          if (currentDoctor) {
            const scheduleData = await getDoctorSchedules(currentDoctor.id);
            setSchedules(scheduleData);
          }
        }
      } catch (err) {
        setError(err.message || 'Error al cargar dashboard');
      }
    };

    load();
  }, [role, username]);

  const visibleAppointments = useMemo(() => {
    if (role === 'DOCTOR' && doctor) {
      return appointments.filter(appointment => appointment.doctorId?.id === doctor.id);
    }
    return appointments;
  }, [appointments, doctor, role]);

  const upcoming = upcomingAppointments(visibleAppointments);
  const todayAppointments = visibleAppointments.filter(appointment => appointment.startAt?.startsWith(todayKey()));

  if (role === 'RECEPTIONIST') {
    return (
      <div className="page-stack">
        <h1 className="page-title">Dashboard</h1>
        {error && <p className="error-message">{error}</p>}
        <section className="dashboard-grid">
          <Link to="/appointments" className="dashboard-card">
            <strong>Crear citas</strong>
            <span>Acceso rapido al registro y gestion de citas.</span>
          </Link>
          <Link to="/patients" className="dashboard-card">
            <strong>Pacientes</strong>
            <span>Consultar, crear y actualizar pacientes.</span>
          </Link>
          <Link to="/doctors" className="dashboard-card">
            <strong>Doctores</strong>
            <span>Ver doctores y horarios asignados.</span>
          </Link>
        </section>
        <AppointmentPreview title="Proximas citas" appointments={upcoming} />
      </div>
    );
  }

  if (role === 'DOCTOR') {
    return (
      <div className="page-stack">
        <h1 className="page-title">Dashboard</h1>
        {error && <p className="error-message">{error}</p>}
        <section className="dashboard-grid">
          <div className="dashboard-card">
            <strong>Agenda de hoy</strong>
            <span>{todayAppointments.length} cita(s) programadas.</span>
          </div>
          <Link to="/availability" className="dashboard-card">
            <strong>Disponibilidad</strong>
            <span>Consultar espacios por fecha y tipo de cita.</span>
          </Link>
          <div className="dashboard-card">
            <strong>Horarios asignados</strong>
            <span>{schedules.length} bloque(s) configurados.</span>
          </div>
        </section>
        <SchedulePreview schedules={schedules} />
        <AppointmentPreview title="Proximas citas" appointments={upcoming} />
      </div>
    );
  }

  return (
    <div className="page-stack">
      <h1 className="page-title">Dashboard</h1>
      {error && <p className="error-message">{error}</p>}
      <section className="dashboard-grid">
        <Link to="/users" className="dashboard-card">
          <strong>Usuarios</strong>
          <span>Crear usuarios administrativos por rol.</span>
        </Link>
        <Link to="/appointments" className="dashboard-card">
          <strong>Citas</strong>
          <span>{appointments.length} cita(s) registradas.</span>
        </Link>
        <Link to="/reports" className="dashboard-card">
          <strong>Reportes</strong>
          <span>Indicadores operativos y administrativos.</span>
        </Link>
      </section>
      <AppointmentPreview title="Proximas citas" appointments={upcoming} />
    </div>
  );
}

function AppointmentPreview({ title, appointments }) {
  return (
    <section className="card">
      <h2 className="section-title">{title}</h2>
      {!appointments.length && <p className="empty-state">No hay citas proximas.</p>}
      <div className="compact-list">
        {appointments.map(appointment => (
          <div key={appointment.id} className="compact-row">
            <span>{appointment.patientId?.name} con {appointment.doctorId?.name}</span>
            <strong>{new Date(appointment.startAt).toLocaleString()}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function SchedulePreview({ schedules }) {
  return (
    <section className="card">
      <h2 className="section-title">Horarios asignados</h2>
      {!schedules.length && <p className="empty-state">No hay horarios asignados.</p>}
      <div className="compact-list">
        {schedules.map(schedule => (
          <div key={schedule.id} className="compact-row">
            <span>{schedule.dayOfWeek}</span>
            <strong>{schedule.startTime} - {schedule.endTime}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
