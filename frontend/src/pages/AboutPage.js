import React from 'react';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import './AboutPage.css';

const AboutPage = () => {
  return (
    <div className="about-page-container">
      <NavBar />
      <div className="about-content">
        <div className="about-header">
          <h1 className="about-title">ABOUT US</h1>
          <p className="about-subtitle">Empowering Logistics Education Through Simulations</p>
        </div>
  
        <div className="about-description">
          <p>
            At <span className="highlight">LogiSim</span>, we believe that learning logistics should be as dynamic and strategic as the industry itself.
            That's why we've built a platform that uses interactive simulations to teach complex logistics concepts in a hands-on and engaging way.
          </p>
  
          <p>
            Whether you are a student, educator, or professional, LogiSim offers tools to visualize and solve real-world supply chain challenges—from vehicle routing to multi-modal transportation.
          </p>
        </div>
  
        <div className="mission-section">
          <h2 className="mission-title">OUR MISSION</h2>
          <p className="mission-statement">
            To democratize logistics education by making it intuitive, accessible, and simulation-driven.
          </p>
        </div>
  
        <div className="offerings-section">
          <h3 className="offerings-title">What We Offer</h3>
          <ul className="offerings-list">
            <li>
              <button type="button" className="offering-link">
                Interactive modules based on real-life logistics problems
              </button>
            </li>
            <li>
              <button type="button" className="offering-link">
                Easy-to-understand simulations for beginners and experts
              </button>
            </li>
            <li>
              <button type="button" className="offering-link">
                A platform designed for both self-learning and academic use
              </button>
            </li>
          </ul>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AboutPage; 