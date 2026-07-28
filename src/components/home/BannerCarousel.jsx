import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function BannerCarousel() {
  const [currentIdx, setCurrentIdx] = useState(0);

  const slides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80',
      eyebrow: 'Exclusive Collection',
      title: 'Summer Elegance',
      subtitle: 'Discover lightweight fabrics tailored for the warm season.',
      link: '/products',
      btnText: 'Shop New Arrivals'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80',
      eyebrow: 'Big Billion Fashion',
      title: 'Up To 50% Off',
      subtitle: 'Festive season mega sale is live now. Grab your favorites.',
      link: '/products',
      btnText: 'Explore Offers'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1549439602-43ebca2327af?w=1600&q=80',
      eyebrow: 'Tailored Fit',
      title: 'Premium Suits',
      subtitle: 'Exuding confidence and style in every stitch.',
      link: '/products',
      btnText: 'View Collection'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx(p => (p + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{position:'relative', width:'100%', height:'85vh', overflow:'hidden', background:'var(--black)'}}>
      {slides.map((slide, idx) => (
        <div key={slide.id}
          style={{
            position:'absolute', inset:0, opacity: idx === currentIdx ? 1 : 0,
            transition: 'opacity 1s ease-in-out', zIndex: idx === currentIdx ? 1 : 0
          }}>
          <div style={{
            position:'absolute', inset:0, backgroundImage:`url(${slide.image})`,
            backgroundSize:'cover', backgroundPosition:'center', filter:'brightness(0.6)'
          }} />
          <div className="container" style={{position:'relative', height:'100%', display:'flex', alignItems:'center'}}>
             <div style={{
               maxWidth:'600px', transform: idx === currentIdx ? 'translateY(0)' : 'translateY(20px)', 
               opacity: idx === currentIdx ? 1 : 0, transition:'all 1s ease 0.3s'
             }}>
               <p style={{color:'var(--gold)', letterSpacing:'3px', textTransform:'uppercase', fontSize:'.9rem', marginBottom:'1rem'}}>{slide.eyebrow}</p>
               <h1 style={{color:'var(--silver)', fontSize:'4.5rem', fontFamily:"'Cormorant Garamond',serif", lineHeight:1.1, marginBottom:'1.5rem'}}>{slide.title}</h1>
               <p style={{color:'var(--silver-dark)', fontSize:'1.1rem', marginBottom:'2.5rem', lineHeight:1.6}}>{slide.subtitle}</p>
               <Link to={slide.link} className="btn-vasra lg">{slide.btnText}</Link>
             </div>
          </div>
        </div>
      ))}
      <div style={{position:'absolute', bottom:'30px', left:'50%', transform:'translateX(-50%)', display:'flex', gap:'12px', zIndex:2}}>
        {slides.map((s, i) => (
          <button key={s.id} onClick={()=>setCurrentIdx(i)}
             style={{
               width: i===currentIdx ? '35px' : '12px', height:'12px', borderRadius:'6px',
               background: i===currentIdx ? 'var(--gold)' : 'rgba(255,255,255,0.4)',
               border:'none', cursor:'pointer', transition:'all 0.3s'
             }} aria-label={`Slide ${i+1}`} />
        ))}
      </div>
    </div>
  );
}
