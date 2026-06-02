import { useEffect, useState } from 'react';
import {
  getDoctors, getAppointmentTypes, getAvailableSlots,
  createAppointment, searchPatients, getOffices,
} from '../api/services';
import Modal from '../components/Modal';

const DAYS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
const pad = (n) => String(n).padStart(2, '0');
const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const getMonday = (d) => {
  const m = new Date(d);
  const day = m.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  m.setDate(m.getDate() + diff);
  m.setHours(0, 0, 0, 0);
  return m;
};

const addDays = (d, n) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};

const formatWeekRange = (mon) => {
  const sun = addDays(mon, 6);
  const opts = { day: 'numeric', month: 'short', year: 'numeric' };
  return `${mon.toLocaleDateString('es', opts)} — ${sun.toLocaleDateString('es', opts)}`;
};

export default function AvailabilityPage() {
  const [doctors, setDoctors] = useState([]);
  const [types, setTypes] = useState([]);
  const [offices, setOffices] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [slotsByDay, setSlotsByDay] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const [showCreate, setShowCreate] = useState(false);
  const [createDoctorId, setCreateDoctorId] = useState('');
  const [createStartAt, setCreateStartAt] = useState('');
  const [patientQuery, setPatientQuery] = useState('');
  const [patientSuggestions, setPatientSuggestions] = useState([]);
  const [patientId, setPatientId] = useState('');
  const [createOfficeId, setCreateOfficeId] = useState('');
  const [createTypeId, setCreateTypeId] = useState('');
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  useEffect(() => {
    getDoctors().then(setDoctors);
    getAppointmentTypes().then(setTypes);
    getOffices().then(setOffices);
  }, []);

  useEffect(() => {
    if (!doctorId || !typeId) return;

    setLoading(true);
    setError('');

    const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    Promise.all(
      days.map(day =>
        getAvailableSlots(doctorId, toDateStr(day), typeId)
          .then(data => ({ date: toDateStr(day), slots: data }))
          .catch(() => ({ date: toDateStr(day), slots: [] }))
      )
    )
      .then(results => {
        const map = {};
        results.forEach(r => { map[r.date] = r.slots; });
        setSlotsByDay(map);
      })
      .catch(err => setError(err.message || 'Error al consultar disponibilidad'))
      .finally(() => setLoading(false));
  }, [doctorId, typeId, weekStart, refreshKey]);

  useEffect(() => {
    if (!showCreate || patientQuery.trim().length < 2 || patientId) {
      setPatientSuggestions([]);
      return;
    }
    searchPatients(patientQuery).then(setPatientSuggestions).catch(() => setPatientSuggestions([]));
  }, [patientQuery, patientId, showCreate]);

  const openCreateModal = (slotStartAt) => {
    setCreateDoctorId(doctorId);
    setCreateStartAt(slotStartAt);
    setCreateOfficeId('');
    setCreateTypeId(typeId);
    setPatientQuery('');
    setPatientSuggestions([]);
    setPatientId('');
    setCreateError('');
    setCreateSuccess('');
    setShowCreate(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!patientId) { setCreateError('Selecciona un paciente de las sugerencias.'); return; }

    try {
      await createAppointment({
        patientId,
        doctorId: createDoctorId,
        officeId: createOfficeId,
        appointmentTypeId: createTypeId,
        startAt: createStartAt,
      });
      setCreateSuccess('Cita creada correctamente.');
      setTimeout(() => {
        setShowCreate(false);
        setRefreshKey(k => k + 1);
      }, 1000);
    } catch (err) {
      setCreateError(err.message || 'Error al crear cita');
    }
  };

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div>
      <h1 className="page-title">Disponibilidad</h1>

      <div className="card form-grid" style={{ marginBottom: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Doctor</label>
          <select className="form-select" value={doctorId} onChange={e => setDoctorId(e.target.value)}>
            <option value="">Seleccionar...</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Tipo de cita</label>
          <select className="form-select" value={typeId} onChange={e => setTypeId(e.target.value)}>
            <option value="">Seleccionar...</option>
            {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.durationMinutes} min)</option>)}
          </select>
        </div>
      </div>

      {doctorId && typeId && (
        <div className="week-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <button className="btn btn-sm btn-soft-neutral" onClick={() => setWeekStart(addDays(weekStart, -7))}>← Anterior</button>
          <span className="strong-text" style={{ fontSize: '1rem', minWidth: '18rem', textAlign: 'center' }}>{formatWeekRange(weekStart)}</span>
          <button className="btn btn-sm btn-soft-neutral" onClick={() => setWeekStart(addDays(weekStart, 7))}>Siguiente →</button>
        </div>
      )}

      {error && <p className="error-message error-message-spaced">{error}</p>}

      {doctorId && typeId && (
        loading ? (
          <p className="text-muted" style={{ textAlign: 'center' }}>Cargando disponibilidad...</p>
        ) : (
          <div className="week-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem' }}>
            {days.map(day => {
              const dateStr = toDateStr(day);
              const slots = slotsByDay[dateStr];
              const isToday = toDateStr(new Date()) === dateStr;
              return (
                <div key={dateStr} className="card" style={{ padding: '0.75rem', minHeight: '8rem' }}>
                  <div style={{ textAlign: 'center', marginBottom: '0.5rem', fontWeight: isToday ? 700 : 600, color: isToday ? '#4f46e5' : undefined }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.6 }}>{DAYS[day.getDay() === 0 ? 6 : day.getDay() - 1]}</div>
                    <div style={{ fontSize: '1rem' }}>{day.getDate()}</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {slots === undefined ? (
                      <span style={{ fontSize: '0.75rem', color: '#999' }}>...</span>
                    ) : slots.length > 0 ? (
                      slots.map((s, i) => (
                        <span key={i} className="btn btn-sm btn-soft-primary" style={{ cursor: 'pointer', fontSize: '0.75rem', padding: '0.15rem 0.5rem', textAlign: 'center' }} onClick={() => openCreateModal(s.startAt)}>
                          {new Date(s.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: '0.7rem', color: '#bbb', textAlign: 'center', marginTop: '0.5rem' }}>Sin disponibilidad</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {(!doctorId || !typeId) && (
        <p className="text-muted" style={{ textAlign: 'center', marginTop: '2rem' }}>Selecciona un doctor y tipo de cita para ver la disponibilidad semanal.</p>
      )}

      {showCreate && (
        <Modal title="Crear cita desde disponibilidad" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreateSubmit} className="form-stack">
            {createSuccess && <p className="success-message">{createSuccess}</p>}
            {createError && <p className="error-message">{createError}</p>}

            <div className="form-group">
              <label className="form-label">Paciente</label>
              <input
                className="form-input"
                value={patientQuery}
                onChange={e => { setPatientQuery(e.target.value); setPatientId(''); }}
                placeholder="Buscar por documento"
                required
              />
              {patientSuggestions.length > 0 && (
                <div className="suggestion-list">
                  {patientSuggestions.map(p => (
                    <button type="button" key={p.id} className="suggestion-item" onClick={() => { setPatientId(p.id); setPatientQuery(`${p.name} - ${p.documentNumber}`); setPatientSuggestions([]); }}>
                      <span>{p.name}</span>
                      <small>{p.documentNumber}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Consultorio</label>
              <select className="form-select" value={createOfficeId} onChange={e => setCreateOfficeId(e.target.value)} required>
                <option value="">Seleccionar...</option>
                {offices.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de cita</label>
              <select className="form-select" value={createTypeId} onChange={e => setCreateTypeId(e.target.value)} required>
                <option value="">Seleccionar...</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.durationMinutes} min)</option>)}
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-full">Crear cita</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
