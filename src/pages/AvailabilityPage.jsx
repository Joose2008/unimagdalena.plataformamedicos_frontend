import { useEffect, useState } from 'react';
import { getDoctors, getAppointmentTypes, getAvailableSlots } from '../api/services';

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
  const [doctorId, setDoctorId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [slotsByDay, setSlotsByDay] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoctors().then(setDoctors);
    getAppointmentTypes().then(setTypes);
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
  }, [doctorId, typeId, weekStart]);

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
                        <span key={i} className="btn btn-sm btn-soft-primary" style={{ cursor: 'default', fontSize: '0.75rem', padding: '0.15rem 0.5rem', textAlign: 'center' }}>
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
    </div>
  );
}
