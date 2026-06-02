import { useEffect, useState } from 'react';
import {
  getAppointments, createAppointment, confirmAppointment,
  cancelAppointment, completeAppointment, noShowAppointment,
  getOffices, getAppointmentTypes, searchDoctors, searchPatients
} from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const STATUS_CLASSES = {
  SCHEDULED: 'badge-scheduled',
  CONFIRMED: 'badge-confirmed',
  COMPLETED: 'badge-completed',
  CANCELLED: 'badge-cancelled',
  NO_SHOW: 'badge-no-show',
};

const FILTERS = [
  { key: 'ACTIVE', label: 'Activas' },
  { key: 'COMPLETED', label: 'Completadas' },
  { key: 'CANCELLED', label: 'Canceladas' },
  { key: 'NO_SHOW', label: 'No Show' },
  { key: 'ALL', label: 'Todas' },
];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [offices, setOffices] = useState([]);
  const [types, setTypes] = useState([]);
  const [patientQuery, setPatientQuery] = useState('');
  const [patientSuggestions, setPatientSuggestions] = useState([]);
  const [doctorQuery, setDoctorQuery] = useState('');
  const [doctorSuggestions, setDoctorSuggestions] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [observations, setObservations] = useState('');
  const [form, setForm] = useState({ patientId: '', doctorId: '', officeId: '', appointmentTypeId: '', startAt: '' });
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('ACTIVE');
  const [loading, setLoading] = useState(false);

  const load = (filter) => {
    setLoading(true);
    getAppointments(filter).then(setAppointments).finally(() => setLoading(false));
    getOffices().then(setOffices);
    getAppointmentTypes().then(setTypes);
  };
  useEffect(() => { load('ACTIVE'); }, []);

  useEffect(() => {
    if (!showCreate || patientQuery.trim().length < 2 || form.patientId) {
      setPatientSuggestions([]);
      return;
    }

    searchPatients(patientQuery).then(setPatientSuggestions).catch(() => setPatientSuggestions([]));
  }, [patientQuery, form.patientId, showCreate]);

  useEffect(() => {
    if (!showCreate || doctorQuery.trim().length < 2 || form.doctorId) {
      setDoctorSuggestions([]);
      return;
    }

    searchDoctors(doctorQuery).then(setDoctorSuggestions).catch(() => setDoctorSuggestions([]));
  }, [doctorQuery, form.doctorId, showCreate]);

  const resetCreateForm = () => {
    setForm({ patientId: '', doctorId: '', officeId: '', appointmentTypeId: '', startAt: '' });
    setPatientQuery('');
    setPatientSuggestions([]);
    setDoctorQuery('');
    setDoctorSuggestions([]);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.patientId || !form.doctorId) {
      setError('Selecciona un paciente y un doctor de las sugerencias.');
      return;
    }

    try {
      await createAppointment({ ...form, startAt: form.startAt });
      setShowCreate(false);
      resetCreateForm();
      load(activeFilter);
    } catch (err) { setError(err.message || 'Error al crear cita'); }
  };

  const openCreate = () => {
    setError('');
    resetCreateForm();
    setShowCreate(true);
  };

  const selectPatient = (patient) => {
    setForm({ ...form, patientId: patient.id });
    setPatientQuery(`${patient.name} - ${patient.documentNumber}`);
    setPatientSuggestions([]);
  };

  const selectDoctor = (doctor) => {
    setForm({ ...form, doctorId: doctor.id });
    setDoctorQuery(`${doctor.name} - ${doctor.licenceNumber}`);
    setDoctorSuggestions([]);
  };

  const handleConfirm = async (id) => {
    try { await confirmAppointment(id); load(activeFilter); }
    catch (err) { alert(err.message || 'Error'); }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    try { await cancelAppointment(selectedId, { cancellationReason: cancelReason }); setShowCancel(false); setCancelReason(''); load(activeFilter); }
    catch (err) { setError(err.message || 'Error'); }
  };

  const translateError = (msg) => {
    if (msg?.includes('before its start time')) return 'No se puede realizar esta accion antes de la hora de inicio de la cita';
    return msg || 'Error';
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    try { await completeAppointment(selectedId, { observations }); setShowComplete(false); setObservations(''); load(activeFilter); }
    catch (err) { setError(translateError(err.message)); }
  };

  const handleNoShow = async (id) => {
    try { await noShowAppointment(id); load(activeFilter); }
    catch (err) { alert(translateError(err.message)); }
  };

  const columns = [
    { key: 'patientId', label: 'Paciente', render: r => r.patientId?.name },
    { key: 'doctorId', label: 'Doctor', render: r => r.doctorId?.name },
    { key: 'officeId', label: 'Consultorio', render: r => r.officeId?.name },
    { key: 'startAt', label: 'Inicio', render: r => new Date(r.startAt).toLocaleString() },
    { key: 'endAt', label: 'Fin', render: r => new Date(r.endAt).toLocaleString() },
    { key: 'status', label: 'Estado', render: r => (
      <span className={`badge ${STATUS_CLASSES[r.status]}`}>{r.status}</span>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Citas</h1>
        {hasRole('ADMIN', 'RECEPTIONIST') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nueva cita</button>
        )}
      </div>

      <div className="filter-bar">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`btn btn-sm ${activeFilter === f.key ? 'btn-primary' : 'btn-soft-neutral'}`}
            disabled={loading}
            onClick={() => { setActiveFilter(f.key); load(f.key); }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-muted">Cargando citas...</p>}

      <Table columns={columns} data={appointments} actions={(a) => (
        <div className="action-group">
          {hasRole('ADMIN', 'RECEPTIONIST') && a.status === 'SCHEDULED' && <button onClick={() => handleConfirm(a.id)} className="btn btn-sm btn-soft-primary">Confirmar</button>}
          {hasRole('ADMIN', 'RECEPTIONIST') && (a.status === 'SCHEDULED' || a.status === 'CONFIRMED') && <button onClick={() => { setSelectedId(a.id); setError(''); setShowCancel(true); }} className="btn btn-sm btn-soft-danger">Cancelar</button>}
          {hasRole('ADMIN', 'DOCTOR') && a.status === 'CONFIRMED' && <button onClick={() => { setSelectedId(a.id); setError(''); setShowComplete(true); }} className="btn btn-sm btn-soft-success">Completar</button>}
          {hasRole('ADMIN', 'DOCTOR') && a.status === 'CONFIRMED' && <button onClick={() => handleNoShow(a.id)} className="btn btn-sm btn-soft-neutral">No Show</button>}
        </div>
      )} />

      {/* Crear cita */}
      {showCreate && (
        <Modal title="Nueva cita" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group autocomplete-field">
              <label className="form-label">Paciente</label>
              <input
                className="form-input"
                value={patientQuery}
                onChange={e => {
                  setPatientQuery(e.target.value);
                  setForm({ ...form, patientId: '' });
                }}
                placeholder="Buscar por documento"
                required
              />
              {patientSuggestions.length > 0 && (
                <div className="suggestion-list">
                  {patientSuggestions.map(patient => (
                    <button type="button" key={patient.id} className="suggestion-item" onClick={() => selectPatient(patient)}>
                      <span>{patient.name}</span>
                      <small>{patient.documentNumber}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="form-group autocomplete-field">
              <label className="form-label">Doctor</label>
              <input
                className="form-input"
                value={doctorQuery}
                onChange={e => {
                  setDoctorQuery(e.target.value);
                  setForm({ ...form, doctorId: '' });
                }}
                placeholder="Buscar por licencia"
                required
              />
              {doctorSuggestions.length > 0 && (
                <div className="suggestion-list">
                  {doctorSuggestions.map(doctor => (
                    <button type="button" key={doctor.id} className="suggestion-item" onClick={() => selectDoctor(doctor)}>
                      <span>{doctor.name}</span>
                      <small>{doctor.licenceNumber} - {doctor.specialty?.name}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {[['officeId', 'Consultorio', offices, o => o.name],
              ['appointmentTypeId', 'Tipo de cita', types, t => `${t.name} (${t.durationMinutes} min)`],
            ].map(([field, label, options, display]) => (
              <div key={field} className="form-group">
                <label className="form-label">{label}</label>
                <select className="form-select" value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {options.map(o => <option key={o.id} value={o.id}>{display(o)}</option>)}
                </select>
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Fecha y hora de inicio</label>
              <input type="datetime-local" className="form-input" value={form.startAt} onChange={e => setForm({...form, startAt: e.target.value})} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Crear cita</button>
          </form>
        </Modal>
      )}

      {/* Cancelar cita */}
      {showCancel && (
        <Modal title="Cancelar cita" onClose={() => setShowCancel(false)}>
          <form onSubmit={handleCancel} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label className="form-label">Motivo de cancelación</label>
              <textarea className="form-textarea" rows={3} value={cancelReason} onChange={e => setCancelReason(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-danger btn-full">Confirmar cancelación</button>
          </form>
        </Modal>
      )}

      {/* Completar cita */}
      {showComplete && (
        <Modal title="Completar cita" onClose={() => setShowComplete(false)}>
          <form onSubmit={handleComplete} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label className="form-label">Observaciones (opcional)</label>
              <textarea className="form-textarea" rows={3} value={observations} onChange={e => setObservations(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-success btn-full">Marcar como completada</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
