import { useEffect, useState } from 'react';
import { getOfficeOccupancy, getDoctorProductivity, getNoShowPatients } from '../api/services';

export default function ReportsPage() {
  const [productivity, setProductivity] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [noShow, setNoShow] = useState([]);
  const [range, setRange] = useState({ start: '', end: '' });
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    getDoctorProductivity().then(setProductivity);
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const start = range.start + ':00';
    const end = range.end + ':00';
    const [occ, ns] = await Promise.all([
      getOfficeOccupancy(start, end),
      getNoShowPatients(start, end),
    ]);
    setOccupancy(occ);
    setNoShow(ns);
    setSearched(true);
  };

  return (
    <div className="page-stack">
      <h1 className="page-title">Reportes</h1>

      {/* Productividad doctores */}
      <section className="card">
        <h2 className="section-title">Productividad de doctores</h2>
        {productivity.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Puesto</th>
                <th>Doctor</th>
                <th>Especialidad</th>
                <th>Citas completadas</th>
              </tr>
            </thead>
            <tbody>
              {productivity.map((p, i) => (
                <tr key={i}>
                  <td className="report-table-rank">#{i + 1}</td>
                  <td>{p.doctorName}</td>
                  <td className="muted-text">{p.specialtyName}</td>
                  <td className="strong-text">{p.completedAppointments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="empty-state">Sin datos aún.</p>}
      </section>

      {/* Filtro por rango */}
      <form onSubmit={handleSearch} className="card form-grid">
        <div className="form-group">
          <label className="form-label">Desde</label>
          <input type="datetime-local" className="form-input" value={range.start} onChange={e => setRange({...range, start: e.target.value})} required />
        </div>
        <div className="form-group">
          <label className="form-label">Hasta</label>
          <input type="datetime-local" className="form-input" value={range.end} onChange={e => setRange({...range, end: e.target.value})} required />
        </div>
        <button type="submit" className="btn btn-primary">Consultar</button>
      </form>

      {searched && (
        <>
          {/* Ocupación consultorios */}
          <section className="card">
            <h2 className="section-title">Ocupación de consultorios</h2>
            {occupancy.length ? (
              <div className="metric-list">
                {occupancy.map((o, i) => (
                  <div key={i} className="metric-row">
                    <div className="metric-row-header">
                      <span className="strong-text">{o.officeName}</span>
                      <span className="muted-text">{o.occupiedMinutes} min — {o.occupancyPercentage?.toFixed(1)}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-bar" style={{ width: `${Math.min(o.occupancyPercentage, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="empty-state">Sin datos para ese rango.</p>}
          </section>

          {/* Inasistencias */}
          <section className="card">
            <h2 className="section-title">Pacientes con más inasistencias</h2>
            {noShow.length ? (
              <table className="table">
                <thead>
                  <tr>
                    <th>Puesto</th>
                    <th>Paciente</th>
                    <th>Documento</th>
                    <th>No shows</th>
                  </tr>
                </thead>
                <tbody>
                  {noShow.map((n, i) => (
                    <tr key={i}>
                      <td className="report-table-rank-danger">#{i + 1}</td>
                      <td>{n.patientName}</td>
                      <td className="muted-text">{n.documentNumber}</td>
                      <td className="strong-text">{n.noShowCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="empty-state">Sin inasistencias en ese rango.</p>}
          </section>
        </>
      )}
    </div>
  );
}
