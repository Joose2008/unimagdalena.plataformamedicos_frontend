import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  createDoctorSchedule,
  deleteDoctorSchedule,
  getDoctor,
  getDoctorSchedules,
  updateDoctorSchedule,
} from '../api/services';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const emptySchedule = { dayOfWeek: 'MONDAY', startTime: '', endTime: '' };
const daysOfWeek = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const dayShortLabels = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];
const dayLabels = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miercoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sabado',
  SUNDAY: 'Domingo',
};

export default function DoctorSchedulesPage() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [form, setForm] = useState(emptySchedule);
  const [editForm, setEditForm] = useState(emptySchedule);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSchedules = () => getDoctorSchedules(id).then(setSchedules);

  const load = async () => {
    const [doctorData, scheduleData] = await Promise.all([
      getDoctor(id),
      getDoctorSchedules(id),
    ]);
    setDoctor(doctorData);
    setSchedules(scheduleData);
  };

  useEffect(() => {
    setError('');
    load().catch(err => setError(err.message || 'Error al cargar horarios'));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      await createDoctorSchedule(id, form);
      setForm(emptySchedule);
      await loadSchedules();
      setSuccess('Horario creado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al guardar horario');
    }
  };

  const openEdit = (schedule) => {
    setEditId(schedule.id);
    setEditForm({
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
    });
    setError('');
    setSuccess('');
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await updateDoctorSchedule(id, editId, editForm);
      setEditId(null);
      await loadSchedules();
      setSuccess('Horario actualizado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al actualizar horario');
    }
  };

  const handleDelete = async (schedule) => {
    if (!window.confirm('Eliminar este horario?')) return;
    try {
      setError('');
      setSuccess('');
      await deleteDoctorSchedule(id, schedule.id);
      await loadSchedules();
      setSuccess('Horario eliminado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al eliminar horario');
    }
  };

  const scheduleMap = {};
  daysOfWeek.forEach(day => { scheduleMap[day] = []; });
  schedules.forEach(s => {
    if (scheduleMap[s.dayOfWeek]) scheduleMap[s.dayOfWeek].push(s);
  });

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1 className="page-title">Horarios medicos</h1>
        <Link to="/doctors" className="btn btn-soft-neutral">Volver</Link>
      </div>

      {doctor && (
        <div className="doctor-summary">
          <p className="doctor-summary-name">{doctor.name}</p>
          <p className="doctor-summary-meta">{doctor.specialty?.name} - {doctor.email}</p>
          <p className="doctor-summary-meta">Licencia: {doctor.licenceNumber}</p>
        </div>
      )}

      {success && <p className="success-message">{success}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="week-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {daysOfWeek.map((day, i) => {
          const daySchedules = scheduleMap[day];
          return (
            <div key={day} className="card" style={{ padding: '0.75rem', minHeight: '6rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.85rem' }}>
                {dayShortLabels[i]}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {daySchedules.length > 0 ? (
                  daySchedules.map(s => (
                    <div key={s.id} className="btn btn-sm btn-soft-primary" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.15rem', fontSize: '0.75rem', padding: '0.35rem 0.5rem', cursor: 'default' }}>
                      <span>{s.startTime} — {s.endTime}</span>
                      <div style={{ display: 'flex', gap: '0.35rem', fontSize: '0.7rem' }}>
                        <button onClick={(e) => { e.stopPropagation(); openEdit(s); }} className="link-button" style={{ fontSize: '0.7rem' }}>Editar</button>
                        {hasRole('ADMIN') && (
                          <button onClick={(e) => { e.stopPropagation(); handleDelete(s); }} className="link-button link-button-danger" style={{ fontSize: '0.7rem' }}>Eliminar</button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <span style={{ fontSize: '0.7rem', color: '#bbb', textAlign: 'center', marginTop: '0.5rem' }}>Sin horario</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="card form-grid">
        <div className="form-group">
          <label className="form-label">Dia de la semana</label>
          <select className="form-select" value={form.dayOfWeek} onChange={e => setForm({ ...form, dayOfWeek: e.target.value })} required>
            {daysOfWeek.map(day => <option key={day} value={day}>{dayLabels[day]}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Hora de inicio</label>
          <input type="time" className="form-input" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">Hora de fin</label>
          <input type="time" className="form-input" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} required />
        </div>
        <button type="submit" className="btn btn-primary">Guardar horario</button>
      </form>

      {editId && (
        <Modal title="Editar horario" onClose={() => setEditId(null)}>
          <form onSubmit={handleEditSubmit} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label className="form-label">Dia de la semana</label>
              <select className="form-select" value={editForm.dayOfWeek} onChange={e => setEditForm({ ...editForm, dayOfWeek: e.target.value })} required>
                {daysOfWeek.map(day => <option key={day} value={day}>{dayLabels[day]}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Hora de inicio</label>
              <input type="time" className="form-input" value={editForm.startTime} onChange={e => setEditForm({ ...editForm, startTime: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Hora de fin</label>
              <input type="time" className="form-input" value={editForm.endTime} onChange={e => setEditForm({ ...editForm, endTime: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
