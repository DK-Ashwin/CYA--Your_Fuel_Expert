import React from 'react';
import { Fuel, Navigation, TrendingUp, Wallet } from 'lucide-react';
import HistoryLog from './HistoryLog';

export default function FuelSpentSummary({ history, onReload, onDelete, onClearAll, onUpdatePaymentStatus }) {
  const totalSpent = history.reduce((sum, item) => sum + (parseFloat(item.totalCost) || 0), 0);
  const totalDistance = history.reduce((sum, item) => sum + (parseFloat(item.distance) || 0), 0);
  const totalLiters = history.reduce((sum, item) => {
    const dist = parseFloat(item.distance) || 0;
    const mil = parseFloat(item.mileage) || 0;
    return sum + (mil > 0 ? dist / mil : 0);
  }, 0);
  const avgTripCost = history.length > 0 ? totalSpent / history.length : 0;

  return (
    <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="glass-card accent-cyan" style={{ animation: 'fadeInDown var(--transition-normal)' }}>
        <h2 className="card-title">
          <Fuel size={20} />
          Total Fuel Spent
        </h2>

        <div className="spent-stats-grid">
          <div className="spent-stat-card highlight">
            <span className="spent-stat-label">
              <Wallet size={14} /> Cumulative Cost
            </span>
            <span className="spent-stat-value accent">₹{totalSpent.toFixed(2)}</span>
          </div>

          <div className="spent-stat-card">
            <span className="spent-stat-label">
              <Fuel size={14} /> Fuel Consumed
            </span>
            <span className="spent-stat-value">{totalLiters.toFixed(2)} L</span>
          </div>

          <div className="spent-stat-card">
            <span className="spent-stat-label">
              <Navigation size={14} /> Total Distance
            </span>
            <span className="spent-stat-value">{totalDistance.toFixed(1)} km</span>
          </div>

          <div className="spent-stat-card">
            <span className="spent-stat-label">
              <TrendingUp size={14} /> Avg. Per Trip
            </span>
            <span className="spent-stat-value">₹{avgTripCost.toFixed(2)}</span>
          </div>
        </div>
      </section>

      <HistoryLog
        history={history}
        onReload={onReload}
        onDelete={onDelete}
        onClearAll={onClearAll}
        onUpdatePaymentStatus={onUpdatePaymentStatus}
      />
    </div>
  );
}
