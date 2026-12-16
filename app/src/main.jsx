import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/wght.css';
import './index.css';
import './game.css';
import App from './App.jsx';
import { tapFeedback } from './haptics.js';

tapFeedback();
createRoot(document.getElementById('root')).render(<App />);
