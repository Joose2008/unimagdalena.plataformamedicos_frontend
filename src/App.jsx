import { useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import DoctorSchedulesPage from './pages/DoctorSchedulesPage';
import SpecialtiesPage from './pages/SpecialtiesPage';
import OfficesPage from './pages/OfficesPage';
import AppointmentTypesPage from './pages/AppointmentTypesPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AvailabilityPage from './pages/AvailabilityPage';
import ReportsPage from './pages/ReportsPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import { getRole, getToken, getUsername, logout } from './utils/auth';

const navItems = [
  { to: '/', label: 'Dashboard', roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
  { to: '/users', label: 'Usuarios', roles: ['ADMIN'] },
  { to: '/patients', label: 'Pacientes', roles: ['ADMIN', 'RECEPTIONIST'] },
  { to: '/doctors', label: 'Doctores', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { to: '/specialties', label: 'Especialidades', roles: ['ADMIN'] },
  { to: '/offices', label: 'Consultorios', roles: ['ADMIN'] },
  { to: '/appointment-types', label: 'Tipos de Cita', roles: ['ADMIN'] },
  { to: '/appointments', label: 'Citas', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { to: '/availability', label: 'Disponibilidad', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { to: '/reports', label: 'Reportes', roles: ['ADMIN'] },
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getToken()));
  const username = getUsername();
  const role = getRole();

  const handleLogin = () => {
    setIsAuthenticated(Boolean(getToken()));
  };

  const handleLogout = () => {
    logout();
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <h1 className="sidebar-title">Consultorios<br/>Universitarios</h1>
            {(username || role) && (
              <div className="sidebar-user">
                {username && <p>{username}</p>}
                {role && <p>{role}</p>}
              </div>
            )}
          </div>
          <nav className="sidebar-nav">
            {navItems.filter(item => item.roles.includes(role)).map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `sidebar-link${isActive ? ' sidebar-link-active' : ''}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">
            <button onClick={handleLogout} className="btn btn-soft-neutral btn-full">Cerrar sesion</button>
          </div>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/doctors/:id/schedules" element={<DoctorSchedulesPage />} />
            <Route path="/doctores/:id/horarios" element={<DoctorSchedulesPage />} />
            <Route path="/specialties" element={<SpecialtiesPage />} />
            <Route path="/offices" element={<OfficesPage />} />
            <Route path="/appointment-types" element={<AppointmentTypesPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/availability" element={<AvailabilityPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
