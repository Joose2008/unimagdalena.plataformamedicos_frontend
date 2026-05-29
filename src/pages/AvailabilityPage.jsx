import { useEffect, useState } from 'react';
import { getDoctors, getAppointmentTypes, getAvailableSlots } from '../api/services';

export default function AvailabilityPage() {
  const [doctors, setDoctors] = useState([]);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState({ doctorId: '', date: '', appointmentTypeId: '' });
  const [slots, setSlots] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getDoctors().then(r => setDoctors(r.data));
    getAppointmentTypes().then(r => setTypes(r.data));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await getAvailableSlots(form.doctorId, form.date, form.appointmentTypeId);
      setSlots(r.data);
      setSearched(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al consultar disponibilidad');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Disponibilidad</h1>

      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-40">
          <label className="text-xs text-gray-500">Doctor</label>
          <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} required>
            <option value="">Seleccionar...</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-40">
          <label className="text-xs text-gray-500">Fecha</label>
          <input type="date" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
        </div>
        <div className="flex-1 min-w-40">
          <label className="text-xs text-gray-500">Tipo de cita</label>
          <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.appointmentTypeId} onChange={e => setForm({...form, appointmentTypeId: e.target.value})} required>
            <option value="">Seleccionar...</option>
            {types.map(t => <option key={t.id} value={t.id}>{t.name} ({t.durationMinutes} min)</option>)}
          </select>
        </div>
        <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-800">Consultar</button>
      </form>

      {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

      {searched && (
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-gray-600 mb-3">
            {slots.length ? `${slots.length} slot(s) disponibles` : 'No hay slots disponibles para esa fecha'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {slots.map((s, i) => (
              <div key={i} className="bg-white border border-blue-200 rounded-xl p-3 text-center">
                <p className="text-blue-700 font-semibold text-sm">{new Date(s.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-gray-400 text-xs">→ {new Date(s.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
