import { useEffect, useState } from 'react';
import { createSpecialty, deactivateSpecialty, getSpecialties, updateSpecialty } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const empty = { name: '', description: '' };

export default function SpecialtiesPage() {
  const [specialties, setSpecialties] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => getSpecialties().then(setSpecialties);

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(empty);
    setEditId(null);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEdit = (specialty) => {
    setForm({ name: specialty.name, description: specialty.description || '' });
    setEditId(specialty.id);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (editId) await updateSpecialty(editId, form);
      else await createSpecialty(form);
      setShowModal(false);
      setForm(empty);
      const wasEdit = Boolean(editId);
      setEditId(null);
      await load();
      setSuccess(wasEdit ? 'Especialidad actualizada correctamente.' : 'Especialidad creada correctamente.');
    } catch (err) {
      setError(err.message || 'Error al guardar');
    }
  };

  const handleDeactivate = async (specialty) => {
    if (!window.confirm(`Desactivar la especialidad "${specialty.name}"?`)) return;
    try {
      setError('');
      setSuccess('');
      await deactivateSpecialty(specialty.id);
      await load();
      setSuccess('Especialidad desactivada correctamente.');
    } catch (err) {
      setError(err.message || 'Error al desactivar');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Especialidades</h1>
        {hasRole('ADMIN') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nueva especialidad</button>
        )}
      </div>

      {success && <p className="success-message success-message-spaced">{success}</p>}
      {error && !showModal && <p className="error-message error-message-spaced">{error}</p>}

      <Table
        columns={[
          { key: 'name', label: 'Nombre' },
          { key: 'description', label: 'Descripcion' },
        ]}
        data={specialties}
        actions={(specialty) => (
          hasRole('ADMIN') && (
            <div className="action-group">
              <button onClick={() => openEdit(specialty)} className="link-button">Editar</button>
              <button onClick={() => handleDeactivate(specialty)} className="link-button link-button-danger">Desactivar</button>
            </div>
          )
        )}
      />

      {showModal && (
        <Modal title={editId ? 'Editar especialidad' : 'Nueva especialidad'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            <div className="form-group">
              <label className="form-label">Nombre</label>
              <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Descripcion</label>
              <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
