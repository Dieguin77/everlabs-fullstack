import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from './store/store';
import { getProfile } from './store/slices/authSlice';
import Login from './components/Login';
import Header from './components/Header';
import KanbanBoard from './components/KanbanBoard';
import './App.css';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, isCheckingSession, isWakingServer, token } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    // If we have a token, try to get the user profile
    if (token && !isAuthenticated) {
      dispatch(getProfile());
    }
  }, [dispatch, token, isAuthenticated]);

  // Only while a saved session is checked: the login screen stays mounted during a login,
  // so that its "server waking up" notice and the typed e-mail are not lost.
  if (isCheckingSession) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p role="status">
          {isWakingServer ? 'O servidor gratuito está acordando; pode levar até 1 minuto...' : 'Carregando...'}
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="app">
      <Header />
      <KanbanBoard />
    </div>
  );
}

export default App;
