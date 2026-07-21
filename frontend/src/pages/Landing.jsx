import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, User, Activity } from 'lucide-react';

const Landing = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--background-base)', padding: '2rem' }}>
      <div className="glass-panel animate-fade-in" style={{ padding: '4rem', textAlign: 'center', maxWidth: '900px', width: '100%' }}>
        <div className="flex items-center justify-center gap-3 mb-6">
          <Activity color="var(--primary-color)" size={48} />
          <h1 className="brand-font" style={{ fontSize: '3.5rem', margin: 0 }}>FinLend<span className="text-gradient">Pro</span></h1>
        </div>
        <p className="muted" style={{ fontSize: '1.25rem', marginBottom: '4rem', maxWidth: '600px', margin: '0 auto 4rem auto' }}>
          The complete lending platform. Select your portal to access your personalized dashboard.
        </p>
        
        <div className="grid grid-cols-2 gap-8">
          <Link to="/admin" className="glass-panel portal-card" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', transition: 'all var(--transition-normal)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <ShieldCheck size={40} />
            </div>
            <h2 className="brand-font" style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Admin Portal</h2>
            <p className="muted">Manage loans, borrowers, monitor payments, and system settings.</p>
          </Link>

          <Link to="/borrower" className="glass-panel portal-card" style={{ padding: '3rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', transition: 'all var(--transition-normal)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <User size={40} />
            </div>
            <h2 className="brand-font" style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Borrower Portal</h2>
            <p className="muted">View your active loans, track daily interest, and make payments.</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;
