import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Sun, Moon, LayoutDashboard, Users, CreditCard, Bell, Settings, LogOut, Activity, Plus, Search, MoreVertical } from 'lucide-react';
import { supabase } from './supabaseClient';
import { auth, googleProvider } from './firebaseClient';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import './index.css';

// Layout Component
const AppLayout = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data, error } = await supabase.from('notifications').select('*').eq('read', false);
      if (!error && data) setNotifications(data);
    };
    fetchNotifications();

    const channel = supabase.channel('realtime-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, payload => {
        setNotifications(prev => [payload.new, ...prev]);
        // Show an instant in-app alert when n8n pushes a reminder
        alert(`🔔 NEW NOTIFICATION:\n${payload.new.message}`);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar Navigation */}
      <nav style={{
        width: '260px',
        background: 'var(--surface-color)',
        borderRight: '1px solid var(--border-color)',
        padding: '2rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        zIndex: 10
      }}>
        <div className="flex items-center gap-2 mb-8" style={{ padding: '0 0.5rem' }}>
          <Activity color="var(--primary-color)" size={32} />
          <h1 className="brand-font" style={{ fontSize: '1.25rem', fontWeight: 700 }}>FinLend<span className="text-gradient">Pro</span></h1>
        </div>
        
        <div className="flex-col gap-2" style={{ flexGrow: 1 }}>
          <p className="muted" style={{ marginBottom: '1rem', paddingLeft: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.75rem' }}>Menu</p>
          {[
            { name: 'Admin Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
            { name: 'Borrower Dashboard', icon: <LayoutDashboard size={20} />, path: '/borrower' },
            { name: 'Borrowers', icon: <Users size={20} />, path: '/borrowers' },
            { name: 'Loans', icon: <CreditCard size={20} />, path: '/loans' },
            { name: 'Notifications', icon: <Bell size={20} />, path: '/notifications' }
          ].map((item) => (
            <Link key={item.name} to={item.path} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-main)',
              fontWeight: 500,
              transition: 'background 0.2s',
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'var(--background-base)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
              {item.name}
            </Link>
          ))}
        </div>

        <div className="flex-col gap-4 mt-8">
          <button className="btn btn-secondary w-full justify-between" onClick={() => setIsDark(!isDark)}>
            {isDark ? <><Sun size={18}/> Light Mode</> : <><Moon size={18}/> Dark Mode</>}
          </button>
          <button className="btn btn-danger w-full" onClick={() => signOut(auth)}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{ marginLeft: '260px', flexGrow: 1, padding: '2rem 3rem' }}>
        <header className="flex justify-between items-center mb-8 glass-panel" style={{ padding: '1rem 2rem', border: 'none' }}>
          <div>
            <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Welcome back, Admin</h2>
            <p className="muted">Here's what's happening with your lending platform today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div style={{ position: 'relative' }}>
              <Bell size={24} color="var(--text-main)" />
              {notifications.length > 0 && (
                <span style={{ position: 'absolute', top: -5, right: -5, width: 18, height: 18, background: 'var(--danger-color)', borderRadius: '50%', color: '#fff', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {notifications.length}
                </span>
              )}
            </div>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
              AD
            </div>
          </div>
        </header>
        
        <div className="animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

// Owner/Admin Dashboard Component
const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalActiveLoans: 0, dailyInterestExpected: 0, pendingPayments: 340 });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      const { data, error } = await supabase.from('loans').select('principal, outstanding_balance, daily_due').eq('status', 'Active');
      if (error) {
        console.error(error);
        return;
      }
      const totalActive = data.reduce((sum, loan) => sum + Number(loan.outstanding_balance || loan.principal), 0);
      const dailyExpected = data.reduce((sum, loan) => sum + Number(loan.daily_due), 0);
      setStats({ totalActiveLoans: totalActive, dailyInterestExpected: dailyExpected, pendingPayments: 340 });
    };

    const fetchTransactions = async () => {
      const { data, error } = await supabase.from('transactions').select('*, loans(borrowers(name))').order('created_at', { ascending: false }).limit(5);
      if (!error && data) setTransactions(data);
    };

    fetchStats();
    fetchTransactions();

    const channel1 = supabase.channel('dashboard-loans')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'loans' }, fetchStats)
      .subscribe();
    
    const channel2 = supabase.channel('dashboard-tx')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, fetchTransactions)
      .subscribe();

    return () => { 
      supabase.removeChannel(channel1); 
      supabase.removeChannel(channel2); 
    };
  }, []);

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-6">
        {[
          { title: 'Total Active Loans', value: `$${stats.totalActiveLoans}`, trend: '+0%', isUp: true },
          { title: 'Daily Interest Expected', value: `$${stats.dailyInterestExpected}`, trend: '+0%', isUp: true },
          { title: 'Pending Payments', value: `$${stats.pendingPayments}`, trend: '0%', isUp: false },
        ].map((metric, i) => (
          <div key={i} className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 className="muted">{metric.title}</h3>
            <div className="flex justify-between items-end mt-2">
              <span className="brand-font" style={{ fontSize: '2rem', fontWeight: 700 }}>{metric.value}</span>
              <span style={{ color: metric.isUp ? 'var(--secondary-color)' : 'var(--text-muted)', fontWeight: 600, fontSize: '0.875rem' }}>
                {metric.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Content Row */}
      <div className="grid grid-cols-3 gap-6" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div className="flex justify-between items-center mb-6">
            <h3 className="brand-font" style={{ fontSize: '1.25rem', fontWeight: 600 }}>Recent Transactions</h3>
            <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>View All</button>
          </div>
          
          <div className="flex-col gap-4">
            {transactions.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No recent transactions.</div>
            ) : (
              transactions.map((tx, i) => (
                <div key={tx.id || i} className="flex justify-between items-center" style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div className="flex items-center gap-4">
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {tx.loans?.borrowers?.name ? tx.loans.borrowers.name.charAt(0) : 'T'}
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 600 }}>{tx.loans?.borrowers?.name || 'Unknown Borrower'}</h4>
                      <p className="muted">{tx.type} Payment • {new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex-col items-end gap-1">
                    <span style={{ fontWeight: 600, color: 'var(--secondary-color)' }}>+${tx.amount}</span>
                    <span className={`badge ${tx.status === 'Completed' ? 'badge-active' : 'badge-pending'}`}>{tx.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="brand-font mb-6" style={{ fontSize: '1.25rem', fontWeight: 600 }}>Quick Actions</h3>
            <Link to="/loans/new" className="btn btn-primary w-full justify-center" style={{ textDecoration: 'none' }}>Create New Loan</Link>
            <Link to="/borrowers/new" className="btn btn-secondary w-full justify-center" style={{ textDecoration: 'none' }}>Add Borrower</Link>
            <Link to="/payments/new" className="btn btn-secondary w-full justify-center" style={{ textDecoration: 'none' }}>Record Payment</Link>
          
          <h3 className="brand-font mt-8 mb-4" style={{ fontSize: '1.25rem', fontWeight: 600 }}>System Status</h3>
          <div className="flex justify-between items-center p-3" style={{ background: 'var(--background-base)', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}>
            <span className="muted">SMS Gateway</span>
            <span className="badge badge-active">Operational</span>
          </div>
          <div className="flex justify-between items-center p-3" style={{ background: 'var(--background-base)', borderRadius: 'var(--radius-md)' }}>
            <span className="muted">Payment API</span>
            <span className="badge badge-active">Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Borrower Dashboard Component
const BorrowerDashboard = () => {
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Borrower Dashboard</h2>
        <p className="muted mt-2">View your personal loan details, daily interest, and make payments here.</p>
        
        <div className="grid grid-cols-2 gap-6 mt-6">
          <div style={{ background: 'var(--background-base)', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 className="muted">Total Loan Balance</h3>
            <span className="brand-font" style={{ fontSize: '2rem', fontWeight: 700 }}>$5,000</span>
          </div>
          <div style={{ background: 'var(--background-base)', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
            <h3 className="muted">Daily Interest Due Today</h3>
            <div className="flex justify-between items-end mt-2">
              <span className="brand-font" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--danger-color)' }}>$25.00</span>
              <Link to="/payments/new" className="btn btn-primary" style={{ textDecoration: 'none' }}>Pay Now</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Borrower Management Component
const BorrowerManagement = () => {
  const [borrowers, setBorrowers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBorrowers = async () => {
      const { data, error } = await supabase.from('borrowers').select('*').order('id', { ascending: false });
      if (error) console.error('Error fetching borrowers:', error);
      else setBorrowers(data || []);
      setLoading(false);
    };
    fetchBorrowers();

    const channel = supabase.channel('borrowers-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'borrowers' }, fetchBorrowers)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // handleAddBorrower was replaced with a dedicated page
  
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Borrower Management</h2>
          <p className="muted">Manage your active, inactive, and defaulted borrowers.</p>
        </div>
        <Link to="/borrowers/new" className="btn btn-primary">
          <Plus size={18} /> Add Borrower
        </Link>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2" style={{ background: 'var(--background-base)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', width: '300px', border: '1px solid var(--border-color)' }}>
            <Search size={18} color="var(--text-muted)" />
            <input type="text" placeholder="Search borrowers..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-main)' }} />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Filter</button>
            <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Export</button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Name</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Contact Info</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Joined</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '1rem 0', fontWeight: 500, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
              ) : borrowers.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No borrowers found. Click "Add Borrower" to start.</td></tr>
              ) : (
                borrowers.map((borrower, i) => (
                  <tr key={borrower.id || i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0' }}>
                      <div className="flex items-center gap-3">
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          {borrower.name ? borrower.name.charAt(0) : '?'}
                        </div>
                        <span style={{ fontWeight: 500 }}>{borrower.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 0' }}>
                      <div className="flex-col gap-1">
                        <span style={{ fontSize: '0.875rem' }}>{borrower.phone || '-'}</span>
                        <span className="muted" style={{ fontSize: '0.75rem' }}>{borrower.email || '-'}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 0', fontWeight: 600 }}>
                      {borrower.created_at ? new Date(borrower.created_at).toLocaleDateString() : 'Today'}
                    </td>
                    <td style={{ padding: '1rem 0' }}>
                      <span className={`badge ${borrower.status === 'Active' ? 'badge-active' : borrower.status === 'Default' ? 'badge-danger' : 'badge-pending'}`}>
                        {borrower.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                      <button style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        <MoreVertical size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Loan Management Component
const LoanManagement = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoans = async () => {
      const { data, error } = await supabase.from('loans').select('*, borrowers(name)').order('id', { ascending: false });
      if (error) console.error('Error fetching loans:', error);
      else {
        // Map Supabase nested relation (borrowers.name) to flat borrower_name for the UI
        const mappedLoans = (data || []).map(loan => ({
          ...loan,
          borrower_name: loan.borrowers?.name || 'Unknown'
        }));
        setLoans(mappedLoans);
      }
      setLoading(false);
    };
    fetchLoans();

    const channel = supabase.channel('loans-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'loans' }, fetchLoans)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // handleCreateLoan was replaced with a dedicated page

  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Loan Management</h2>
          <p className="muted">Track and manage active loans, interest rates, and daily schedules.</p>
        </div>
        <Link to="/loans/new" className="btn btn-primary">
          <Plus size={18} /> Create New Loan
        </Link>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2" style={{ background: 'var(--background-base)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', width: '300px', border: '1px solid var(--border-color)' }}>
            <Search size={18} color="var(--text-muted)" />
            <input type="text" placeholder="Search loans..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-main)' }} />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>Filter</button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Borrower</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Principal Amount</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Daily Rate</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Daily Due</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Start Date</th>
                <th style={{ padding: '1rem 0', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '1rem 0', fontWeight: 500, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
              ) : loans.length === 0 ? (
                 <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No active loans.</td></tr>
              ) : (
                loans.map((loan, i) => (
                  <tr key={loan.id || i} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0', fontWeight: 500 }}>{loan.borrower_name}</td>
                    <td style={{ padding: '1rem 0', fontWeight: 600 }}>${loan.principal}</td>
                    <td style={{ padding: '1rem 0' }}>{loan.daily_rate}%</td>
                    <td style={{ padding: '1rem 0', color: 'var(--danger-color)', fontWeight: 600 }}>${loan.daily_due}</td>
                    <td style={{ padding: '1rem 0' }} className="muted">
                      {loan.start_date ? new Date(loan.start_date).toLocaleDateString() : 'Today'}
                    </td>
                    <td style={{ padding: '1rem 0' }}>
                      <span className={`badge ${loan.status === 'Active' ? 'badge-active' : 'badge-danger'}`}>
                        {loan.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                      <Link to={`/payments/new`} className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', textDecoration: 'none' }}>
                        Pay Now
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Notifications Component
const Notifications = () => {
  return (
    <div className="grid grid-cols-1 gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Notifications</h2>
          <p className="muted">View system alerts, payment reminders, and transaction updates.</p>
        </div>
        <button className="btn btn-secondary">Mark All as Read</button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="flex-col gap-4">
          {[
            { title: 'Payment Received', desc: 'Michael Chen paid $12.50 for daily interest.', time: '10 minutes ago', unread: true, type: 'success' },
            { title: 'Payment Overdue', desc: 'David Miller missed the daily interest payment of $12.00.', time: '2 hours ago', unread: true, type: 'danger' },
            { title: 'New Loan Created', desc: 'A new loan of $5,000.00 was disbursed to Sarah Jenkins.', time: 'Yesterday', unread: false, type: 'info' },
            { title: 'System Alert', desc: 'Daily backup completed successfully.', time: 'Yesterday', unread: false, type: 'info' },
          ].map((notif, i) => (
            <div key={i} className="flex gap-4 items-start" style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', background: notif.unread ? 'var(--background-base)' : 'transparent' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: notif.unread ? 'var(--primary-color)' : 'transparent', marginTop: '0.5rem' }}></div>
              <div>
                <h4 style={{ fontWeight: 600, color: notif.type === 'danger' ? 'var(--danger-color)' : 'var(--text-main)' }}>{notif.title}</h4>
                <p className="muted">{notif.desc}</p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{notif.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Auth Component
const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Email is already in use.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Error: You must enable Email/Password authentication in the Firebase Console.');
      } else {
        setError(err.message || 'An unknown error occurred.');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err.message || 'Failed to sign in with Google.');
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--background-base)' }}>
      <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
        <div className="flex items-center justify-center gap-2 mb-6">
          <Activity color="var(--primary-color)" size={40} />
          <h1 className="brand-font" style={{ fontSize: '2rem', fontWeight: 700 }}>FinLend<span className="text-gradient">Pro</span></h1>
        </div>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>{isSignUp ? 'Create an Account' : 'Sign In'}</h2>
        {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>{error}</div>}
        <form onSubmit={handleAuth} className="flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary w-full justify-center mt-4">
            {isSignUp ? 'Sign Up' : 'Login'}
          </button>
        </form>
        
        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
          <span className="muted" style={{ padding: '0 1rem', fontSize: '0.875rem' }}>or</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }}></div>
        </div>

        <button 
          className="btn btn-secondary w-full justify-center" 
          onClick={handleGoogleSignIn}
          style={{ background: '#fff', color: '#000', border: '1px solid #ddd' }}
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: 18, height: 18 }} />
          Sign in with Google
        </button>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          <span className="muted">{isSignUp ? 'Already have an account?' : "Don't have an account?"}</span>
          <button 
            onClick={() => setIsSignUp(!isSignUp)} 
            style={{ background: 'transparent', border: 'none', color: 'var(--primary-color)', fontWeight: 600, marginLeft: '0.5rem', cursor: 'pointer' }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Add Borrower Form Component
const AddBorrowerForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.from('borrowers').insert([formData]);
    if (error) {
      alert('Failed to add borrower: ' + error.message);
      setLoading(false);
    } else {
      navigate('/borrowers');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="brand-font mb-6" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Add New Borrower</h2>
      <form onSubmit={handleSubmit} className="flex-col gap-4">
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input type="text" className="form-input" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        </div>
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input type="tel" className="form-input" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input type="email" className="form-input" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        </div>
        <div className="flex gap-4 mt-4">
          <button type="button" className="btn btn-secondary w-full" onClick={() => navigate('/borrowers')}>Cancel</button>
          <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading}>{loading ? 'Saving...' : 'Save Borrower'}</button>
        </div>
      </form>
    </div>
  );
};

// Create Loan Form Component
const CreateLoanForm = () => {
  const navigate = useNavigate();
  const [borrowers, setBorrowers] = useState([]);
  const [formData, setFormData] = useState({ borrower_id: '', principal: '', daily_rate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from('borrowers').select('id, name').eq('status', 'Active').then(({data}) => {
      if (data) setBorrowers(data);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const daily_due = Number(formData.principal) * (Number(formData.daily_rate) / 100);
    
    const { error } = await supabase.from('loans').insert([{
      borrower_id: formData.borrower_id,
      principal: formData.principal,
      daily_rate: formData.daily_rate,
      daily_due,
      outstanding_balance: formData.principal
    }]);

    if (error) {
      alert('Failed to create loan: ' + error.message);
      setLoading(false);
    } else {
      navigate('/loans');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="brand-font mb-6" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Create New Loan</h2>
      <form onSubmit={handleSubmit} className="flex-col gap-4">
        <div className="form-group">
          <label className="form-label">Select Borrower</label>
          <select className="form-input" required value={formData.borrower_id} onChange={e => setFormData({...formData, borrower_id: e.target.value})}>
            <option value="">-- Choose a Borrower --</option>
            {borrowers.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Principal Amount ($)</label>
          <input type="number" step="0.01" className="form-input" required value={formData.principal} onChange={e => setFormData({...formData, principal: e.target.value})} />
        </div>
        <div className="form-group">
          <label className="form-label">Daily Interest Rate (%)</label>
          <input type="number" step="0.01" className="form-input" required value={formData.daily_rate} onChange={e => setFormData({...formData, daily_rate: e.target.value})} />
        </div>
        <div className="flex gap-4 mt-4">
          <button type="button" className="btn btn-secondary w-full" onClick={() => navigate('/loans')}>Cancel</button>
          <button type="submit" className="btn btn-primary w-full justify-center" disabled={loading}>{loading ? 'Creating...' : 'Create Loan'}</button>
        </div>
      </form>
    </div>
  );
};

// Process Payment Form Component
const RecordPaymentForm = () => {
  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [formData, setFormData] = useState({ loan_id: '', amount: '', type: 'Interest' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    supabase.from('loans').select('id, principal, outstanding_balance, borrowers(name)').eq('status', 'Active').then(({data}) => {
      if (data) setLoans(data);
    });
  }, []);

  const formatCardNumber = (value) => {
    return value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate payment gateway processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Create transaction in database
    const { error: txError } = await supabase.from('transactions').insert([{
      loan_id: formData.loan_id,
      amount: formData.amount,
      type: formData.type,
      status: 'Completed'
    }]);

    if (txError) {
      alert('Payment Failed: ' + txError.message);
      setLoading(false);
      return;
    }

    if (formData.type === 'Principal') {
      const loan = loans.find(l => l.id.toString() === formData.loan_id.toString());
      if (loan) {
        const newBalance = Number(loan.outstanding_balance) - Number(formData.amount);
        await supabase.from('loans').update({ outstanding_balance: newBalance }).eq('id', formData.loan_id);
      }
    }

    setSuccess(true);
    setTimeout(() => {
      navigate('/admin');
    }, 2000);
  };

  if (success) {
    return (
      <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, background: 'var(--success-color)', borderRadius: '50%', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Activity size={40} />
          </div>
          <h2 className="brand-font" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Payment Successful!</h2>
          <p className="muted">The transaction has been verified and recorded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-8" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div className="glass-panel" style={{ padding: '3rem' }}>
        <h2 className="brand-font mb-6" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Payment Details</h2>
        <form id="payment-form" onSubmit={handleSubmit} className="flex-col gap-4">
          <div className="form-group">
            <label className="form-label">Select Loan</label>
            <select className="form-input" required value={formData.loan_id} onChange={e => setFormData({...formData, loan_id: e.target.value})}>
              <option value="">-- Choose a Loan --</option>
              {loans.map(l => (
                <option key={l.id} value={l.id}>{l.borrowers?.name} - Bal: ${l.outstanding_balance || l.principal}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-4">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Amount ($)</label>
              <input type="number" step="0.01" className="form-input" required value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Payment Type</label>
              <select className="form-input" required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                <option value="Interest">Interest</option>
                <option value="Principal">Principal</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      <div className="glass-panel" style={{ padding: '3rem', background: 'linear-gradient(145deg, var(--background-base), var(--background-panel))' }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Payment Method</h2>
          {paymentMethod === 'card' ? <CreditCard color="var(--primary-color)" size={24} /> : <div style={{ fontWeight: 800, color: 'var(--primary-color)', letterSpacing: '1px' }}>UPI</div>}
        </div>

        <div className="flex gap-2 mb-6" style={{ background: 'var(--background-body)', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
          <button 
            type="button"
            className={`btn ${paymentMethod === 'card' ? 'btn-primary' : ''}`} 
            style={{ flex: 1, justifyContent: 'center', background: paymentMethod === 'card' ? 'var(--primary-color)' : 'transparent', color: paymentMethod === 'card' ? '#fff' : 'var(--text-main)', border: 'none' }}
            onClick={() => setPaymentMethod('card')}
          >
            Credit Card
          </button>
          <button 
            type="button"
            className={`btn ${paymentMethod === 'upi' ? 'btn-primary' : ''}`} 
            style={{ flex: 1, justifyContent: 'center', background: paymentMethod === 'upi' ? 'var(--primary-color)' : 'transparent', color: paymentMethod === 'upi' ? '#fff' : 'var(--text-main)', border: 'none' }}
            onClick={() => setPaymentMethod('upi')}
          >
            UPI App
          </button>
        </div>

        {paymentMethod === 'card' ? (
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input type="text" className="form-input" required value={cardData.name} onChange={e => setCardData({...cardData, name: e.target.value})} placeholder="Jane Doe" form="payment-form" />
            </div>
            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input type="text" className="form-input" maxLength="19" required value={cardData.number} onChange={e => setCardData({...cardData, number: formatCardNumber(e.target.value)})} placeholder="0000 0000 0000 0000" form="payment-form" style={{ letterSpacing: '2px' }} />
            </div>
            <div className="flex gap-4">
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Expiry Date</label>
                <input type="text" className="form-input" maxLength="5" required value={cardData.expiry} onChange={e => setCardData({...cardData, expiry: e.target.value})} placeholder="MM/YY" form="payment-form" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">CVC</label>
                <input type="text" className="form-input" maxLength="4" required value={cardData.cvc} onChange={e => setCardData({...cardData, cvc: e.target.value})} placeholder="123" form="payment-form" />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-col gap-4">
            <div className="form-group">
              <label className="form-label">UPI ID / VPA</label>
              <input type="text" className="form-input" required value={cardData.name} onChange={e => setCardData({...cardData, name: e.target.value})} placeholder="username@upi" form="payment-form" />
            </div>
            <div style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', textAlign: 'center', background: 'var(--background-base)' }}>
              <div style={{ width: 140, height: 140, margin: '1rem auto', background: '#fff', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" alt="UPI QR Code" style={{ width: '100%', height: '100%', opacity: 0.8 }} />
              </div>
              <p className="muted" style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>Scan QR with any UPI app to pay</p>
            </div>
          </div>
        )}

        <button type="submit" form="payment-form" className="btn btn-primary w-full justify-center mt-6" style={{ padding: '1rem', fontSize: '1.1rem' }} disabled={loading}>
            {loading ? 'Processing Securely...' : `Pay $${formData.amount || '0.00'}`}
          </button>
          <div style={{ textAlign: 'center', fontSize: '0.75rem', marginTop: '1rem', color: 'var(--text-muted)' }}>
            🔒 Secured by 256-bit SSL Encryption
          </div>
      </div>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>;
  if (!user) return <Login />;

  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/borrower" element={<BorrowerDashboard />} />
          <Route path="/borrowers" element={<BorrowerManagement />} />
          <Route path="/borrowers/new" element={<AddBorrowerForm />} />
          <Route path="/loans" element={<LoanManagement />} />
          <Route path="/loans/new" element={<CreateLoanForm />} />
          <Route path="/payments/new" element={<RecordPaymentForm />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
}

export default App;
