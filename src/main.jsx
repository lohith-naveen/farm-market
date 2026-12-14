import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App';
const theme = createTheme({ palette: { primary: { main: '#1F5C3A' }, secondary: { main: '#E9B949' }, background: { default: '#F3F6F0' } } });
createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}><CssBaseline /><App /></ThemeProvider>);
