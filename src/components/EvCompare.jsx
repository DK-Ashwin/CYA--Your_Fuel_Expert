import React, { useState } from 'react';
import { Zap, Fuel, Navigation, TrendingUp } from 'lucide-react';

export default function EvCompare({ initialDistance = 100, initialMileage = 15, initialFuelPrice = 100 }) {
  const [distance, setDistance] = useState(String(initialDistance || 100));
  const [mileage, setMileage] = useState(String(initialMileage || 15));
  const [fuelPrice, setFuelPrice] = useState(String(initialFuelPrice || 100));
  const [evEfficiency, setEvEfficiency] = useState('7'); // km per kWh
  const [electricityRate, setElectricityRate] = useState('8'); // ₹ per kWh

  const parsedDist = Math.max(0, parseFloat(distance) || 0);
  const parsedMileage = Math.max(0, parseFloat(mileage) || 0);
  const parsedFuelPrice = Math.max(0, parseFloat(fuelPrice) || 0);
  const parsedEvEff = Math.max(0, parseFloat(evEfficiency) || 0);
  const parsedElecRate = Math.max(0, parseFloat(electricityRate) || 0);

  const fuelLiters = parsedMileage > 0 ? parsedDist / parsedMileage : 0;
  const fuelCost = fuelLiters * parsedFuelPrice;

  const evKwh = parsedEvEff > 0 ? parsedDist / parsedEvEff : 0;
  const evCost = evKwh * parsedElecRate;

  const savings = fuelCost - evCost;
  const savingsPercent = fuelCost > 0 ? (savings / fuelCost) * 100 : 0;

  return (
    <div style={{ width: '100%', maxWidth: '720px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="glass-card accent-cyan" style={{ animation: 'slideIn var(--transition-normal)' }}>
        <h2 className="card-title">
          <Zap size={20} />
          EV vs Fuel Compare
        </h2>

        <div className="ev-compare-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="ev-distance">Distance <span className="accent-text">(km)</span></label>
            <div className="input-container">
              <Navigation size={16} className="input-icon" />
              <input
                id="ev-distance"
                type="number"
                min="0"
                step="any"
                className="form-input"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="ev-mileage">Fuel Mileage <span className="accent-text">(km/l)</span></label>
            <div className="input-container">
              <TrendingUp size={16} className="input-icon" />
              <input
                id="ev-mileage"
                type="number"
                min="0.1"
                step="any"
                className="form-input"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="ev-fuel-price">Fuel Price <span className="accent-text">(₹/l)</span></label>
            <div className="input-container">
              <Fuel size={16} className="input-icon" />
              <input
                id="ev-fuel-price"
                type="number"
                min="0"
                step="any"
                className="form-input"
                value={fuelPrice}
                onChange={(e) => setFuelPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="ev-efficiency">EV Efficiency <span className="accent-text">(km/kWh)</span></label>
            <div className="input-container">
              <Zap size={16} className="input-icon" />
              <input
                id="ev-efficiency"
                type="number"
                min="0.1"
                step="any"
                className="form-input"
                value={evEfficiency}
                onChange={(e) => setEvEfficiency(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '1rem', marginBottom: 0 }}>
          <label className="form-label" htmlFor="ev-rate">Electricity Cost <span className="accent-text">(₹/kWh)</span></label>
          <div className="input-container">
            <span className="input-icon" style={{ fontSize: '0.95rem', fontWeight: 600, paddingLeft: '2px' }}>₹</span>
            <input
              id="ev-rate"
              type="number"
              min="0"
              step="any"
              className="form-input"
              value={electricityRate}
              onChange={(e) => setElectricityRate(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="glass-card accent-emerald" style={{ animation: 'fadeInDown var(--transition-normal)' }}>
        <div className="cost-breakdown" style={{ marginTop: 0 }}>
          <div className="cost-row">
            <span className="cost-label">Fuel Trip Cost ({fuelLiters.toFixed(2)} L)</span>
            <span className="cost-value">₹{fuelCost.toFixed(2)}</span>
          </div>
          <div className="cost-row">
            <span className="cost-label">EV Charging Cost ({evKwh.toFixed(2)} kWh)</span>
            <span className="cost-value accent">₹{evCost.toFixed(2)}</span>
          </div>
          <div className="cost-row">
            <span className="cost-label" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              {savings >= 0 ? 'Estimated EV Savings' : 'Extra Cost vs Fuel'}
            </span>
            <span
              className="cost-value grand-total"
              style={{ color: savings >= 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}
            >
              {savings >= 0 ? '₹' : '-₹'}
              {Math.abs(savings).toFixed(2)}
            </span>
          </div>
          {fuelCost > 0 && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
              {savings >= 0
                ? `${savingsPercent.toFixed(0)}% cheaper with an EV on this trip`
                : `${Math.abs(savingsPercent).toFixed(0)}% more expensive than fuel at these rates`}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
