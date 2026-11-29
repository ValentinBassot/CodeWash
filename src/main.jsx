import React from 'react';
import ReactDOM from 'react-dom/client';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LoadingGate from './components/LoadingGate.jsx';
import { installMonitoring } from './monitoring';
import { browserStorage } from './persistence/profileStorage';
import { loadGame } from './utils/preload';
import './index.css';

installMonitoring();

const load = (onProgress) =>
    loadGame({
        importApp: () => import('./App.jsx'),
        importData: () => import('./constants/gameData.jsx'),
        storage: browserStorage,
        onProgress,
    });

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <ErrorBoundary>
            <LoadingGate load={load} />
        </ErrorBoundary>
    </React.StrictMode>,
);
