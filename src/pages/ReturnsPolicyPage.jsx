export default function ReturnsPolicyPage() {
  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container" style={{maxWidth:'800px'}}>
        <h1 className="section-heading mb-5">Returns & Exchange Policy</h1>
        <div className="glass-card">
          <div style={{color:'var(--silver-mid)', fontSize:'.9rem', lineHeight:'2'}}>
            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Return Window</h3>
            <p style={{marginBottom:'24px'}}>
              We accept returns within <strong>7 days</strong> of delivery. Items must be unused, unwashed, and in their original packaging with all tags attached.
            </p>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>How to Initiate a Return</h3>
            <ol style={{paddingLeft:'20px', marginBottom:'24px'}}>
              <li>Email us at <a href="mailto:vasra0618@gmail.com" style={{color:'var(--gold)'}}>vasra0618@gmail.com</a> with your Order ID and reason for return.</li>
              <li>Our team will review and approve the request within 24–48 hours.</li>
              <li>Once approved, we will arrange a reverse pickup or share the return shipping address.</li>
            </ol>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Refund Process</h3>
            <ul style={{paddingLeft:'20px', marginBottom:'24px'}}>
              <li>Refunds will be processed within <strong>5–7 business days</strong> after we receive and inspect the returned item.</li>
              <li>Refunds will be credited to the original payment method.</li>
            </ul>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Exchanges</h3>
            <p style={{marginBottom:'24px'}}>
              Want a different size? We offer free exchanges within the 7-day window. Email us with your preferred size and we'll ship it as soon as we receive your original item.
            </p>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Non-Returnable Items</h3>
            <ul style={{paddingLeft:'20px'}}>
              <li>Items marked as "Final Sale" or purchased during clearance events.</li>
              <li>Items that have been altered, washed, or damaged by the customer.</li>
              <li>Innerwear and accessories (for hygiene reasons).</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
