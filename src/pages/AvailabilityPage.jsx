import { useEffect, useState } from 'react';
import { getDoctors, getAppointmentTypes, getAvailableSlots } from '../api/services';

export default function AvailabilityPage() {
  const [doctors, setDoctors] = useState([]);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', appointmentTypeId: '' });
  const [slots, setSlots] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getDoctors().then(setDoctors);
    getAppointmentTypes().then(setTypes);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);
    try {
      const data = await getAvailableSlots(form.doctorId, form.date, form.appointmentTypeId);
      setSlots(data);
      setSearched(true);
    } catch (err) {
      setError(err.message || 'Error al consultar disponibilidad');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Disponibilidad</h1>

      <form onSubmit={handleSearch} className="card form-grid">
        <div className="form-group">
          <label className="form-label">Doctor</label>
          <select className="form-select" value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} required>
            <option value="">Seleccionar...</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Fecha</label>
          <input type="date" className="form-input" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
        </div>
        <div className="form-group">
          <label className="form-label">Tipo de cita</label>
          <select className="form-select" value={form.appointmentTypeId} onChange={e => setForm({...form, appointmentTypeId: e.target.value})} required>
            <option value="">Seleccionar...</option>
            {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.durationMinutes} min)</option>)}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Consultando...' : 'Consultar'}
        </button>
      </form>

      {error && <p className="error-message error-message-spaced">{error}</p>}

      {searched && (
        <div className="availability-results">
          <h2 className="availability-title">
            {slots.length ? `${slots.length} slot(s) disponibles` : 'No hay slots disponibles para esa fecha'}
          </h2>
          <div className="slot-grid">
            {slots.map((s, i) => (
              <div key={i} className="slot-card">
                <p className="slot-time">{new Date(s.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="slot-end">→ {new Date(s.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
