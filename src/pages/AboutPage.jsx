export default function AboutPage() {
  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 className="section-heading" id="about-heading">Our Story</h1>
        </div>
        <div style={{maxWidth:'700px', margin:'0 auto'}}>
          <div className="glass-card">
            <p style={{
              fontFamily:"'Cormorant Garamond',serif", fontSize:'1.2rem', fontWeight:300,
              lineHeight:'1.9', color:'var(--silver-mid)'
            }}>
              World of Vasra was born from an unwavering belief that fashion should feel as exceptional
              as it looks. Every thread, every cut, every stitch is a testament to craftsmanship refined
              over generations.
            </p>
            <p style={{color:'var(--silver-dark)', fontSize:'.88rem', lineHeight:'1.8', marginTop:'16px'}}>
              We source only the finest materials — silks that catch light, wools that hold warmth,
              cottons that breathe with ease — and entrust them to artisans who treat each garment as
              a work of art. Quality, at Vasra, is never told. It is always felt.
            </p>
          </div>

          <div className="grid-3 mt-6">
            <div className="glass-card text-center">
              <div style={{fontSize:'2.5rem', color:'var(--gold)', fontFamily:"'Cormorant Garamond',serif", fontWeight:300}}>100%</div>
              <p style={{color:'var(--silver-dark)', fontSize:'.75rem', letterSpacing:'2px', textTransform:'uppercase', marginTop:'4px'}}>Natural Fabrics</p>
            </div>
            <div className="glass-card text-center">
              <div style={{fontSize:'2.5rem', color:'var(--gold)', fontFamily:"'Cormorant Garamond',serif", fontWeight:300}}>50+</div>
              <p style={{color:'var(--silver-dark)', fontSize:'.75rem', letterSpacing:'2px', textTransform:'uppercase', marginTop:'4px'}}>Master Artisans</p>
            </div>
            <div className="glass-card text-center">
              <div style={{fontSize:'2.5rem', color:'var(--gold)', fontFamily:"'Cormorant Garamond',serif", fontWeight:300}}>Zero</div>
              <p style={{color:'var(--silver-dark)', fontSize:'.75rem', letterSpacing:'2px', textTransform:'uppercase', marginTop:'4px'}}>Compromises</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
