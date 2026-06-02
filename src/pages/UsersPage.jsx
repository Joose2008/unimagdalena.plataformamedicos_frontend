import { useEffect, useState } from 'react';
import { createUser, getRoles } from '../api/services';

const empty = { email: '', password: '', roles: [] };

const roleLabel = (role) => role.replace(/^ROLE_/, '');

export default function UsersPage() {
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    getRoles().then(setRoles).catch(err => setError(err.message || 'Error al cargar roles'));
  }, []);

  const toggleRole = (role) => {
    const selected = form.roles.includes(role)
      ? form.roles.filter(currentRole => currentRole !== role)
      : [...form.roles, role];
    setForm({ ...form, roles: selected });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      await createUser(form);
      setForm(empty);
      setSuccess('Usuario creado correctamente.');
    } catch (err) {
      setError(err.message || 'Error al crear usuario');
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header">
        <h1 className="page-title">Usuarios</h1>
      </div>

      <section className="card admin-panel">
        <h2 className="section-title">Crear usuario</h2>
        <form onSubmit={handleSubmit} className="form-stack">
          {success && <p className="success-message">{success}</p>}
          {error && <p className="error-message">{error}</p>}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contrasena</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={{ paddingRight: '2.5rem' }}
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', padding: '0.25rem', lineHeight: 1 }}
                tabIndex={-1}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Roles</label>
            <div className="role-grid">
              {roles.map(role => (
                <label key={role} className="checkbox-field role-option">
                  <input
                    type="checkbox"
                    checked={form.roles.includes(role)}
                    onChange={() => toggleRole(role)}
                  />
                  <span className="checkbox-label">{roleLabel(role)}</span>
                </label>
              ))}
            </div>
          </div>
          <button type="submit" className="btn btn-primary">Crear usuario</button>
        </form>
      </section>
    </div>
  );
}
