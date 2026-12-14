import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, CardContent, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Paper, useMediaQuery, useTheme } from '@mui/material';

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const token = JSON.parse(sessionStorage.getItem('user') || 'null')?.token;
  const res = await fetch('/api' + path, {
    method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { sessionStorage.clear(); location.reload(); }
  if (!res.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Check the values entered');
  return data;
}

export function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback((p = path) => api(p).then(d => { setData(d); setError(''); }).catch(e => setError(e.message)), [path]);
  useEffect(() => { load(); }, [load]);
  return { data, error, load };
}

export function Form({ fields, submit, onSubmit, inline }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setError('');
    try { await onSubmit(Object.fromEntries(new FormData(form))); form.reset(); }
    catch (err) { setError(err.message); }
    setBusy(false);
  };
  return (
    <Stack component="form" onSubmit={send} spacing={2} direction={inline ? { xs: 'column', md: 'row' } : 'column'}>
      {fields.map(([name, label, type = 'text', options]) => (
        <TextField key={name} name={name} label={label} type={options ? undefined : type} select={!!options}
          defaultValue={options ? options[0] : ''} required={!name.startsWith('f_')} fullWidth size="small"
          inputProps={type === 'number' ? { min: 0, step: 'any' } : undefined}>
          {options?.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
        </TextField>))}
      {error && <Alert severity="error">{error}</Alert>}
      <Button type="submit" variant="contained" disabled={busy} sx={{ flexShrink: 0 }}>{submit}</Button>
    </Stack>);
}

// Table on desktop, stacked cards on mobile
export function DataList({ rows, columns, actions, error }) {
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'));
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!rows) return <Typography>Loading…</Typography>;
  if (!rows.length) return <Typography color="text.secondary">Nothing here yet.</Typography>;
  if (mobile) return (
    <Stack spacing={1.5}>{rows.map(r => (
      <Card key={r.id}><CardContent>
        {columns.map(([k, label]) => <Typography key={k}><b>{label}:</b> {String(r[k])}</Typography>)}
        {actions && <Stack direction="row" spacing={1} mt={1}>{actions(r)}</Stack>}
      </CardContent></Card>))}
    </Stack>);
  return (
    <TableContainer component={Paper}><Table>
      <TableHead><TableRow>{columns.map(([k, l]) => <TableCell key={k}>{l}</TableCell>)}{actions && <TableCell>Actions</TableCell>}</TableRow></TableHead>
      <TableBody>{rows.map(r => (
        <TableRow key={r.id}>{columns.map(([k]) => <TableCell key={k}>{String(r[k])}</TableCell>)}
          {actions && <TableCell><Stack direction="row" spacing={1}>{actions(r)}</Stack></TableCell>}
        </TableRow>))}
      </TableBody>
    </Table></TableContainer>);
}
