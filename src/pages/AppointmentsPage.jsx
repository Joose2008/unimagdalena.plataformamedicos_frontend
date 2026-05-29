import { useEffect, useState } from 'react';
import {
  getAppointments, createAppointment, confirmAppointment,
  cancelAppointment, completeAppointment, noShowAppointment,
  getPatients, getDoctors, getOffices, getAppointmentTypes
} from '../api/services';
import Table from '../components/Table';
import Modal from '../components/Modal';

const STATUS_COLORS = {
  SCHEDULED: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  NO_SHOW: 'bg-gray-100 text-gray-600',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [offices, setOffices] = useState([]);
  const [types, setTypes] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [observations, setObservations] = useState('');
  const [form, setForm] = useState({ patientId: '', doctorId: '', officeId: '', appointmentTypeId: '', startAt: '' });
  const [error, setError] = useState('');

  const load = () => {
    getAppointments().then(r => setAppointments(r.data));
    getPatients().then(r => setPatients(r.data));
    getDoctors().then(r => setDoctors(r.data));
    getOffices().then(r => setOffices(r.data));
    getAppointmentTypes().then(r => setTypes(r.data));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createAppointment({ ...form, startAt: form.startAt });
      setShowCreate(false);
      setForm({ patientId: '', doctorId: '', officeId: '', appointmentTypeId: '', startAt: '' });
      load();
    } catch (err) { setError(err.response?.data?.message || 'Error al crear cita'); }
  };

  const handleConfirm = async (id) => {
    try { await confirmAppointment(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    try { await cancelAppointment(selectedId, { cancellationReason: cancelReason }); setShowCancel(false); setCancelReason(''); load(); }
    catch (err) { setError(err.response?.data?.message || 'Error'); }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    try { await completeAppointment(selectedId, { observations }); setShowComplete(false); setObservations(''); load(); }
    catch (err) { setError(err.response?.data?.message || 'Error'); }
  };

  const handleNoShow = async (id) => {
    try { await noShowAppointment(id); load(); }
    catch (err) { alert(err.response?.data?.message || 'Error'); }
  };

  const columns = [
    { key: 'patientId', label: 'Paciente', render: r => r.patientId?.name },
    { key: 'doctorId', label: 'Doctor', render: r => r.doctorId?.name },
    { key: 'officeId', label: 'Consultorio', render: r => r.officeId?.name },
    { key: 'startAt', label: 'Inicio', render: r => new Date(r.startAt).toLocaleString() },
    { key: 'endAt', label: 'Fin', render: r => new Date(r.endAt).toLocaleString() },
    { key: 'status', label: 'Estado', render: r => (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[r.status]}`}>{r.status}</span>
    )},
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Citas</h1>
        <button onClick={() => { setError(''); setShowCreate(true); }} className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-800">+ Nueva cita</button>
      </div>

      <Table columns={columns} data={appointments} actions={(a) => (
        <div className="flex gap-1 flex-wrap">
          {a.status === 'SCHEDULED' && <button onClick={() => handleConfirm(a.id)} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200">Confirmar</button>}
          {(a.status === 'SCHEDULED' || a.status === 'CONFIRMED') && <button onClick={() => { setSelectedId(a.id); setError(''); setShowCancel(true); }} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200">Cancelar</button>}
          {a.status === 'CONFIRMED' && <button onClick={() => { setSelectedId(a.id); setError(''); setShowComplete(true); }} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200">Completar</button>}
          {a.status === 'CONFIRMED' && <button onClick={() => handleNoShow(a.id)} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200">No Show</button>}
        </div>
      )} />

      {/* Crear cita */}
      {showCreate && (
        <Modal title="Nueva cita" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {[['patientId', 'Paciente', patients, p => p.name],
              ['doctorId', 'Doctor', doctors, d => d.name],
              ['officeId', 'Consultorio', offices, o => o.name],
              ['appointmentTypeId', 'Tipo de cita', types, t => `${t.name} (${t.durationMinutes} min)`],
            ].map(([field, label, options, display]) => (
              <div key={field}>
                <label className="text-xs text-gray-500">{label}</label>
                <select className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form[field]} onChange={e => setForm({...form, [field]: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {options.map(o => <option key={o.id} value={o.id}>{display(o)}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label className="text-xs text-gray-500">Fecha y hora de inicio</label>
              <input type="datetime-local" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={form.startAt} onChange={e => setForm({...form, startAt: e.target.value})} required />
            </div>
            <button type="submit" className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm hover:bg-blue-800">Crear cita</button>
          </form>
        </Modal>
      )}

      {/* Cancelar cita */}
      {showCancel && (
        <Modal title="Cancelar cita" onClose={() => setShowCancel(false)}>
          <form onSubmit={handleCancel} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
              <label className="text-xs text-gray-500">Motivo de cancelación</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm mt-1" rows={3} value={cancelReason} onChange={e => setCancelReason(e.target.value)} required />
            </div>
            <button type="submit" className="w-full bg-red-600 text-white py-2 rounded-lg text-sm hover:bg-red-700">Confirmar cancelación</button>
          </form>
        </Modal>
      )}

      {/* Completar cita */}
      {showComplete && (
        <Modal title="Completar cita" onClose={() => setShowComplete(false)}>
          <form onSubmit={handleComplete} className="space-y-3">
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div>
              <label className="text-xs text-gray-500">Observaciones (opcional)</label>
              <textarea className="w-full border rounded-lg px-3 py-2 text-sm mt-1" rows={3} value={observations} onChange={e => setObservations(e.target.value)} />
            </div>
            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg text-sm hover:bg-green-700">Marcar como completada</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
