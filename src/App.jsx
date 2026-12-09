import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { AppRoutes } from './routes/AppRoutes';
import { DetectiveAssistant } from './components/matching/DetectiveAssistant';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppDataProvider>
          <AppRoutes />
          <DetectiveAssistant />
        </AppDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
