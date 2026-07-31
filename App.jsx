import React, { useState, useEffect } from 'react';
import WebApp from '@twa-dev/sdk';

function App() {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Telegram Mini App ကို ရယူပြီး Full Screen လုပ်ခြင်း
    WebApp.ready();
    WebApp.expand();
  }, []);

  const handleTap = async () => {
    setLoading(true);

    // Haptic Feedback (ဖုန်း တုန်ခါမှု သက်ရောက်စေရန်)
    if (WebApp.HapticFeedback) {
      WebApp.HapticFeedback.impactOccurred('medium');
    }

    try {
      const response = await fetch('https://your-backend-domain.com/api/tap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          initData: WebApp.initData, // Telegram ၏ လုံခြုံရေး Data ကို ပို့ပေးခြင်း
          taps: 1 // တစ်ကြိမ်နှိပ်လျှင် ၁ အမှတ်
        })
      });

      const data = await response.json();
      if (data.success) {
        setBalance(data.balance);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Error tapping:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: 'center', padding: '50px', fontFamily: 'sans-serif' }}>
      <h1>⛏️ Coin Mining Bot</h1>
      <p style={{ fontSize: '18px' }}>
        Hello, <b>{WebApp.initDataUnsafe?.user?.first_name || 'User'}</b>
      </p>

      <div style={{ fontSize: '40px', fontWeight: 'bold', margin: '20px 0', color: '#f39c12' }}>
        🪙 {balance}
      </div>

      <button
        onClick={handleTap}
        disabled={loading}
        style={{
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          border: 'none',
          backgroundColor: '#3498db',
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 8px #2980b9',
          transition: 'transform 0.1s'
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.95)')}
        onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        TAP HERE!
      </button>
    </div>
  );
}

export default App;
        
