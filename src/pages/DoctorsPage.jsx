import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDoctor, getDoctors, getSpecialties, updateDoctor } from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { hasRole } from '../utils/auth';

const empty = { name: '', licenceNumber: '', email: '', specialtyId: '' };

export default function DoctorsPage() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    getDoctors().then(setDoctors);
    getSpecialties().then(setSpecialties);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setForm(empty);
    setEditId(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (doctor) => {
    setForm({
      name: doctor.name,
      licenceNumber: doctor.licenceNumber,
      email: doctor.email,
      specialtyId: doctor.specialty.id,
      active: doctor.active,
    });
    setEditId(doctor.id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updateDoctor(editId, form);
      else await createDoctor(form);
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.message || 'Error al guardar');
    }
  };

  const columns = [
    { key: 'name', label: 'Nombre' },
    { key: 'licenceNumber', label: 'Licencia' },
    { key: 'email', label: 'Email' },
    { key: 'specialty', label: 'Especialidad', render: row => row.specialty?.name },
    { key: 'active', label: 'Activo', render: row => row.active ? 'Si' : 'No' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Doctores</h1>
        {hasRole('ADMIN') && (
          <button onClick={openCreate} className="btn btn-primary">+ Nuevo doctor</button>
        )}
      </div>

      <Table columns={columns} data={doctors} actions={(doctor) => (
        <div className="action-group">
          {hasRole('ADMIN') && (
            <button onClick={() => openEdit(doctor)} className="link-button">Editar</button>
          )}
          <button onClick={() => navigate(`/doctors/${doctor.id}/schedules`)} className="link-button">Horarios</button>
        </div>
      )} />

      {showModal && (
        <Modal title={editId ? 'Editar doctor' : 'Nuevo doctor'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="form-stack">
            {error && <p className="error-message">{error}</p>}
            {[
              ['name', 'Nombre'],
              ['licenceNumber', 'Numero de licencia'],
              ['email', 'Email'],
            ].map(([field, label]) => (
              <div key={field} className="form-group">
                <label className="form-label">{label}</label>
                <input className="form-input" value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })} required />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Especialidad</label>
              <select className="form-select" value={form.specialtyId} onChange={e => setForm({ ...form, specialtyId: e.target.value })} required>
                <option value="">Seleccionar...</option>
                {specialties.map(specialty => <option key={specialty.id} value={specialty.id}>{specialty.name}</option>)}
              </select>
            </div>
            {editId && (
              <div className="checkbox-field">
                <input type="checkbox" id="active" checked={form.active || false} onChange={e => setForm({ ...form, active: e.target.checked })} />
                <label htmlFor="active" className="checkbox-label">Activo</label>
              </div>
            )}
            <button type="submit" className="btn btn-primary btn-full">Guardar</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
