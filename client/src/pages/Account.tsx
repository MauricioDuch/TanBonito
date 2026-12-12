import { ChangeEvent, FormEvent, useState } from 'react';
import { api } from '../api';

const MIN_LENGTH = 8;
const EMPTY = { current: '', next: '', repeat: '' };

export default function Account() {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field: keyof typeof EMPTY) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [field]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (form.next.length < MIN_LENGTH) return setError(`La nueva contraseña tiene que tener al menos ${MIN_LENGTH} caracteres`);
    if (form.next !== form.repeat) return setError('Las dos contraseñas nuevas no coinciden');

    setSaving(true);
    try {
      await api.post('/auth/password', { current: form.current, next: form.next });
      setForm(EMPTY);
      setMessage('Listo, la contraseña se cambió. Usala la próxima vez que entres.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2>Cambiar contraseña</h2>
      <form className="card narrow-form" onSubmit={submit}>
        <label>
          Contraseña actual
          <input type="password" value={form.current} onChange={set('current')} autoComplete="current-password" />
        </label>
        <label>
          Nueva contraseña
          <input type="password" value={form.next} onChange={set('next')} autoComplete="new-password" />
        </label>
        <label>
          Repetir nueva contraseña
          <input type="password" value={form.repeat} onChange={set('repeat')} autoComplete="new-password" />
        </label>
        <p className="muted" style={{ margin: 0 }}>Al menos {MIN_LENGTH} caracteres. Mejor si son varias palabras con algún número.</p>
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
        <button disabled={saving || !form.current || !form.next || !form.repeat}>
          {saving ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </form>
    </div>
  );
}
