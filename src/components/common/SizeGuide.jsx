import { useState } from 'react';

const SIZE_DATA = {
  men: [
    { size: 'S',   chest: '91-96',  waist: '76-81',  hip: '91-96',  length: '68-70' },
    { size: 'M',   chest: '97-102', waist: '82-87',  hip: '97-102', length: '70-72' },
    { size: 'L',   chest: '103-108',waist: '88-93',  hip: '103-108',length: '72-74' },
    { size: 'XL',  chest: '109-114',waist: '94-99',  hip: '109-114',length: '74-76' },
    { size: 'XXL', chest: '115-120',waist: '100-106',hip: '115-120',length: '76-78' },
  ],
  women: [
    { size: 'S',   chest: '81-86',  waist: '61-66',  hip: '86-91',  length: '60-62' },
    { size: 'M',   chest: '87-92',  waist: '67-72',  hip: '92-97',  length: '62-64' },
    { size: 'L',   chest: '93-98',  waist: '73-78',  hip: '98-103', length: '64-66' },
    { size: 'XL',  chest: '99-104', waist: '79-84',  hip: '104-109',length: '66-68' },
    { size: 'XXL', chest: '105-110',waist: '85-91',  hip: '110-116',length: '68-70' },
  ]
};

export default function SizeGuide({ show, onClose }) {
  const [tab, setTab] = useState('men');

  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{zIndex: 2100}}>
      <div className="modal-content animate-fadeUp" onClick={e => e.stopPropagation()} style={{maxWidth: '600px'}}>
        <div className="modal-header">
          <span className="modal-title">📏 Size Guide</span>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {/* Tabs */}
          <div className="d-flex gap-2 mb-4">
            {['men', 'women'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{
                  flex: 1, padding: '10px', borderRadius: '10px', border: 'none',
                  background: tab === t ? 'linear-gradient(135deg, var(--gold-dark), var(--gold))' : 'var(--surface-2)',
                  color: tab === t ? '#080808' : 'var(--silver-mid)',
                  fontWeight: 600, fontSize: '.8rem', letterSpacing: '1.5px', textTransform: 'uppercase',
                  cursor: 'pointer', transition: 'all 0.2s'
                }}>{t === 'men' ? "Men's" : "Women's"}</button>
            ))}
          </div>

          <p style={{color: 'var(--silver-dark)', fontSize: '.8rem', marginBottom: '16px'}}>
            All measurements are in centimeters (cm). For the best fit, measure yourself and compare with the chart below.
          </p>

          {/* Size Table */}
          <div style={{overflowX: 'auto'}}>
            <table className="data-table" style={{width: '100%'}}>
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chest</th>
                  <th>Waist</th>
                  <th>Hip</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_DATA[tab].map(row => (
                  <tr key={row.size}>
                    <td><strong style={{color: 'var(--gold)'}}>{row.size}</strong></td>
                    <td>{row.chest}</td>
                    <td>{row.waist}</td>
                    <td>{row.hip}</td>
                    <td>{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tips */}
          <div style={{marginTop: '20px', padding: '16px', background: 'var(--surface-2)', borderRadius: '12px', border: '1px solid var(--border)'}}>
            <h5 style={{color: 'var(--gold)', fontSize: '.8rem', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '8px'}}>
              How to Measure
            </h5>
            <ul style={{color: 'var(--silver-mid)', fontSize: '.82rem', lineHeight: '1.8', paddingLeft: '16px', listStyle: 'disc'}}>
              <li><strong>Chest:</strong> Measure around the fullest part of your chest, keeping the tape level.</li>
              <li><strong>Waist:</strong> Measure around your natural waistline.</li>
              <li><strong>Hip:</strong> Measure around the fullest part of your hips.</li>
              <li><strong>Length:</strong> Measure from the base of the neck to the hem.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
