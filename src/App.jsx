import { useState } from 'react';
import { AppBar, Button, Card, CardContent, Container, Tab, Tabs, Toolbar, Typography } from '@mui/material';
import { api, Form } from './common';
import { MyCrops, Search, Offers, Prices, Admin } from './pages';

const menus = {
  farmer: { 'My crops': MyCrops, Offers, Prices },
  dealer: { Search, Offers, Prices },
  retailer: { Prices },
  admin: { Dashboard: Admin, Prices },
};

function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const fields = [['mobile', 'Mobile number (10 digits)', 'tel'], ['password', 'Password (8+ characters)', 'password'],
    ...(isNew ? [['name', 'Name'], ['district', 'District'], ['role', 'I am a', 'text', ['farmer', 'dealer', 'retailer']]] : [])];
  return <Container maxWidth="xs" sx={{ py: 4 }}><Card><CardContent>
    <Typography variant="h5" mb={2}>{isNew ? 'Create account' : 'Sign in'}</Typography>
    <Form key={String(isNew)} fields={fields} submit={isNew ? 'Register' : 'Sign in'}
      onSubmit={async v => onLogin(await api(isNew ? '/register' : '/login', v))} />
    <Button fullWidth onClick={() => setNew(!isNew)}>{isNew ? 'I already have an account' : 'Create an account'}</Button>
  </CardContent></Card></Container>;
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('user') || 'null'));
  const [tab, setTab] = useState(0);
  if (!user) return <Auth onLogin={u => { sessionStorage.setItem('user', JSON.stringify(u)); setUser(u); setTab(0); }} />;
  const items = Object.entries(menus[user.role]);
  const [, Page] = items[tab] || items[0];
  return <>
    <AppBar position="sticky">
      <Toolbar><Typography variant="h6" noWrap sx={{ flex: 1 }}>Farm Market · {user.name}</Typography>
        <Button color="inherit" onClick={() => { sessionStorage.clear(); setUser(null); }}>Sign out</Button></Toolbar>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" textColor="inherit" indicatorColor="secondary">
        {items.map(([label]) => <Tab key={label} label={label} />)}
      </Tabs>
    </AppBar>
    <Container sx={{ py: 3 }}><Page key={tab} role={user.role} /></Container>
  </>;
}
