import { useEffect, useState } from 'react';
import { getAppointmentTypes, createAppointmentType } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

export default function AppointmentTypesPage() {
  const [types, setTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', durationMinutes: '' });
  const [error, setError] = useState('');

  const load = () => getAppointmentTypes().then(r => setTypes(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAppointmentType({ ...form, durationMinutes: Number(form.durationMinutes) });
      setShowModal(false);
      setForm({ name: '', description: '', durationMinutes: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tipos de Cita</h1>
        <button onClick={() => { setError(''); setShowModal(true); }} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nuevo tipo</button>
      </div>

      <Table columns={[
        { key: 'name', label: 'Nombre' },
        { key: 'description', label: 'Descripción' },
        { key: 'durationMinutes', label: 'Duración (min)' },
      ]} data={types} />

      {showModal && (
        <Modal title="Nuevo tipo de cita" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
              <label className="text-xs text-gray-500">Nombre</label>
              <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
              <label className="text-xs text-gray-500">Descripción</label>
              <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div>
              <label className="text-xs text-gray-500">Duración (minutos)</label>
              <input type="number" min="1" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.durationMinutes} onChange={e => setForm({...form, durationMinutes: e.target.value})} required />
            </div>
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
