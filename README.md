# Plataforma de Gestión Médica — Frontend

Aplicación web para la gestión de citas médicas. Consume la API REST del backend en `http://localhost:8080`.

---

## Tecnologías

| Tecnología | Versión |
|---|---|
| React | 19 |
| Vite | 8 |
| react-router-dom | 7 |
| recharts | 3 |

---

## Requisitos previos

- Node.js 18+
- El backend debe estar corriendo en `http://localhost:8080`

---

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev
```

La aplicación arranca en `http://localhost:5173`.

---

## Compilar para producción

```bash
npm run build
```

---

## Módulos disponibles

| Módulo | Ruta | Roles |
|---|---|---|
| Dashboard | `/` | ADMIN, DOCTOR, RECEPTIONIST |
| Usuarios | `/users` | ADMIN |
| Pacientes | `/patients` | ADMIN, RECEPTIONIST |
| Doctores | `/doctors` | ADMIN, RECEPTIONIST, DOCTOR |
| Catálogo | `/catalogos` | ADMIN |
| Consultorios | `/offices` | ADMIN |
| Citas | `/appointments` | ADMIN, RECEPTIONIST, DOCTOR |
| Disponibilidad | `/availability` | ADMIN, RECEPTIONIST, DOCTOR |
| Reportes | `/reports` | ADMIN |

---

## Credenciales de prueba

| Email | Contraseña | Rol |
|---|---|---|
| `admin@admin.com` | `Admin1234` | ADMIN |
