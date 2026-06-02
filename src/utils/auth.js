export const getRole = () => localStorage.getItem('role');
export const hasRole = (...roles) => roles.includes(localStorage.getItem('role'));
export const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('role'); };

export const getToken = () => localStorage.getItem('token');

export const getTokenPayload = (token = getToken()) => {
  if (!token) return {};

  try {
    const payload = token.split('.')[1];
    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, '=');
    return JSON.parse(atob(paddedPayload));
  } catch {
    return {};
  }
};

export const getUsername = () => {
  const payload = getTokenPayload();
  return payload.username || payload.email || payload.sub || '';
};

export const getRoleFromToken = (token) => {
  const payload = getTokenPayload(token);
  const role = payload.role || (Array.isArray(payload.roles) ? payload.roles[0] : payload.roles);

  return typeof role === 'string' ? role.replace(/^ROLE_/, '') : '';
};
