import { useEffect, useState } from 'react';
import { getPatients, createPatient, updatePatient } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

const empty = { name: '', documentNumber: '', email: '', phone: '' };

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => getPatients().then(r => setPatients(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (p) => { setForm({ name: p.name, documentNumber: p.documentNumber, email: p.email, phone: p.phone || '' }); setEditId(p.id); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updatePatient(editId, form);
      else await createPatient(form);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar');
    }
  };

  const columns = [
    { key: 'name', label: 'Nombre' },
    { key: 'documentNumber', label: 'Documento' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Teléfono' },
    { key: 'status', label: 'Estado' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Pacientes</h1>
        <button onClick={openCreate} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nuevo paciente</button>
      </div>

      <Table columns={columns} data={patients} actions={(p) => (
        <button onClick={() => openEdit(p)} className="text-blue-600 hover:underline text-xs">Editar</button>
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar paciente' : 'Nuevo paciente'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {[['name','Nombre'],['documentNumber','Documento'],['email','Email'],['phone','Teléfono']].map(([field, label]) => (
              <div key={field}>
                <label className="text-xs text-gray-500">{label}</label>
                <input className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} required={field !== 'phone'} />
              </div>
            ))}
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
