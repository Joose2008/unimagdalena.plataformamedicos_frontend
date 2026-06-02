import { useEffect, useState } from 'react';
import { getOffices, createOffice, updateOffice } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const empty = { name: '', location: '' };

export default function OfficesPage() {
  const [offices, setOffices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => getOffices().then(setOffices);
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
      setError(err.message || 'Error al guardar');
    }
  };

  const columns = [
    { key: 'name', label: 'Nombre' },
    { key: 'location', label: 'Ubicación' },
    { key: 'status', label: 'Estado' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Consultorios</h1>
        {hasRole('ADMIN') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nuevo consultorio</button>
        )}
      </div>

      <Table columns={columns} data={offices} actions={(o) => (
        hasRole('ADMIN') && (
          <button onClick={() => openEdit(o)} className="link-button">Editar</button>
        )
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar consultorio' : 'Nuevo consultorio'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Ubicación</label>
              <input className="form-input" value={form.location || ''} onChange={e => setForm({...form, location: e.target.value})} />
            </div>
            {editId && (
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="INACTIVE">INACTIVE</option>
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
