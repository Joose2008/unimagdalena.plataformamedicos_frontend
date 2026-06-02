import { useEffect, useState } from 'react';
import {
  createAppointmentType,
  deactivateAppointmentType,
  getAppointmentTypes,
  updateAppointmentType,
} from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const empty = { name: '', description: '', durationMinutes: '' };

export default function AppointmentTypesPage() {
  const [types, setTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => getAppointmentTypes().then(setTypes);

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(empty);
    setEditId(null);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEdit = (type) => {
    setForm({
      name: type.name,
      description: type.description || '',
      durationMinutes: String(type.durationMinutes || ''),
    });
    setEditId(type.id);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const payload = () => ({ ...form, durationMinutes: Number(form.durationMinutes) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (editId) await updateAppointmentType(editId, payload());
      else await createAppointmentType(payload());
      setShowModal(false);
      setForm(empty);
      const wasEdit = Boolean(editId);
      setEditId(null);
      await load();
      setSuccess(wasEdit ? 'Tipo de cita actualizado correctamente.' : 'Tipo de cita creado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al guardar');
    }
  };

  const handleDeactivate = async (type) => {
    if (!window.confirm(`Desactivar el tipo de cita "${type.name}"?`)) return;
    try {
      setError('');
      setSuccess('');
      await deactivateAppointmentType(type.id);
      await load();
      setSuccess('Tipo de cita desactivado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al desactivar');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Tipos de Cita</h1>
        {hasRole('ADMIN') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nuevo tipo de cita</button>
        )}
      </div>

      {success && <p className="success-message success-message-spaced">{success}</p>}
      {error && !showModal && <p className="error-message error-message-spaced">{error}</p>}

      <Table
        columns={[
          { key: 'name', label: 'Nombre' },
          { key: 'description', label: 'Descripcion' },
          { key: 'durationMinutes', label: 'Duracion (min)' },
        ]}
        data={types}
        actions={(type) => (
          hasRole('ADMIN') && (
            <div className="action-group">
              <button onClick={() => openEdit(type)} className="link-button">Editar</button>
              <button onClick={() => handleDeactivate(type)} className="link-button link-button-danger">Desactivar</button>
            </div>
          )
        )}
      />

      {showModal && (
        <Modal title={editId ? 'Editar tipo de cita' : 'Nuevo tipo de cita'} onClose={() => setShowModal(false)}>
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
            <div className="form-group">
              <label className="form-label">Duracion (minutos)</label>
              <input type="number" min="1" className="form-input" value={form.durationMinutes} onChange={e => setForm({ ...form, durationMinutes: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
