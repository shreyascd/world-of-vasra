export default function ShippingPolicyPage() {
  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container" style={{maxWidth:'800px'}}>
        <h1 className="section-heading mb-5">Shipping Policy</h1>
        <div className="glass-card">
          <div style={{color:'var(--silver-mid)', fontSize:'.9rem', lineHeight:'2'}}>
            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Delivery Timelines</h3>
            <ul style={{paddingLeft:'20px', marginBottom:'24px'}}>
              <li><strong>Standard Delivery:</strong> 5–7 business days across India.</li>
              <li><strong>Metro Cities:</strong> 3–5 business days (Mumbai, Delhi, Bangalore, Chennai, Hyderabad, Kolkata, Pune).</li>
              <li>Orders placed on weekends/holidays will be processed on the next business day.</li>
            </ul>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Shipping Charges</h3>
            <ul style={{paddingLeft:'20px', marginBottom:'24px'}}>
              <li><strong>Free shipping</strong> on all orders above <strong>$50.00</strong>.</li>
              <li>Orders below $50.00 attract a flat shipping fee of <strong>$5.99</strong>.</li>
            </ul>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Tracking</h3>
            <p style={{marginBottom:'24px'}}>
              Once your order is shipped, you will receive a tracking number via email and SMS. You can track your order from the <strong>"My Orders"</strong> section of your account.
            </p>

            <h3 style={{color:'var(--gold)', fontSize:'1.1rem', marginBottom:'12px'}}>Important Notes</h3>
            <ul style={{paddingLeft:'20px'}}>
              <li>Delivery times may vary during festivals or sale periods.</li>
              <li>We currently ship only within India.</li>
              <li>For bulk orders or queries, reach us at <a href="mailto:vasra0618@gmail.com" style={{color:'var(--gold)'}}>vasra0618@gmail.com</a>.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
