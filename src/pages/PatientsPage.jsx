import { useEffect, useState } from 'react';
import { getPatients, createPatient, updatePatient } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const empty = { name: '', documentNumber: '', email: '', phone: '', patientStatus: 'ACTIVE' };

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => getPatients().then(setPatients);
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(empty); setEditId(null); setError(''); setShowModal(true); };
  const openEdit = (p) => {
    setForm({
      name: p.name,
      documentNumber: p.documentNumber,
      email: p.email,
      phone: p.phone || '',
      patientStatus: p.status || 'ACTIVE',
    });
    setEditId(p.id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updatePatient(editId, form);
      else {
        const createData = {
          name: form.name,
          documentNumber: form.documentNumber,
          email: form.email,
          phone: form.phone,
        };
        await createPatient(createData);
      }
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.message || 'Error al guardar');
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
      <div className="page-header">
        <h1 className="page-title">Pacientes</h1>
        {hasRole('ADMIN', 'RECEPTIONIST') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nuevo paciente</button>
        )}
      </div>

      <Table columns={columns} data={patients} actions={(p) => (
        hasRole('ADMIN') && (
          <button onClick={() => openEdit(p)} className="link-button">Editar</button>
        )
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar paciente' : 'Nuevo paciente'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            {[['name','Nombre'],['documentNumber','Documento'],['email','Email'],['phone','Teléfono']].map(([field, label]) => (
              <div key={field} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} required={field !== 'phone'} />
              </div>
            ))}
            {editId && (
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select
                  className="form-select"
                  value={form.patientStatus}
                  onChange={e => setForm({...form, patientStatus: e.target.value})}
                >
                  <option value="ACTIVE">Activo</option>
                  <option value="INACTIVE">Inactivo</option>
                </select>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
