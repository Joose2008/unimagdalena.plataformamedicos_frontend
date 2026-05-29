import { useEffect, useState } from 'react';
import { getSpecialties, createSpecialty } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

export default function SpecialtiesPage() {
  const [specialties, setSpecialties] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const load = () => getSpecialties().then(r => setSpecialties(r.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createSpecialty(form);
      setShowModal(false);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Especialidades</h1>
        <button onClick={() => { setError(''); setShowModal(true); }} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nueva especialidad</button>
      </div>

      <Table columns={[{ key: 'name', label: 'Nombre' }, { key: 'description', label: 'Descripción' }]} data={specialties} />

      {showModal && (
        <Modal title="Nueva especialidad" onClose={() => setShowModal(false)}>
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
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
