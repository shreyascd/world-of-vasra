import { useState } from 'react';
import useBuyModalStore from '../../store/useBuyModalStore';
import toast from 'react-hot-toast';
import './BuyContactModal.css';

export default function BuyContactModal() {
  const { isOpen, product, closeModal } = useBuyModalStore();
  const [copiedField, setCopiedField] = useState('');

  if (!isOpen) return null;

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success(`${fieldName} copied to clipboard!`);
    setTimeout(() => setCopiedField(''), 2000);
  };

  return (
    <div className="buy-modal-overlay" onClick={closeModal}>
      <div className="buy-modal-card animate-fadeUp" onClick={(e) => e.stopPropagation()}>
        
        {/* Close Button */}
        <button className="buy-modal-close" onClick={closeModal} aria-label="Close modal">
          ×
        </button>

        {/* Top Gold Corner Accents */}
        <div className="corner-accent top-left"></div>
        <div className="corner-accent top-right"></div>
        <div className="corner-accent bottom-left"></div>
        <div className="corner-accent bottom-right"></div>

        {/* Metallic 3D Crown Logo */}
        <div className="crown-logo-container">
          <svg className="crown-logo-svg" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F9E29C" />
                <stop offset="35%" stopColor="#C9A441" />
                <stop offset="70%" stopColor="#9A7820" />
                <stop offset="100%" stopColor="#E2C06A" />
              </linearGradient>
            </defs>
            {/* Center Diamond Crown Peak */}
            <polygon points="50,5 62,32 50,26 38,32" fill="url(#goldGrad)" />
            <polygon points="50,26 62,32 50,68 38,32" fill="url(#goldGrad)" opacity="0.9" />
            {/* Left Crown Wing */}
            <polygon points="35,18 45,36 28,45 15,28" fill="url(#goldGrad)" />
            <polygon points="28,45 45,36 50,68 25,60" fill="url(#goldGrad)" opacity="0.85" />
            {/* Right Crown Wing */}
            <polygon points="65,18 85,28 72,45 55,36" fill="url(#goldGrad)" />
            <polygon points="55,36 72,45 75,60 50,68" fill="url(#goldGrad)" opacity="0.85" />
          </svg>
        </div>

        {/* Brand Header */}
        <div className="brand-header">
          <span className="sub-brand-title">WORLD OF</span>
          <h2 className="main-brand-title">VASRA</h2>
          <p className="brand-tagline">WHERE QUALITY IS FELT, NOT TOLD.</p>
        </div>

        {/* Divider Ornament */}
        <div className="divider-ornament">
          <span className="line"></span>
          <span className="diamond">❖</span>
          <span className="divider-text">TO BUY</span>
          <span className="diamond">❖</span>
          <span className="line"></span>
        </div>

        {/* Main Heading */}
        <h3 className="kindly-contact-heading">KINDLY CONTACT</h3>

        {/* Product Callout if applicable */}
        {product && (
          <div className="product-callout">
            <span className="label">Product:</span>
            <span className="value">{product.title}</span>
          </div>
        )}

        {/* Frosted Glass Contact Box */}
        <div className="contact-glass-box">
          
          {/* Email Row */}
          <div className="contact-row" onClick={() => copyToClipboard('vasra0618@gmail.com', 'Email')}>
            <div className="icon-circle">
              <i className="bi bi-envelope-fill"></i>
            </div>
            <div className="row-content">
              <span className="row-label">EMAIL</span>
              <a href="mailto:vasra0618@gmail.com" className="row-value" onClick={(e) => e.stopPropagation()}>
                vasra0618@gmail.com
              </a>
            </div>
            <button className="copy-btn" title="Copy Email">
              <i className={`bi ${copiedField === 'Email' ? 'bi-check2' : 'bi-clipboard'}`}></i>
            </button>
          </div>

          {/* Phone Row */}
          <div className="contact-row" onClick={() => copyToClipboard('6360278269', 'Phone Number')}>
            <div className="icon-circle">
              <i className="bi bi-telephone-fill"></i>
            </div>
            <div className="row-content">
              <span className="row-label">NUMBER</span>
              <a href="tel:6360278269" className="row-value" onClick={(e) => e.stopPropagation()}>
                6360278269
              </a>
            </div>
            <button className="copy-btn" title="Copy Phone Number">
              <i className={`bi ${copiedField === 'Phone Number' ? 'bi-check2' : 'bi-clipboard'}`}></i>
            </button>
          </div>

          {/* Name Row */}
          <div className="contact-row" onClick={() => copyToClipboard('vinay ambi', 'Name')}>
            <div className="icon-circle">
              <i className="bi bi-person-fill"></i>
            </div>
            <div className="row-content">
              <span className="row-label">NAME</span>
              <span className="row-value name-value">vinay ambi</span>
            </div>
            <button className="copy-btn" title="Copy Name">
              <i className={`bi ${copiedField === 'Name' ? 'bi-check2' : 'bi-clipboard'}`}></i>
            </button>
          </div>

        </div>

        {/* Quick Action Buttons */}
        <div className="action-buttons-group">
          <a href="tel:6360278269" className="action-btn call-btn">
            <i className="bi bi-telephone-outbound"></i> Call Now
          </a>
          <a href="mailto:vasra0618@gmail.com?subject=Inquiry%20to%20Buy%20from%20World%20of%20Vasra" className="action-btn email-btn">
            <i className="bi bi-envelope"></i> Send Email
          </a>
        </div>

      </div>
    </div>
  );
}
