import { useState } from 'react';

export default function ProductGallery({ images }) {
  const [mainImage, setMainImage] = useState(images[0]);

  return (
    <div style={{display:'flex', gap:'16px'}}>
      <div style={{display:'flex', flexDirection:'column', gap:'12px', width:'80px'}}>
        {images.map((img, idx) => (
          <div key={idx} 
            onClick={() => setMainImage(img)}
            style={{
              width:'80px', height:'100px', cursor:'pointer', 
              border: mainImage === img ? '2px solid var(--gold)' : '1px solid var(--border)',
              borderRadius:'8px', overflow:'hidden', opacity: mainImage === img ? 1 : 0.6,
              transition:'all 0.2s'
            }}>
            <img src={img} alt={`Thumb ${idx}`} style={{width:'100%', height:'100%', objectFit:'cover'}} />
          </div>
        ))}
      </div>
      <div style={{flex:1, background:'var(--surface-1)', borderRadius:'16px', overflow:'hidden', border:'1px solid var(--border)', aspectRatio:'3/4'}}>
        <img src={mainImage} alt="Main Product" style={{width:'100%', height:'100%', objectFit:'cover'}} />
      </div>
    </div>
  );
}
