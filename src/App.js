import React, { useState, useEffect } from 'react';
import './App.css';
import ControlPanel from './components/ControlPanel';
import DisplayBoard from './components/DisplayBoard';

function App() {
    const [isDisplay, setIsDisplay] = useState(false);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        setIsDisplay(urlParams.get('display') === 'true');
    }, []);

    return (
        <div className="App">
            {isDisplay ? <DisplayBoard /> : <ControlPanel />}
        </div>
    );
}

export default App;
