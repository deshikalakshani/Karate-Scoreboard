import React, { useState, useEffect } from 'react';
import './DisplayBoard.css';

const { ipcRenderer } = window.require ? window.require('electron') : { ipcRenderer: null };

const DisplayBoard = () => {
    const [blueScore, setBlueScore] = useState(0);
    const [redScore, setRedScore] = useState(0);
    const [bluePenalties, setBluePenalties] = useState({ c1: false, c2: false, c3: false, hc: false, h: false });
    const [redPenalties, setRedPenalties] = useState({ c1: false, c2: false, c3: false, hc: false, h: false });
    const [blueSenshu, setBlueSenshu] = useState(false);
    const [redSenshu, setRedSenshu] = useState(false);
    const [timer, setTimer] = useState(120);
    const [roundNumber, setRoundNumber] = useState(1);
    const [blueName, setBlueName] = useState('');
    const [redName, setRedName] = useState('');
    const [blueCountry, setBlueCountry] = useState('');
    const [redCountry, setRedCountry] = useState('');
    const [tatamiNumber, setTatamiNumber] = useState('1');
    const [matchInfo, setMatchInfo] = useState('CHAMPIONSHIP');
    const [matchNumber, setMatchNumber] = useState('#0823');
    const [eventCategory, setEventCategory] = useState('Male +75kg');

    useEffect(() => {
        if (ipcRenderer) {
            ipcRenderer.on('score-update', (event, data) => {
                console.log('📥 Display received update:', data);
                console.log('Blue Penalties received:', data.bluePenalties);
                console.log('Red Penalties received:', data.redPenalties);
                setBlueScore(data.blueScore);
                setRedScore(data.redScore);
                setBluePenalties(data.bluePenalties);
                setRedPenalties(data.redPenalties);
                setBlueSenshu(data.blueSenshu || false);
                setRedSenshu(data.redSenshu || false);
                setTimer(data.timer);
                setRoundNumber(data.roundNumber);
                setBlueName(data.blueName);
                setRedName(data.redName);
                setBlueCountry(data.blueCountry || '');
                setRedCountry(data.redCountry || '');
                setTatamiNumber(data.tatamiNumber || '1');
                setMatchInfo(data.matchInfo || 'CHAMPIONSHIP');
                setMatchNumber(data.matchNumber || '#0823');
                setEventCategory(data.eventCategory || 'Male +75kg');
            });
        }

        return () => {
            if (ipcRenderer) {
                ipcRenderer.removeAllListeners('score-update');
            }
        };
    }, []);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const renderPenalties = (penalties) => {
        console.log('🎨 Rendering penalties:', penalties);
        return (
            <div className="penalty-display">
                {penalties.c1 && <span className="penalty-indicator chui">C1</span>}
                {penalties.c2 && <span className="penalty-indicator chui">C2</span>}
                {penalties.c3 && <span className="penalty-indicator chui">C3</span>}
                {penalties.hc && <span className="penalty-indicator hansoku-chui">HC</span>}
                {penalties.h && <span className="penalty-indicator hansoku">H</span>}
            </div>
        );
    };

    return (
        <div className="display-board">
            {/* Top Section - Country Codes and Timer */}
            <div className="top-section">
                <div className="left-competitor">
                    <div className="country-flag-box red-flag">
                        {redCountry || 'RED'}
                    </div>
                    <div className="player-name-display red-name">
                        {redName || 'AKA'}
                    </div>
                </div>

                <div className="timer-section-main">
                    <div className="timer-display-pro">
                        <span className="time-main">{formatTime(timer)}</span>
                    </div>
                </div>

                <div className="right-competitor">
                    <div className="country-flag-box blue-flag">
                        {blueCountry || 'BLUE'}
                    </div>
                    <div className="player-name-display blue-name">
                        {blueName || 'AO'}
                    </div>
                </div>
            </div>

            {/* Middle Section - Grid: scores above, penalties + WARNING on single row below */}
            <div className="middle-grid">
                <div className="left-score">
                    <div className="score-box-large red-score-box">
                        <div className="score-number">{redScore}</div>
                        {redSenshu && (
                            <div className="senshu-indicator no-anim" role="note" aria-label="Senshu awarded">
                                <span className="senshu-star">★</span>
                                <span className="senshu-text">SENSHU</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="center-empty" />

                <div className="right-score">
                    <div className="score-box-large blue-score-box">
                        <div className="score-number">{blueScore}</div>
                        {blueSenshu && (
                            <div className="senshu-indicator no-anim" role="note" aria-label="Senshu awarded">
                                <span className="senshu-star">★</span>
                                <span className="senshu-text">SENSHU</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="left-penalties">{renderPenalties(redPenalties)}</div>
                <div className="warning-row-center"><span>WARNING</span></div>
                <div className="right-penalties">{renderPenalties(bluePenalties)}</div>
            </div>

            {/* Bottom Section - Match Info */}
            <div className="bottom-section">
                <div className="info-item">
                    <div className="info-label-small">TATAMI {tatamiNumber}</div>
                    <div className="info-value-small">{eventCategory}</div>
                </div>
                <div className="center-round">
                    <div className="round-display">{roundNumber} : {roundNumber}</div>
                </div>
                <div className="info-item right-align">
                    <div className="info-label-small">{matchInfo}</div>
                    <div className="info-value-small">NO. {matchNumber.replace('#', '')}</div>
                </div>
            </div>
        </div>
    );
};

export default DisplayBoard;
