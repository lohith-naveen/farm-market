import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, Dialog, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import { api, useData, Form, DataList } from './common';

const cropCols = [['name', 'Crop'], ['quantity', 'Quintals'], ['price', '₹ / quintal']];
const amount = [['quantity', 'Quantity (quintals)', 'number'], ['price', 'Price per quintal (₹)', 'number']];

export function MyCrops() {
  const { data, error, load } = useData('/crops');
  return <Stack spacing={2}>
    <Card><CardContent><Form inline submit="Publish listing" fields={[['name', 'Crop'], ...amount]}
      onSubmit={async v => { await api('/crops', v); load(); }} /></CardContent></Card>
    <DataList rows={data} error={error} columns={cropCols} />
  </Stack>;
}

export function Search() {
  const { data, error, load } = useData('/crops');
  const [crop, setCrop] = useState(null);
  const [sent, setSent] = useState(false);
  return <Stack spacing={2}>
    <Form inline submit="Search" fields={[['f_name', 'Crop'], ['f_district', 'District'], ['f_qty', 'Minimum quantity', 'number']]}
      onSubmit={v => load('/crops?' + new URLSearchParams({ name: v.f_name, district: v.f_district, min_qty: v.f_qty || 0 }))} />
    {sent && <Alert onClose={() => setSent(false)}>Offer sent</Alert>}
    <DataList rows={data} error={error} columns={[['farmer', 'Farmer'], ['district', 'District'], ...cropCols]}
      actions={r => <Button variant="outlined" onClick={() => setCrop(r)}>Make offer</Button>} />
    <Dialog open={!!crop} onClose={() => setCrop(null)} fullWidth maxWidth="xs">
      <DialogTitle>Offer for {crop?.name}</DialogTitle>
      <DialogContent><Box pt={1}><Form submit="Send offer" fields={amount}
        onSubmit={async v => { await api(`/crops/${crop.id}/offers`, v); setCrop(null); setSent(true); }} /></Box></DialogContent>
    </Dialog>
  </Stack>;
}

export function Offers({ role }) {
  const { data, error, load } = useData('/offers');
  const [failed, setFailed] = useState('');
  const act = (id, a) => api(`/offers/${id}/${a}`, undefined, 'POST').then(() => { setFailed(''); load(); }).catch(e => setFailed(e.message));
  return <Stack spacing={2}>
    {failed && <Alert severity="error">{failed}</Alert>}
    <DataList rows={data} error={error}
      columns={[[role === 'farmer' ? 'dealer' : 'farmer', role === 'farmer' ? 'Dealer' : 'Farmer'], ['crop', 'Crop'], ['quantity', 'Quintals'], ['price', '₹ / quintal'], ['status', 'Status']]}
      actions={role === 'farmer' ? r => r.status === 'pending' && <>
        <Button variant="contained" onClick={() => act(r.id, 'accept')}>Accept</Button>
        <Button onClick={() => act(r.id, 'decline')}>Decline</Button></> : null} />
  </Stack>;
}

export function Prices({ role }) {
  const { data, error, load } = useData('/prices');
  return <Stack spacing={2}>
    {role === 'retailer' && <Card><CardContent><Form inline submit="Publish price"
      fields={[['crop', 'Crop'], ['market', 'Market'], ['price', 'Price per quintal (₹)', 'number']]}
      onSubmit={async v => { await api('/prices', v); load(); }} /></CardContent></Card>}
    <DataList rows={data} error={error} columns={[['crop', 'Crop'], ['market', 'Market'], ['price', '₹ / quintal'], ['retailer', 'Retailer'], ['date', 'Date']]} />
  </Stack>;
}

export function Admin() {
  const { data, error, load } = useData('/admin');
  return <Stack spacing={2}>
    <Box display="grid" gridTemplateColumns={{ xs: '1fr 1fr', md: 'repeat(4, 1fr)' }} gap={2}>
      {Object.entries(data?.stats || {}).map(([k, v]) => <Card key={k}><CardContent>
        <Typography>{k}</Typography><Typography variant="h4" color="primary">{v}</Typography></CardContent></Card>)}
    </Box>
    <DataList rows={data?.users} error={error}
      columns={[['name', 'Name'], ['mobile', 'Mobile'], ['role', 'Role'], ['district', 'District'], ['active', 'Active']]}
      actions={r => <Button onClick={() => api(`/admin/users/${r.id}/toggle`, undefined, 'POST').then(() => load())}>
        {r.active ? 'Deactivate' : 'Activate'}</Button>} />
  </Stack>;
}
