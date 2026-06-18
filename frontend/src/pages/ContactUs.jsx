import React from 'react';
import './ContactUs.css';
import { 
  FaInstagram, 
  FaFacebookF, 
  FaTwitter, 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaComment, 
  FaPen,
  FaMapMarkerAlt,
  FaClock
} from "react-icons/fa";

const ContactUs = () => {
  return (
    <div className="contact-page-wrapper">
      {/* Hero Header */}
      <section className="contact-hero">
        <div className="contact-hero-content">
          <h1>Get In Touch</h1>
          <p>Have questions or want to collaborate? We'd love to hear from you.</p>
          <div className="hero-underline"></div>
        </div>
      </section>

      {/* Main Grid Container */}
      <section className="contact-container">
        <div className="contact-card">
          
          {/* Left Info Panel */}
          <div className="contact-info-panel">
            <h2>Contact Information</h2>
            <p className="info-desc">
              We’d love to help you with an order, general customer service inquiries, or product questions.
            </p>

            <div className="info-list">
              <div className="info-item">
                <div className="info-icon-box">
                  <FaMapMarkerAlt />
                </div>
                <div className="info-text">
                  <h3>Visit Office</h3>
                  <p>No.7, Ganganagram, Irular Colony, Karthikapuram, Thiruthani, Thiruvallur - 631209, Tamilnadu.</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon-box">
                  <FaEnvelope />
                </div>
                <div className="info-text">
                  <h3>Email Address</h3>
                  <a href="mailto:varnamtamilnadu@gmail.com">varnamtamilnadu@gmail.com</a>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon-box">
                  <FaPhone />
                </div>
                <div className="info-text">
                  <h3>Call Us</h3>
                  <a href="tel:+919597235265">+91 95972 35265</a>
                  <a href="tel:+919787959372">+91 97879 59372</a>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon-box">
                  <FaClock />
                </div>
                <div className="info-text">
                  <h3>Working Hours</h3>
                  <p>Mon - Sat: 9:00 am - 6:00 pm (IST)</p>
                </div>
              </div>
            </div>

            <div className="social-links">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <FaInstagram />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <FaFacebookF />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                <FaTwitter />
              </a>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="contact-form-panel">
            <h2>Send Us A Message</h2>
            <p>We're dedicated to providing exceptional customer service and ensuring your shopping experience is delightful.</p>
            
            <form className="contact-form">
              <div className="form-row">
                <div className="input-group">
                  <label htmlFor="name">Your Name</label>
                  <div className="input-wrapper">
                    <input type="text" id="name" placeholder="John Doe" required />
                    <FaUser className="input-icon" />
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="email">Email Address</label>
                  <div className="input-wrapper">
                    <input type="email" id="email" placeholder="john@example.com" required />
                    <FaEnvelope className="input-icon" />
                  </div>
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label htmlFor="phone">Phone Number</label>
                  <div className="input-wrapper">
                    <input type="tel" id="phone" placeholder="+91 98765 43210" required />
                    <FaPhone className="input-icon" />
                  </div>
                </div>
                <div className="input-group">
                  <label htmlFor="subject">Subject</label>
                  <div className="input-wrapper">
                    <input type="text" id="subject" placeholder="General Inquiry" required />
                    <FaComment className="input-icon" />
                  </div>
                </div>
              </div>

              <div className="input-group textarea-group">
                <label htmlFor="message">Message</label>
                <div className="input-wrapper">
                  <textarea id="message" placeholder="How can we help you?" required></textarea>
                  <FaPen className="input-icon textarea-icon" />
                </div>
              </div>

              <button type="submit" className="contact-submit-btn">Send Message</button>
            </form>
          </div>

        </div>
      </section>

      {/* Map Section */}
      <section className="contact-map-section">
        <div className="map-wrapper">
          <iframe
            title="OpenStreetMap"
            src="https://www.openstreetmap.org/export/embed.html?bbox=79.6080,13.1871,79.6085,13.1876&layer=mapnik"
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
          ></iframe>
        </div>
      </section>
    </div>
  );
};

export default ContactUs;