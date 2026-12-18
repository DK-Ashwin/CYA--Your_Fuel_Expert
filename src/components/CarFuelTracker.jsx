import React, { useState } from 'react';
import { Car, Gauge, TrendingUp, Fuel } from 'lucide-react';

export default function CarFuelTracker() {
  const [odometer, setOdometer] = useState('');
  const [avgMileage, setAvgMileage] = useState('');
  const [fuelPrice, setFuelPrice] = useState('');

  const parsedOdometer = Math.max(0, parseFloat(odometer) || 0);
  const parsedMileage = Math.max(0, parseFloat(avgMileage) || 0);
  const parsedFuelPrice = Math.max(0, parseFloat(fuelPrice) || 0);

  const hasValidInputs = parsedOdometer > 0 && parsedMileage > 0 && parsedFuelPrice > 0;
  const totalLiters = parsedMileage > 0 ? parsedOdometer / parsedMileage : 0;
  const totalSpent = totalLiters * parsedFuelPrice;

  return (
    <div style={{ width: '100%', maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="glass-card accent-cyan" style={{ animation: 'slideIn var(--transition-normal)' }}>
        <h2 className="card-title">
          <Car size={20} />
          Check How Much Money Spend
        </h2>

        <div className="form-group">
          <label className="form-label" htmlFor="car-odometer">
            Odometer Reading <span className="accent-text">(km)</span>
          </label>
          <div className="input-container">
            <Gauge size={16} className="input-icon" />
            <input
              id="car-odometer"
              type="number"
              min="0"
              step="any"
              className="form-input"
              placeholder="e.g. 25000"
              value={odometer}
              onChange={(e) => setOdometer(e.target.value)}
            />
          </div>
        </div>

        <div className="ev-compare-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="car-avg-mileage">
              Average Mileage <span className="accent-text">(km/l)</span>
            </label>
            <div className="input-container">
              <TrendingUp size={16} className="input-icon" />
              <input
                id="car-avg-mileage"
                type="number"
                min="0.1"
                step="any"
                className="form-input"
                placeholder="e.g. 15"
                value={avgMileage}
                onChange={(e) => setAvgMileage(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="car-fuel-price">
              Fuel Price <span className="accent-text">(₹/liter)</span>
            </label>
            <div className="input-container">
              <Fuel size={16} className="input-icon" />
              <input
                id="car-fuel-price"
                type="number"
                min="0"
                step="any"
                className="form-input"
                placeholder="e.g. 100"
                value={fuelPrice}
                onChange={(e) => setFuelPrice(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card accent-emerald" style={{ animation: 'fadeInDown var(--transition-normal)' }}>
        <div className="cost-breakdown" style={{ marginTop: 0 }}>
          <div className="cost-row">
            <span className="cost-label">Estimated Fuel Used</span>
            <span className="cost-value">{totalLiters.toFixed(2)} liters</span>
          </div>

          <div className="cost-row">
            <span className="cost-label" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Total Fuel Spent
            </span>
            <span className="cost-value grand-total">
              ₹{totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            {hasValidInputs
              ? `${parsedOdometer} ÷ ${parsedMileage} × ₹${parsedFuelPrice} = ₹${totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : 'Formula: (Odometer Reading ÷ Average Mileage) × Fuel Price'}
          </div>
        </div>
      </section>
    </div>
  );
}
