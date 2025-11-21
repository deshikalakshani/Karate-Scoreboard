import React, { useState, useEffect, useCallback } from 'react';
import './ControlPanel.css';

const { ipcRenderer } = window.require ? window.require('electron') : { ipcRenderer: null };

const ControlPanel = () => {
    const [blueScore, setBlueScore] = useState(0);
    const [redScore, setRedScore] = useState(0);
    // WKF Penalty System: C1, C2, C3 (Chui), HC (Hansoku-Chui), H (Hansoku/Disqualification)
    const [bluePenalties, setBluePenalties] = useState({ c1: false, c2: false, c3: false, hc: false, h: false });
    const [redPenalties, setRedPenalties] = useState({ c1: false, c2: false, c3: false, hc: false, h: false });
    const [blueSenshu, setBlueSenshu] = useState(false);
    const [redSenshu, setRedSenshu] = useState(false);
    const [timer, setTimer] = useState(120); // 2 minutes default
    const [isRunning, setIsRunning] = useState(false);
    const [roundNumber, setRoundNumber] = useState(1);
    const [blueName, setBlueName] = useState('');
    const [redName, setRedName] = useState('');
    const [blueCountry, setBlueCountry] = useState('');
    const [redCountry, setRedCountry] = useState('');
    const [displayWindowOpen, setDisplayWindowOpen] = useState(false);
    const [tatamiNumber, setTatamiNumber] = useState('1');
    const [matchInfo, setMatchInfo] = useState('CHAMPIONSHIP');
    const [matchNumber, setMatchNumber] = useState('#0823');
    const [eventCategory, setEventCategory] = useState('Male +75kg');

    // Send updates to display window
    const sendUpdate = useCallback(() => {
        if (ipcRenderer) {
            const data = {
                blueScore,
                redScore,
                bluePenalties,
                redPenalties,
                blueSenshu,
                redSenshu,
                timer,
                isRunning,
                roundNumber,
                blueName,
                redName,
                blueCountry,
                redCountry,
                tatamiNumber,
                matchInfo,
                matchNumber,
                eventCategory,
            };
            console.log('📤 Sending update:', data);
            console.log('Blue Penalties:', bluePenalties);
            console.log('Red Penalties:', redPenalties);
            ipcRenderer.send('score-update', data);
        }
    }, [blueScore, redScore, bluePenalties, redPenalties, blueSenshu, redSenshu, timer, isRunning, roundNumber, blueName, redName, blueCountry, redCountry, tatamiNumber, matchInfo, matchNumber, eventCategory]);

    // Listen for sync requests from display window
    useEffect(() => {
        if (ipcRenderer) {
            const handleSyncRequest = () => {
                sendUpdate();
            };

            ipcRenderer.on('request-sync', handleSyncRequest);

            return () => {
                ipcRenderer.removeListener('request-sync', handleSyncRequest);
            };
        }
    }, [sendUpdate]);

    useEffect(() => {
        sendUpdate();
    }, [sendUpdate]);

    // Timer logic
    useEffect(() => {
        let interval;
        if (isRunning && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        setIsRunning(false);
                        playSound('end');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isRunning, timer]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.target.tagName === 'INPUT') return;

            switch (e.key.toLowerCase()) {
                case 'q': setBlueScore((s) => Math.max(0, s - 1)); break;
                case 'w': setBlueScore((s) => s + 1); playSound('point'); break;
                case 'e': setBlueScore((s) => s + 2); playSound('point'); break;
                case 'r': setBlueScore((s) => s + 3); playSound('point'); break;
                case 'a': setRedScore((s) => Math.max(0, s - 1)); break;
                case 's': setRedScore((s) => s + 1); playSound('point'); break;
                case 'd': setRedScore((s) => s + 2); playSound('point'); break;
                case 'f': setRedScore((s) => s + 3); playSound('point'); break;
                case ' ': e.preventDefault(); setIsRunning((r) => !r); break;
                case 'enter': resetMatch(); break;
                default: break;
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    const playSound = (type) => {
        const audio = new Audio();
        const context = new AudioContext();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        if (type === 'point') {
            oscillator.frequency.value = 800;
            gainNode.gain.setValueAtTime(0.3, context.currentTime);
            oscillator.start(context.currentTime);
            oscillator.stop(context.currentTime + 0.1);
        } else if (type === 'end') {
            oscillator.frequency.value = 400;
            gainNode.gain.setValueAtTime(0.3, context.currentTime);
            oscillator.start(context.currentTime);
            oscillator.stop(context.currentTime + 0.5);
        }
    };

    const resetMatch = () => {
        setBlueScore(0);
        setRedScore(0);
        setBluePenalties({ c1: false, c2: false, c3: false, hc: false, h: false });
        setRedPenalties({ c1: false, c2: false, c3: false, hc: false, h: false });
        setBlueSenshu(false);
        setRedSenshu(false);
        setTimer(120);
        setIsRunning(false);
    };

    const togglePenalty = (competitor, penaltyType) => {
        if (competitor === 'blue') {
            setBluePenalties(prev => ({ ...prev, [penaltyType]: !prev[penaltyType] }));
        } else {
            setRedPenalties(prev => ({ ...prev, [penaltyType]: !prev[penaltyType] }));
        }
    }; const openDisplay = () => {
        if (ipcRenderer) {
            ipcRenderer.send('open-display');
            setDisplayWindowOpen(true);
            // Send current state after a short delay to ensure window is ready
            setTimeout(() => {
                sendUpdate();
            }, 500);
        } else {
            // For web browser testing
            window.open(window.location.origin + '?display=true', '_blank', 'fullscreen=yes');
            setDisplayWindowOpen(true);
        }
    }; const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="control-panel">
            <button className="display-btn-top" onClick={openDisplay}>
                Open Display Window
            </button>

            <div className="match-info">
                <div className="info-group">
                    <label>Round:</label>
                    <input
                        type="number"
                        value={roundNumber}
                        onChange={(e) => setRoundNumber(parseInt(e.target.value) || 1)}
                        min="1"
                    />
                </div>
                <div className="info-group">
                    <label>Tatami:</label>
                    <input
                        type="text"
                        value={tatamiNumber}
                        onChange={(e) => setTatamiNumber(e.target.value)}
                        placeholder="1"
                    />
                </div>
                <div className="info-group">
                    <label>Event Category:</label>
                    <input
                        type="text"
                        value={eventCategory}
                        onChange={(e) => setEventCategory(e.target.value)}
                        placeholder="Male +75kg / Female -55kg"
                    />
                </div>
                <div className="info-group">
                    <label>Match Info:</label>
                    <input
                        type="text"
                        value={matchInfo}
                        onChange={(e) => setMatchInfo(e.target.value)}
                        placeholder="CHAMPIONSHIP"
                    />
                </div>
                <div className="info-group">
                    <label>Match #:</label>
                    <input
                        type="text"
                        value={matchNumber}
                        onChange={(e) => setMatchNumber(e.target.value)}
                        placeholder="#0823"
                    />
                </div>
            </div>

            <div className="competitors-section">
                {/* Blue Corner */}
                <div className="competitor blue-corner">
                    <div className="competitor-header">
                        <div className="player-info-input">
                            <input
                                type="text"
                                className="name-input blue"
                                value={blueName}
                                onChange={(e) => setBlueName(e.target.value)}
                                placeholder="Player Name"
                            />
                            <input
                                type="text"
                                className="name-input blue"
                                value={blueCountry}
                                onChange={(e) => setBlueCountry(e.target.value)}
                                placeholder="Country (JPN, USA)"
                                maxLength="4"
                            />
                        </div>
                    </div>

                    <div className="score-senshu-row">
                        <div className="score-display blue-score">{blueScore}</div>
                        <button
                            onClick={() => {
                                setBlueSenshu(!blueSenshu);
                                if (!blueSenshu) setRedSenshu(false); // Only one can have Senshu
                            }}
                            className={`btn-senshu ${blueSenshu ? 'active' : ''}`}
                        >
                            ⭐ SENSHU {blueSenshu ? '✓' : ''}
                        </button>
                    </div>

                    <div className="controls">
                        <h3>Score Controls (WKF Rules)</h3>
                        <div className="button-grid-wkf">
                            <button onClick={() => setBlueScore(Math.max(0, blueScore - 1))} className="btn-minus">
                                -1 (Q)
                            </button>
                            <button onClick={() => { setBlueScore(blueScore + 1); playSound('point'); }} className="btn-yuko">
                                Yuko +1 (W)
                            </button>
                            <button onClick={() => { setBlueScore(blueScore + 2); playSound('point'); }} className="btn-wazari">
                                Waza-ari +2 (E)
                            </button>
                            <button onClick={() => { setBlueScore(blueScore + 3); playSound('point'); }} className="btn-ippon">
                                Ippon +3 (R)
                            </button>
                        </div>
                    </div>

                    <div className="penalties">
                        <h3>WKF Penalties (Category 1)</h3>
                        <div className="penalty-controls-wkf">
                            <button
                                className={`penalty-btn ${bluePenalties.c1 ? 'active' : ''}`}
                                onClick={() => togglePenalty('blue', 'c1')}
                            >
                                C1 {bluePenalties.c1 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn ${bluePenalties.c2 ? 'active' : ''}`}
                                onClick={() => togglePenalty('blue', 'c2')}
                            >
                                C2 {bluePenalties.c2 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn ${bluePenalties.c3 ? 'active' : ''}`}
                                onClick={() => togglePenalty('blue', 'c3')}
                            >
                                C3 {bluePenalties.c3 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn hansoku-chui ${bluePenalties.hc ? 'active' : ''}`}
                                onClick={() => togglePenalty('blue', 'hc')}
                            >
                                HC {bluePenalties.hc ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn hansoku ${bluePenalties.h ? 'active' : ''}`}
                                onClick={() => togglePenalty('blue', 'h')}
                            >
                                H {bluePenalties.h ? '✓' : ''}
                            </button>
                        </div>

                        {/* Active Penalties Display */}
                        <div className="active-penalties-display">
                            <h4>Active Warnings:</h4>
                            <div className="penalties-visual">
                                {bluePenalties.c1 && <span className="penalty-badge chui-badge">C1</span>}
                                {bluePenalties.c2 && <span className="penalty-badge chui-badge">C2</span>}
                                {bluePenalties.c3 && <span className="penalty-badge chui-badge">C3</span>}
                                {bluePenalties.hc && <span className="penalty-badge hc-badge">HC</span>}
                                {bluePenalties.h && <span className="penalty-badge h-badge">H</span>}
                                {!bluePenalties.c1 && !bluePenalties.c2 && !bluePenalties.c3 && !bluePenalties.hc && !bluePenalties.h &&
                                    <span className="no-penalties">No Penalties</span>}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Timer & Controls */}
                <div className="center-controls">
                    <div className="timer-display">
                        <div className="timer-value">{formatTime(timer)}</div>
                        <div className="timer-label">TIME</div>
                    </div>

                    <div className="timer-input-group">
                        <label>Timer (sec):</label>
                        <input
                            type="number"
                            value={timer}
                            onChange={(e) => setTimer(parseInt(e.target.value) || 0)}
                            min="0"
                        />
                    </div>

                    <div className="main-controls">
                        <button
                            className={`btn-timer ${isRunning ? 'stop' : 'start'}`}
                            onClick={() => setIsRunning(!isRunning)}
                        >
                            {isRunning ? '⏸ PAUSE (Space)' : '▶ START (Space)'}
                        </button>
                        <button className="btn-reset" onClick={resetMatch}>
                            🔄 RESET (Enter)
                        </button>
                    </div>

                    <div className="quick-timer">
                        <button onClick={() => setTimer(120)}>2:00</button>
                        <button onClick={() => setTimer(180)}>3:00</button>
                        <button onClick={() => setTimer(90)}>1:30</button>
                    </div>
                </div>

                {/* Red Corner */}
                <div className="competitor red-corner">
                    <div className="competitor-header">
                        <div className="player-info-input">
                            <input
                                type="text"
                                className="name-input red"
                                value={redName}
                                onChange={(e) => setRedName(e.target.value)}
                                placeholder="Player Name"
                            />
                            <input
                                type="text"
                                className="name-input red"
                                value={redCountry}
                                onChange={(e) => setRedCountry(e.target.value)}
                                placeholder="Country (e.g., JPN, USA)"
                                maxLength="4"
                            />
                        </div>
                    </div>

                    <div className="score-senshu-row">
                        <div className="score-display red-score">{redScore}</div>
                        <button
                            onClick={() => {
                                setRedSenshu(!redSenshu);
                                if (!redSenshu) setBlueSenshu(false); // Only one can have Senshu
                            }}
                            className={`btn-senshu ${redSenshu ? 'active' : ''}`}
                        >
                            ⭐ SENSHU {redSenshu ? '✓' : ''}
                        </button>
                    </div>

                    <div className="controls">
                        <h3>Score Controls (WKF Rules)</h3>
                        <div className="button-grid-wkf">
                            <button onClick={() => setRedScore(Math.max(0, redScore - 1))} className="btn-minus">
                                -1 (A)
                            </button>
                            <button onClick={() => { setRedScore(redScore + 1); playSound('point'); }} className="btn-yuko">
                                Yuko +1 (S)
                            </button>
                            <button onClick={() => { setRedScore(redScore + 2); playSound('point'); }} className="btn-wazari">
                                Waza-ari +2 (D)
                            </button>
                            <button onClick={() => { setRedScore(redScore + 3); playSound('point'); }} className="btn-ippon">
                                Ippon +3 (F)
                            </button>
                        </div>
                    </div>

                    <div className="penalties">
                        <h3>WKF Penalties (Category 1)</h3>
                        <div className="penalty-controls-wkf">
                            <button
                                className={`penalty-btn ${redPenalties.c1 ? 'active' : ''}`}
                                onClick={() => togglePenalty('red', 'c1')}
                            >
                                C1 {redPenalties.c1 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn ${redPenalties.c2 ? 'active' : ''}`}
                                onClick={() => togglePenalty('red', 'c2')}
                            >
                                C2 {redPenalties.c2 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn ${redPenalties.c3 ? 'active' : ''}`}
                                onClick={() => togglePenalty('red', 'c3')}
                            >
                                C3 {redPenalties.c3 ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn hansoku-chui ${redPenalties.hc ? 'active' : ''}`}
                                onClick={() => togglePenalty('red', 'hc')}
                            >
                                HC {redPenalties.hc ? '✓' : ''}
                            </button>
                            <button
                                className={`penalty-btn hansoku ${redPenalties.h ? 'active' : ''}`}
                                onClick={() => togglePenalty('red', 'h')}
                            >
                                H {redPenalties.h ? '✓' : ''}
                            </button>
                        </div>

                        {/* Active Penalties Display */}
                        <div className="active-penalties-display">
                            <h4>Active Warnings:</h4>
                            <div className="penalties-visual">
                                {redPenalties.c1 && <span className="penalty-badge chui-badge">C1</span>}
                                {redPenalties.c2 && <span className="penalty-badge chui-badge">C2</span>}
                                {redPenalties.c3 && <span className="penalty-badge chui-badge">C3</span>}
                                {redPenalties.hc && <span className="penalty-badge hc-badge">HC</span>}
                                {redPenalties.h && <span className="penalty-badge h-badge">H</span>}
                                {!redPenalties.c1 && !redPenalties.c2 && !redPenalties.c3 && !redPenalties.hc && !redPenalties.h &&
                                    <span className="no-penalties">No Penalties</span>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ControlPanel;
