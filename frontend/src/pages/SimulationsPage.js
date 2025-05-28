import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import './SimulationsPage.css';

const SimulationsPage = () => {
  const simulations = [
    {
      id: 1,
      title: 'Vehicle Routing Problem (VRP)',
      description: 'Simulate route planning with capacity constraints using the Saving Algorithm.',
      route: '/vrp',
      level: 'Intermediate',
      imageText: 'VRP'
    },
    {
      id: 2,
      title: 'Travelling Salesman Problem (TSP)',
      description: 'Explore the shortest circular route covering all points using step-by-step logic.',
      route: '/tsp',
      level: 'Beginner',
      imageText: 'TSP'
    },
    {
      id: 3,
      title: 'Shortest Path Problem (SPP)',
      description: "Understand Dijkstra's algorithm interactively on predefined network graphs.",
      route: '/spp',
      level: 'Beginner',
      imageText: 'SPP'
    },
    {
      id: 4,
      title: 'Transportation Problem (TP)',
      description: 'Visualize how goods are allocated from sources to destinations with costs.',
      route: '/tp',
      level: 'Intermediate',
      imageText: 'TP'
    },
    {
      id: 5,
      title: 'Multi-modal Optimization',
      description: 'Optimize transport across various modes (air, road, rail) with constraints.',
      route: '/multi-modal',
      level: 'Advanced',
      imageText: 'MMT'
    },
    {
      id: 6,
      title: 'Lab/Experimental Mode',
      description: 'Test your own graph algorithms or contribute new logic in development mode.',
      route: '/lab',
      level: 'Experimental',
      imageText: 'LAB'
    }
  ];

  return (
    <div className="simulations-container">
      <NavBar />
      <div className="simulations-content">
        <h1 className="simulations-title">Simulations</h1>
        
        <div className="simulations-grid">
          {simulations.map(sim => (
            <div key={sim.id} className="simulation-card">
              <div className="simulation-image">
                {sim.imageText}
              </div>
              <h2 className="simulation-title">{sim.title}</h2>
              <p className="simulation-description">{sim.description}</p>
              <div className="simulation-footer">
                <Link to={sim.route}>
                  <button className="explore-button">Explore</button>
                </Link>
                <span className="level-badge">{sim.level}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default SimulationsPage; 