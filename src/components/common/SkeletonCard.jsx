import './SkeletonCard.css';

export default function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-img skeleton-shimmer"></div>
      <div className="skeleton-body">
        <div className="skeleton-line skeleton-shimmer" style={{width: '75%', height: '14px'}}></div>
        <div className="skeleton-line skeleton-shimmer" style={{width: '40%', height: '12px', marginTop: '10px'}}></div>
        <div className="skeleton-line skeleton-shimmer" style={{width: '55%', height: '10px', marginTop: '8px'}}></div>
        <div className="skeleton-btn skeleton-shimmer" style={{marginTop: '16px'}}></div>
      </div>
    </div>
  );
}
