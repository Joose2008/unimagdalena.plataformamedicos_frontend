import { useEffect, useState } from 'react';
import { getOfficeOccupancy, getDoctorProductivity, getNoShowPatients } from '../api/services';

export default function ReportsPage() {
  const [productivity, setProductivity] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [noShow, setNoShow] = useState([]);
  const [range, setRange] = useState({ start: '', end: '' });
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    getDoctorProductivity().then(r => setProductivity(r.data));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const start = range.start + ':00';
    const end = range.end + ':00';
    const [occ, ns] = await Promise.all([
      getOfficeOccupancy(start, end),
      getNoShowPatients(start, end),
    ]);
    setOccupancy(occ.data);
    setNoShow(ns.data);
    setSearched(true);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>

      {/* Productividad doctores */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-4">Productividad de doctores</h2>
        {productivity.length ? (
          <table className="min-w-full text-sm">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Puesto</th>
                <th className="px-4 py-2 text-left">Doctor</th>
                <th className="px-4 py-2 text-left">Especialidad</th>
                <th className="px-4 py-2 text-left">Citas completadas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {productivity.map((p, i) => (
                <tr key={i}>
                  <td className="px-4 py-2 font-bold text-blue-700">#{i + 1}</td>
                  <td className="px-4 py-2">{p.doctorName}</td>
                  <td className="px-4 py-2 text-gray-500">{p.specialtyName}</td>
                  <td className="px-4 py-2 font-semibold">{p.completedAppointments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="text-gray-400 text-sm">Sin datos aún.</p>}
      </section>

      {/* Filtro por rango */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-40">
          <label className="text-xs text-gray-500">Desde</label>
          <input type="datetime-local" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={range.start} onChange={e => setRange({...range, start: e.target.value})} required />
        </div>
        <div className="flex-1 min-w-40">
          <label className="text-xs text-gray-500">Hasta</label>
          <input type="datetime-local" className="w-full border rounded-lg px-3 py-2 text-sm mt-1" value={range.end} onChange={e => setRange({...range, end: e.target.value})} required />
        </div>
        <button type="submit" className="bg-blue-700 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-800">Consultar</button>
      </form>

      {searched && (
        <>
          {/* Ocupación consultorios */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Ocupación de consultorios</h2>
            {occupancy.length ? (
              <div className="space-y-3">
                {occupancy.map((o, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{o.officeName}</span>
                      <span className="text-gray-500">{o.occupiedMinutes} min — {o.occupancyPercentage?.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${Math.min(o.occupancyPercentage, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-gray-400 text-sm">Sin datos para ese rango.</p>}
          </section>

          {/* Inasistencias */}
          <section className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-base font-semibold text-gray-700 mb-4">Pacientes con más inasistencias</h2>
            {noShow.length ? (
              <table className="min-w-full text-sm">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Puesto</th>
                    <th className="px-4 py-2 text-left">Paciente</th>
                    <th className="px-4 py-2 text-left">Documento</th>
                    <th className="px-4 py-2 text-left">No shows</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {noShow.map((n, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-bold text-red-600">#{i + 1}</td>
                      <td className="px-4 py-2">{n.patientName}</td>
                      <td className="px-4 py-2 text-gray-500">{n.documentNumber}</td>
                      <td className="px-4 py-2 font-semibold">{n.noShowCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-gray-400 text-sm">Sin inasistencias en ese rango.</p>}
          </section>
        </>
      )}
    </div>
  );
}
