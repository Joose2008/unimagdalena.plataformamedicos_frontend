import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import SpecialtiesPage from './pages/SpecialtiesPage';
import OfficesPage from './pages/OfficesPage';
import AppointmentTypesPage from './pages/AppointmentTypesPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AvailabilityPage from './pages/AvailabilityPage';
import ReportsPage from './pages/ReportsPage';

const navItems = [
  { to: '/patients', label: 'Pacientes' },
  { to: '/doctors', label: 'Doctores' },
  { to: '/specialties', label: 'Especialidades' },
  { to: '/offices', label: 'Consultorios' },
  { to: '/appointment-types', label: 'Tipos de Cita' },
  { to: '/appointments', label: 'Citas' },
  { to: '/availability', label: 'Disponibilidad' },
  { to: '/reports', label: 'Reportes' },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 flex">
        {/* Sidebar */}
        <aside className="w-56 bg-blue-800 text-white flex flex-col">
          <div className="p-5 border-b border-blue-700">
            <h1 className="text-lg font-bold leading-tight">🏥 Consultorios<br/>Universitarios</h1>
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'bg-white text-blue-800' : 'text-blue-100 hover:bg-blue-700'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-8 overflow-auto">
          <Routes>
            <Route path="/" element={<PatientsPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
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
