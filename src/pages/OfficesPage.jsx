import { useEffect, useState } from 'react';
import { getOffices, createOffice, updateOffice } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

const empty = { name: '', location: '' };

export default function OfficesPage() {
  const [offices, setOffices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => getOffices().then(r => setOffices(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (o) => { setForm({ name: o.name, location: o.location, status: o.status }); setEditId(o.id); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updateOffice(editId, form);
      else await createOffice(form);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  const columns = [
    { key: 'name', label: 'Nombre' },
    { key: 'location', label: 'Ubicación' },
    { key: 'status', label: 'Estado' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Consultorios</h1>
        <button onClick={openCreate} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nuevo consultorio</button>
      </div>

      <Table columns={columns} data={offices} actions={(o) => (
        <button onClick={() => openEdit(o)} className="text-blue-600 hover:underline text-xs">Editar</button>
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar consultorio' : 'Nuevo consultorio'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
              <label className="text-xs text-gray-500">Nombre</label>
              <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div>
              <label className="text-xs text-gray-500">Ubicación</label>
              <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.location || ''} onChange={e => setForm({...form, location: e.target.value})} />
            </div>
            {editId && (
              <div>
                <label className="text-xs text-gray-500">Estado</label>
                <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            )}
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
