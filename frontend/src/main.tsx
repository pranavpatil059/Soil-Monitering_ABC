import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Add error boundary for debugging
const root = createRoot(document.getElementById("root")!);

try {
  root.render(<App />);
} catch (error) {
  console.error('App render error:', error);
  root.render(<div>Error loading app: {error.message}</div>);
}
