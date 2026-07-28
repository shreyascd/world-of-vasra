import React from 'react';
import useRecentStore from '../../store/useRecentStore';
import ProductCard from '../common/ProductCard';

export default function RecentlyViewed({ currentProductId }) {
  const { recentItems } = useRecentStore();
  
  // Filter out the currently viewed product to avoid showing it in its own "Recent" list
  const displayItems = currentProductId 
    ? recentItems.filter(item => item.id !== currentProductId)
    : recentItems;

  if (!displayItems || displayItems.length === 0) return null;

  return (
    <div style={{marginTop: '60px', padding: '40px 0', borderTop: '1px solid var(--border)'}}>
      <div className="container">
        <h2 style={{
          fontFamily: "'Cormorant Garamond', serif", 
          fontSize: '2rem', 
          color: 'var(--silver)', 
          marginBottom: '30px',
          fontWeight: 300,
          letterSpacing: '0.05em'
        }}>
          Recently Viewed
        </h2>
        
        {/* Horizontal Scroll Container */}
        <div style={{
          display: 'flex',
          overflowX: 'auto',
          gap: '20px',
          paddingBottom: '20px',
          scrollSnapType: 'x mandatory',
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--border-gold) var(--surface-0)'
        }} className="hide-scroll-bar">
          
          {displayItems.map((product) => (
            <div key={product.id} style={{
              flex: '0 0 auto', 
              width: '260px',
              scrollSnapAlign: 'start'
            }}>
              <ProductCard product={product} />
            </div>
          ))}

        </div>
      </div>
      
      <style>{`
        .hide-scroll-bar::-webkit-scrollbar {
          height: 8px;
        }
        .hide-scroll-bar::-webkit-scrollbar-track {
          background: var(--surface-0);
          border-radius: 4px;
        }
        .hide-scroll-bar::-webkit-scrollbar-thumb {
          background: var(--border-gold);
          border-radius: 4px;
        }
        .hide-scroll-bar::-webkit-scrollbar-thumb:hover {
          background: var(--gold);
        }
      `}</style>
    </div>
  );
}
