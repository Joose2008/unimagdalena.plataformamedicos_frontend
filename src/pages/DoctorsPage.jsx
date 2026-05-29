import { useEffect, useState } from 'react';
import { getDoctors, createDoctor, updateDoctor, getSpecialties } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

const empty = { name: '', licenceNumber: '', email: '', specialtyId: '' };

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    getDoctors().then(r => setDoctors(r.data));
    getSpecialties().then(r => setSpecialties(r.data));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (d) => { setForm({ name: d.name, licenceNumber: d.licenceNumber, email: d.email, specialtyId: d.specialty.id, active: d.active }); setEditId(d.id); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updateDoctor(editId, form);
      else await createDoctor(form);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  const columns = [
    { key: 'name', label: 'Nombre' },
    { key: 'licenceNumber', label: 'Licencia' },
    { key: 'email', label: 'Email' },
    { key: 'specialty', label: 'Especialidad', render: r => r.specialty?.name },
    { key: 'active', label: 'Activo', render: r => r.active ? '✅' : '❌' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Doctores</h1>
        <button onClick={openCreate} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nuevo doctor</button>
      </div>

      <Table columns={columns} data={doctors} actions={(d) => (
        <button onClick={() => openEdit(d)} className="text-blue-600 hover:underline text-xs">Editar</button>
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar doctor' : 'Nuevo doctor'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {[['name','Nombre'],['licenceNumber','Número de licencia'],['email','Email']].map(([field, label]) => (
              <div key={field}>
                <label className="text-xs text-gray-500">{label}</label>
                <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form[field] || ''} onChange={e => setForm({...form, [field]: e.target.value})} required />
              </div>
            ))}
            <div>
              <label className="text-xs text-gray-500">Especialidad</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.specialtyId} onChange={e => setForm({...form, specialtyId: e.target.value})} required>
                <option value="">Seleccionar...</option>
                {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            {editId && (
              <div className="flex items-center gap-2">
                <input type="checkbox" id="active" checked={form.active || false} onChange={e => setForm({...form, active: e.target.checked})} />
                <label htmlFor="active" className="text-sm text-gray-600">Activo</label>
              </div>
            )}
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
