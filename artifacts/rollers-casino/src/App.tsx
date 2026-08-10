import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowDownToLine, BadgeCheck, CircleHelp, History, LockKeyhole, Minus, Plus, RefreshCw, ShieldCheck, TimerReset, Users, X, Zap } from 'lucide-react';

type Phase = 'countdown' | 'live' | 'crashed';
type Bet = { amount: number; cashedOutAt?: number; payout?: number };
type CrashRound = { id: string; multiplier: number; time: string };
type Player = { name: string; initials: string; bet: number; payout?: number; color?: string };

const startingHistory: CrashRound[] = [
  { id: '#4891', multiplier: 2.46, time: 'just now' }, { id: '#4890', multiplier: 1.18, time: '32s ago' },
  { id: '#4889', multiplier: 7.12, time: '1m ago' }, { id: '#4888', multiplier: 3.84, time: '2m ago' },
  { id: '#4887', multiplier: 1.63, time: '3m ago' }, { id: '#4886', multiplier: 12.07, time: '4m ago' },
  { id: '#4885', multiplier: 2.09, time: '5m ago' }, { id: '#4884', multiplier: 1.04, time: '6m ago' },
];
const demoPlayers: Player[] = [
  { name: 'RookSeven', initials: 'RS', bet: 40, payout: 112.8, color: 'mint' }, { name: 'Mira Vale', initials: 'MV', bet: 25, payout: 66.5, color: 'gold' },
  { name: 'northstar', initials: 'NS', bet: 80, payout: 0 }, { name: 'lumen_22', initials: 'L2', bet: 15, payout: 28.2 }, { name: 'You', initials: 'YO', bet: 25, color: 'mint' },
];
const money = (value: number) => `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const multiplierTone = (value: number) => value < 2 ? 'low' : value < 5 ? 'mid' : 'high';

function Home() {
  const [phase, setPhase] = useState<Phase>('countdown');
  const [countdown, setCountdown] = useState(6);
  const [multiplier, setMultiplier] = useState(1);
  const [round, setRound] = useState(4902);
  const [crashAt, setCrashAt] = useState(3.72);
  const [balance, setBalance] = useState(1280.4);
  const [betAmount, setBetAmount] = useState(25);
  const [activeBet, setActiveBet] = useState<Bet | null>(null);
  const [autoCashout, setAutoCashout] = useState(true);
  const [autoTarget, setAutoTarget] = useState(2.5);
  const [history, setHistory] = useState(startingHistory);
  const [panel, setPanel] = useState<'players' | 'history'>('players');
  const [mobilePanel, setMobilePanel] = useState<'game' | 'history' | 'fairness'>('game');
  const [fairnessOpen, setFairnessOpen] = useState(false);
  const [toast, setToast] = useState('');
  const phaseRef = useRef(phase);
  const betRef = useRef(activeBet);
  const toastTimer = useRef<number | undefined>(undefined);
  phaseRef.current = phase;
  betRef.current = activeBet;

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  };
  const beginRound = () => {
    setRound((value) => value + 1); setMultiplier(1); setCountdown(6);
    setCrashAt(Number((1.1 + Math.random() * 6.7).toFixed(2))); setActiveBet(null); setPhase('countdown');
  };

  useEffect(() => {
    if (phase === 'countdown') {
      const timer = window.setInterval(() => setCountdown((value) => {
        if (value <= 1) { setPhase('live'); return 0; } return value - 1;
      }), 1000);
      return () => window.clearInterval(timer);
    }
    if (phase === 'live') {
      const timer = window.setInterval(() => setMultiplier((value) => {
        const next = Number((value + 0.008 + value * 0.0009).toFixed(2));
        if (next >= crashAt) { setPhase('crashed'); return crashAt; }
        if (autoCashout && betRef.current && !betRef.current.cashedOutAt && next >= autoTarget) {
          const payout = Number((betRef.current.amount * autoTarget).toFixed(2));
          setBalance((current) => current + payout);
          setActiveBet((bet) => bet ? { ...bet, cashedOutAt: autoTarget, payout } : bet);
          showToast(`Auto cashout secured ${money(payout)}`);
        }
        return next;
      }), 100);
      return () => window.clearInterval(timer);
    }
    const timer = window.setTimeout(beginRound, 2600);
    return () => window.clearTimeout(timer);
  }, [phase, crashAt, autoCashout, autoTarget]);

  useEffect(() => {
    if (phase === 'crashed') setHistory((items) => [{ id: `#${round}`, multiplier: crashAt, time: 'just now' }, ...items].slice(0, 8));
  }, [phase, round, crashAt]);

  const placeBet = () => {
    if (phase !== 'countdown') return showToast('Bets open during the countdown only');
    if (activeBet) return showToast('You already have a bet in this round');
    if (!Number.isFinite(betAmount) || betAmount < 1) return showToast('Enter at least $1.00');
    if (betAmount > balance) return showToast('Your demo wallet is too low for that bet');
    setBalance((current) => current - betAmount); setActiveBet({ amount: betAmount }); showToast(`${money(betAmount)} bet placed for round #${round}`);
  };
  const cashOut = () => {
    if (phase !== 'live' || !activeBet || activeBet.cashedOutAt) return;
    const at = multiplier; const payout = Number((activeBet.amount * at).toFixed(2));
    setBalance((current) => current + payout); setActiveBet((bet) => bet ? { ...bet, cashedOutAt: at, payout } : bet);
    showToast(`Cashed out at ${at.toFixed(2)}x for ${money(payout)}`);
  };
  const changeAmount = (delta: number) => setBetAmount((value) => Math.max(1, Number((value + delta).toFixed(2))));
  const addFunds = () => { setBalance((value) => value + 500); showToast('$500.00 demo funds added'); };
  const resetWallet = () => { setBalance(1280.4); setActiveBet(null); showToast('Demo wallet reset to $1,280.40'); };
  const sortedPlayers = useMemo(() => {
    const you = activeBet ? { ...demoPlayers[4], bet: activeBet.amount, payout: activeBet.payout } : demoPlayers[4];
    return demoPlayers.slice(0, 4).concat(you);
  }, [activeBet]);
  const actionLabel = phase === 'countdown' ? activeBet ? 'Bet placed' : `Place bet · ${money(betAmount)}` : phase === 'live' ? activeBet?.cashedOutAt ? `Cashed at ${activeBet.cashedOutAt.toFixed(2)}x` : 'Cash out now' : 'Round ended';

  return (
    <div className="casino-app">
      <div className="shell">
        <header className="topbar">
          <a href="/" className="brand" data-testid="link-home"><span className="brand-mark"><Zap size={21} strokeWidth={2.6} /></span><span className="brand-word">rollers<span>.</span></span></a>
          <nav className="top-links" aria-label="Game navigation">
            <button className={`top-link ${mobilePanel === 'game' ? 'active' : ''}`} onClick={() => setMobilePanel('game')} data-testid="button-nav-game">Crash</button>
            <button className={`top-link ${mobilePanel === 'history' ? 'active' : ''}`} onClick={() => setMobilePanel('history')} data-testid="button-nav-history">Game history</button>
            <button className="top-link" onClick={() => setFairnessOpen(true)} data-testid="button-nav-fairness">Fairness</button>
          </nav>
          <div className="wallet" data-testid="display-wallet"><div className="wallet-copy"><div className="eyebrow">Demo wallet</div><div className="wallet-value">{money(balance)}</div></div><button className="wallet-button" onClick={addFunds} data-testid="button-add-funds">Add funds</button></div>
        </header>

        <section className="intro"><div><div className="kicker">Live table · provably fair</div><h1 className="page-title">Catch the climb. <em>Call the drop.</em></h1></div><p className="intro-note">A live demo table built for the cleanest kind of tension. Set your stake, watch the line, and leave before the house clock does.</p></section>

        <main className="layout">
          <div className="left-column">
            <section className="glass-panel game-panel" data-testid="panel-crash-game">
              <div className="round-header"><div className="round-meta"><span className="live-dot" /><span>LIVE ROUND</span><span className="round-id" data-testid="text-round-id">#{round}</span></div><div className={`round-state ${phase}`} data-testid="status-round"><Activity size={13} /> {phase === 'countdown' ? 'Accepting bets' : phase === 'live' ? 'In flight' : 'Crashed'}</div></div>
              <div className="chart-stage"><div className="stage-grid" /><div className="trajectory" /><div className="multiplier-wrap"><div className={`multiplier ${phase}`} data-testid="text-multiplier">{phase === 'countdown' ? `${countdown}` : `${multiplier.toFixed(2)}x`}</div><div className="stage-caption" data-testid="text-stage-caption">{phase === 'countdown' ? <><strong>Next round starts in</strong> seconds</> : phase === 'live' ? <><strong>Multiplier is climbing</strong> · cash out anytime</> : <><strong>The line dropped at {crashAt.toFixed(2)}x</strong></>}</div>{phase === 'countdown' && <div className="countdown-line"><span style={{ width: `${(countdown / 6) * 100}%` }} /></div>}{phase === 'crashed' && <div className="crash-tag">Round complete</div>}</div></div>
              <div className="bet-zone">
                <div><div className="bet-label"><span>Your stake</span><strong>Balance {money(balance)}</strong></div><div className="amount-control"><button className="amount-step" onClick={() => changeAmount(-5)} aria-label="Decrease bet amount" data-testid="button-decrease-bet"><Minus size={15} /></button><input className="amount-input" type="number" min="1" step="1" value={betAmount} onChange={(event) => setBetAmount(Number(event.target.value))} aria-label="Bet amount" data-testid="input-bet-amount" /><button className="amount-step" onClick={() => changeAmount(5)} aria-label="Increase bet amount" data-testid="button-increase-bet"><Plus size={15} /></button></div><div className="quick-row">{[10, 25, 50, 100].map((amount) => <button key={amount} className="quick-button" onClick={() => setBetAmount(amount)} data-testid={`button-quick-bet-${amount}`}>${amount}</button>)}</div></div>
                <div><div className="bet-label"><span>Round action</span><strong>{activeBet ? `${money(activeBet.amount)} in play` : 'No bet placed'}</strong></div><button className={`action-button ${phase === 'live' && activeBet && !activeBet.cashedOutAt ? 'cashout' : phase === 'countdown' && !activeBet ? 'place' : activeBet?.cashedOutAt ? 'cashed' : 'waiting'}`} disabled={phase === 'crashed' || Boolean(activeBet?.cashedOutAt) || (phase === 'live' && !activeBet)} onClick={phase === 'live' ? cashOut : placeBet} data-testid="button-round-action">{actionLabel}</button><div className="action-footnote" data-testid="text-action-footnote">{activeBet?.cashedOutAt ? `Payout ${money(activeBet.payout ?? 0)} added to wallet` : phase === 'live' && !activeBet ? 'You are watching this round' : phase === 'crashed' ? 'New betting window opening shortly' : 'Stake is deducted from demo wallet'}</div></div>
              </div>
            </section>
            <section className="glass-panel section-panel" data-testid="panel-recent-crashes"><div className="section-heading"><div><h2>Recent crashes</h2><p>Latest results from the live table</p></div><History className="section-icon" size={19} /></div><div className="history-strip" data-testid="list-recent-crashes">{history.map((item) => <div className={`history-pill ${multiplierTone(item.multiplier)}`} key={item.id + item.time} data-testid={`card-crash-${item.id.replace('#', '')}`}><b>{item.multiplier.toFixed(2)}x</b><small>{item.time}</small></div>)}</div></section>
          </div>

          <aside className="side-column">
            <section className="glass-panel side-panel" data-testid="panel-live-room"><div className="tab-row"><button className={`tab-button ${panel === 'players' ? 'active' : ''}`} onClick={() => setPanel('players')} data-testid="button-tab-players"><Users size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />Live room</button><button className={`tab-button ${panel === 'history' ? 'active' : ''}`} onClick={() => setPanel('history')} data-testid="button-tab-history"><History size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />Game history</button></div>{panel === 'players' ? <><div className="player-summary"><span><span className="player-count">{21 + round % 9} </span>players in this round</span><span>updated live</span></div><div className="player-list" data-testid="list-in-round-players">{sortedPlayers.map((player, index) => <div className={`player-row ${player.name === 'You' ? 'you-row' : ''}`} key={player.name} data-testid={`row-player-${index}`}><div className={`avatar ${player.color ?? ''}`}>{player.initials}</div><div><div className="player-name">{player.name} {player.name === 'You' && <span className="you-badge">you</span>}</div><div className="player-bet">{money(player.bet)} stake</div></div><div className={`player-payout ${player.payout ? 'win' : ''}`}>{player.payout ? `+${money(player.payout)}` : phase === 'live' ? 'in play' : '—'}</div></div>)}</div></> : <div className="history-table" data-testid="list-game-history"><div className="history-line"><span>Round</span><span>Crash</span><span>Result</span></div>{history.slice(0, 6).map((item) => <div className="history-line" key={item.id}><span>{item.id}</span><span className={item.multiplier < 2 ? 'history-value low' : 'history-value'}>{item.multiplier.toFixed(2)}x</span><span>{item.time}</span></div>)}</div>}</section>
            <section className="auto-card" data-testid="panel-auto-cashout"><div className="auto-top"><div className="auto-title"><TimerReset size={16} /> Auto cashout</div><button className={`switch ${autoCashout ? 'on' : ''}`} onClick={() => setAutoCashout((value) => !value)} aria-label="Toggle auto cashout" aria-pressed={autoCashout} data-testid="toggle-auto-cashout"><span /></button></div><div className="auto-detail"><span>Secure automatically at</span><input className="auto-input" type="number" min="1.01" step=".1" value={autoTarget} onChange={(event) => setAutoTarget(Math.max(1.01, Number(event.target.value)))} aria-label="Auto cashout multiplier" data-testid="input-auto-cashout" /></div></section>
            <section className="wallet-card" data-testid="panel-wallet-demo"><h3>Demo wallet</h3><p>This browser preview uses play money only. No deposits, withdrawals, or Telegram services are connected.</p><div className="wallet-actions"><button className="wallet-action" onClick={addFunds} data-testid="button-wallet-add"><ArrowDownToLine size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />Add $500</button><button className="wallet-action" onClick={resetWallet} data-testid="button-wallet-reset"><RefreshCw size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />Reset</button></div></section>
          </aside>
        </main>
        <div className="footer-note"><ShieldCheck size={15} /><span>Play for fun, not to chase losses. This is a demo environment. <button className="fairness-link" onClick={() => setFairnessOpen(true)} data-testid="button-responsible-play">Responsible play &amp; fairness</button></span></div>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation"><button className={mobilePanel === 'game' ? 'active' : ''} onClick={() => setMobilePanel('game')} data-testid="button-mobile-game"><Activity /><span>Play</span></button><button className={mobilePanel === 'history' ? 'active' : ''} onClick={() => { setMobilePanel('history'); setPanel('history'); }} data-testid="button-mobile-history"><History /><span>History</span></button><button className={mobilePanel === 'fairness' ? 'active' : ''} onClick={() => { setMobilePanel('fairness'); setFairnessOpen(true); }} data-testid="button-mobile-fairness"><ShieldCheck /><span>Fairness</span></button></nav>
      {fairnessOpen && <div className="modal-backdrop" role="presentation" onClick={() => setFairnessOpen(false)}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="fairness-title" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><div className="kicker">Know the table</div><h2 id="fairness-title">Fair play, plainly stated.</h2></div><button className="modal-close" onClick={() => setFairnessOpen(false)} aria-label="Close fairness dialog" data-testid="button-close-fairness"><X size={19} /></button></div><p>Every round is independently generated for this demo. The crash point is selected before the round begins and cannot be changed once the multiplier starts moving.</p><div className="fairness-grid"><div className="fairness-item"><LockKeyhole size={16} /><span><strong>Fixed before launch.</strong><br />The result is committed before bets are accepted.</span></div><div className="fairness-item"><BadgeCheck size={16} /><span><strong>Visible outcome.</strong><br />The exact crash multiplier stays in recent history.</span></div><div className="fairness-item"><CircleHelp size={16} /><span><strong>Demo only.</strong><br />No real-money play or payment connection exists in this preview.</span></div></div><button className="modal-done" onClick={() => setFairnessOpen(false)} data-testid="button-fairness-done">Back to the table</button></section></div>}
      {toast && <div className="toast-message" role="status" data-testid="status-toast">{toast}</div>}
    </div>
  );
}

export default Home;