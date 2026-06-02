import { useEffect, useState } from 'react';
import {
  getSpecialties, createSpecialty, updateSpecialty, deactivateSpecialty,
  getAppointmentTypes, createAppointmentType, updateAppointmentType, deactivateAppointmentType,
} from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const TABS = [
  { key: 'specialties', label: 'Especialidades' },
  { key: 'appointmentTypes', label: 'Tipos de Cita' },
];

const emptySpecialty = { name: '', description: '' };
const emptyType = { name: '', description: '', durationMinutes: '' };

export default function CatalogsPage() {
  const [tab, setTab] = useState('specialties');

  const [specialties, setSpecialties] = useState([]);
  const [types, setTypes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptySpecialty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSpecialties = () => getSpecialties().then(setSpecialties);
  const loadTypes = () => getAppointmentTypes().then(setTypes);

  useEffect(() => { if (tab === 'specialties') loadSpecialties(); else loadTypes(); }, [tab]);

  const openCreate = () => {
    if (tab === 'specialties') setForm(emptySpecialty);
    else setForm(emptyType);
    setEditId(null);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    if (tab === 'specialties') {
      setForm({ name: item.name, description: item.description || '' });
    } else {
      setForm({
        name: item.name,
        description: item.description || '',
        durationMinutes: String(item.durationMinutes || ''),
      });
    }
    setEditId(item.id);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const payload = () => tab === 'appointmentTypes'
    ? { ...form, durationMinutes: Number(form.durationMinutes) }
    : form;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (tab === 'specialties') {
        if (editId) await updateSpecialty(editId, payload());
        else await createSpecialty(payload());
      } else {
        if (editId) await updateAppointmentType(editId, payload());
        else await createAppointmentType(payload());
      }
      setShowModal(false);
      const wasEdit = Boolean(editId);
      setEditId(null);
      if (tab === 'specialties') await loadSpecialties();
      else await loadTypes();
      setSuccess(wasEdit
        ? (tab === 'specialties' ? 'Especialidad' : 'Tipo de cita') + ' actualizado correctamente.'
        : (tab === 'specialties' ? 'Especialidad' : 'Tipo de cita') + ' creado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al guardar');
    }
  };

  const handleDeactivate = async (item) => {
    const label = tab === 'specialties' ? 'especialidad' : 'tipo de cita';
    if (!window.confirm(`Desactivar ${label} "${item.name}"?`)) return;
    try {
      setError('');
      setSuccess('');
      if (tab === 'specialties') await deactivateSpecialty(item.id);
      else await deactivateAppointmentType(item.id);
      if (tab === 'specialties') await loadSpecialties();
      else await loadTypes();
      setSuccess((tab === 'specialties' ? 'Especialidad' : 'Tipo de cita') + ' desactivado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al desactivar');
    }
  };

  const columns = tab === 'specialties'
    ? [
        { key: 'name', label: 'Nombre' },
        { key: 'description', label: 'Descripcion' },
      ]
    : [
        { key: 'name', label: 'Nombre' },
        { key: 'description', label: 'Descripcion' },
        { key: 'durationMinutes', label: 'Duracion (min)' },
      ];

  const data = tab === 'specialties' ? specialties : types;

  const modalTitle = tab === 'specialties'
    ? (editId ? 'Editar especialidad' : 'Nueva especialidad')
    : (editId ? 'Editar tipo de cita' : 'Nuevo tipo de cita');

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Catalogos</h1>
        {hasRole('ADMIN') && (
          <button onClick={openCreate} className="btn btn-primary">
            + Nuev{tab === 'specialties' ? 'a especialidad' : 'o tipo de cita'}
          </button>
        )}
      </div>

      <div className="filter-bar">
        {TABS.map(t => (
          <button
            key={t.key}
            className={`btn btn-sm ${tab === t.key ? 'btn-primary' : 'btn-soft-neutral'}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {success && <p className="success-message success-message-spaced">{success}</p>}
      {error && !showModal && <p className="error-message error-message-spaced">{error}</p>}

      <Table
        columns={columns}
        data={data}
        actions={(item) => (
          hasRole('ADMIN') && (
            <div className="action-group">
              <button onClick={() => openEdit(item)} className="link-button">Editar</button>
              <button onClick={() => handleDeactivate(item)} className="link-button link-button-danger">Desactivar</button>
            </div>
          )
        )}
      />

      {showModal && (
        <Modal title={modalTitle} onClose={() => setShowModal(false)}>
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
            {tab === 'appointmentTypes' && (
              <div className="form-group">
                <label className="form-label">Duracion (minutos)</label>
                <input type="number" min="1" className="form-input" value={form.durationMinutes} onChange={e => setForm({ ...form, durationMinutes: e.target.value })} required />
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
