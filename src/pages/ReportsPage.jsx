import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getOfficeOccupancy, getDoctorProductivity, getNoShowPatients } from '../api/services';

const TABS = [
  { key: 'occupancy', label: 'Ocupacion de consultorios' },
  { key: 'productivity', label: 'Productividad de doctores' },
  { key: 'noShow', label: 'Inasistencias' },
];

const startOfMonth = () => {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfMonth = (d) => {
  const end = new Date(d);
  end.setMonth(end.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);
  return end;
};

const toLocal = (d) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const WIDE_START = '2000-01-01T00:00';
const WIDE_END = '2099-12-31T23:59';

export default function ReportsPage() {
  const [tab, setTab] = useState('occupancy');

  const [productivity, setProductivity] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [noShow, setNoShow] = useState([]);

  const [occRange, setOccRange] = useState(() => {
    const start = startOfMonth();
    const end = endOfMonth(new Date());
    return { start: toLocal(start), end: toLocal(end) };
  });

  const loadProductivity = () => getDoctorProductivity().then(setProductivity);
  const loadOccupancy = (start, end) => getOfficeOccupancy(start + ':00', end + ':00').then(setOccupancy);
  const loadNoShow = () => getNoShowPatients(WIDE_START + ':00', WIDE_END + ':00').then(setNoShow);

  useEffect(() => {
    loadProductivity();
    loadNoShow();
  }, []);

  useEffect(() => {
    if (tab === 'occupancy') loadOccupancy(occRange.start, occRange.end);
  }, [tab]);

  const handleOccSearch = (e) => {
    e.preventDefault();
    loadOccupancy(occRange.start, occRange.end);
  };

  const totalCompleted = productivity.reduce((s, p) => s + (p.completedAppointments || 0), 0);
  const avgOccupancy = occupancy.length
    ? (occupancy.reduce((s, o) => s + (o.occupancyPercentage || 0), 0) / occupancy.length).toFixed(1)
    : 0;
  const totalNoShows = noShow.reduce((s, n) => s + (n.noShowCount || 0), 0);

  const barData = productivity.map(p => ({
    name: p.doctorName?.split(' ').slice(0, 2).join(' ') || p.doctorName,
    Completadas: p.completedAppointments || 0,
  }));

  return (
    <div className="page-stack">
      <h1 className="page-title">Reportes</h1>

      <div className="summary-cards" style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ flex: 1, padding: '1rem' }}>
          <p className="muted-text" style={{ margin: 0 }}>Citas completadas</p>
          <p className="strong-text" style={{ fontSize: '1.5rem', margin: '0.25rem 0 0' }}>{totalCompleted}</p>
        </div>
        <div className="card" style={{ flex: 1, padding: '1rem' }}>
          <p className="muted-text" style={{ margin: 0 }}>Ocupacion promedio</p>
          <p className="strong-text" style={{ fontSize: '1.5rem', margin: '0.25rem 0 0' }}>{avgOccupancy}%</p>
        </div>
        <div className="card" style={{ flex: 1, padding: '1rem' }}>
          <p className="muted-text" style={{ margin: 0 }}>Total inasistencias</p>
          <p className="strong-text" style={{ fontSize: '1.5rem', margin: '0.25rem 0 0' }}>{totalNoShows}</p>
        </div>
      </div>

      <div className="filter-bar" style={{ marginBottom: '1rem' }}>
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

      {tab === 'occupancy' && (
        <>
          <form onSubmit={handleOccSearch} className="card form-grid" style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Desde</label>
              <input type="datetime-local" className="form-input" value={occRange.start} onChange={e => setOccRange({ ...occRange, start: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Hasta</label>
              <input type="datetime-local" className="form-input" value={occRange.end} onChange={e => setOccRange({ ...occRange, end: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Consultar</button>
          </form>

          <section className="card">
            <h2 className="section-title">Ocupacion de consultorios</h2>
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
        </>
      )}

      {tab === 'productivity' && (
        <section className="card">
          <h2 className="section-title">Productividad de doctores</h2>
          {productivity.length ? (
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 300px' }}>
                <ResponsiveContainer width="100%" height={Math.max(200, productivity.length * 40)}>
                  <BarChart data={barData} layout="vertical" margin={{ left: 100, right: 20, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="Completadas" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ flex: '1 1 300px' }}>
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
              </div>
            </div>
          ) : <p className="empty-state">Sin datos aun.</p>}
        </section>
      )}

      {tab === 'noShow' && (
        <section className="card">
          <h2 className="section-title">Pacientes con mas inasistencias</h2>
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
          ) : <p className="empty-state">Sin inasistencias registradas.</p>}
        </section>
      )}
    </div>
  );
}
