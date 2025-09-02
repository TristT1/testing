/**
 * Sample Graph Data
 * 
 * Provides pre-built graph examples for testing and demonstration
 */

export const sampleGraphs = {
  simple: {
    name: "Simple 4-Node Graph",
    nodes: [
      { id: 1, label: "A", x: 100, y: 100 },
      { id: 2, label: "B", x: 300, y: 100 },
      { id: 3, label: "C", x: 100, y: 300 },
      { id: 4, label: "D", x: 300, y: 300 }
    ],
    edges: [
      { from_: 1, to: 2, length: 4, label: "A-B" },
      { from_: 1, to: 3, length: 2, label: "A-C" },
      { from_: 2, to: 4, length: 3, label: "B-D" },
      { from_: 3, to: 4, length: 5, label: "C-D" },
      { from_: 2, to: 3, length: 1, label: "B-C" }
    ]
  },
  
  complex: {
    name: "Complex 20-Node Network",
    nodes: [
      { id: 1, label: "A", x: 100, y: 100 },
      { id: 2, label: "B", x: 300, y: 100 },
      { id: 3, label: "C", x: 500, y: 100 },
      { id: 4, label: "D", x: 700, y: 100 },
      { id: 5, label: "E", x: 900, y: 100 },
      { id: 6, label: "F", x: 100, y: 250 },
      { id: 7, label: "G", x: 300, y: 250 },
      { id: 8, label: "H", x: 500, y: 250 },
      { id: 9, label: "I", x: 700, y: 250 },
      { id: 10, label: "J", x: 900, y: 250 },
      { id: 11, label: "K", x: 100, y: 400 },
      { id: 12, label: "L", x: 300, y: 400 },
      { id: 13, label: "M", x: 500, y: 400 },
      { id: 14, label: "N", x: 700, y: 400 },
      { id: 15, label: "O", x: 900, y: 400 },
      { id: 16, label: "P", x: 200, y: 175 },
      { id: 17, label: "Q", x: 400, y: 175 },
      { id: 18, label: "R", x: 600, y: 175 },
      { id: 19, label: "S", x: 800, y: 175 },
      { id: 20, label: "T", x: 200, y: 325 }
    ],
    edges: [
      // Row 1 connections (horizontal)
      { from_: 1, to: 2, length: 8, label: "A-B" },
      { from_: 2, to: 3, length: 12, label: "B-C" },
      { from_: 3, to: 4, length: 9, label: "C-D" },
      { from_: 4, to: 5, length: 11, label: "D-E" },
      
      // Row 2 connections (horizontal)
      { from_: 6, to: 7, length: 6, label: "F-G" },
      { from_: 7, to: 8, length: 14, label: "G-H" },
      { from_: 8, to: 9, length: 8, label: "H-I" },
      { from_: 9, to: 10, length: 13, label: "I-J" },
      
      // Row 3 connections (horizontal)
      { from_: 11, to: 12, length: 9, label: "K-L" },
      { from_: 12, to: 13, length: 11, label: "L-M" },
      { from_: 13, to: 14, length: 7, label: "M-N" },
      { from_: 14, to: 15, length: 12, label: "N-O" },
      
      // Vertical connections (clean, no overlaps)
      { from_: 1, to: 6, length: 10, label: "A-F" },
      { from_: 2, to: 7, length: 8, label: "B-G" },
      { from_: 3, to: 8, length: 12, label: "C-H" },
      { from_: 4, to: 9, length: 9, label: "D-I" },
      { from_: 5, to: 10, length: 11, label: "E-J" },
      
      { from_: 6, to: 11, length: 10, label: "F-K" },
      { from_: 7, to: 12, length: 8, label: "G-L" },
      { from_: 8, to: 13, length: 12, label: "H-M" },
      { from_: 9, to: 14, length: 9, label: "I-N" },
      { from_: 10, to: 15, length: 11, label: "J-O" },
      
      // Diagonal connections (strategic, avoiding overlaps)
      { from_: 1, to: 7, length: 14, label: "A-G" },
      { from_: 2, to: 8, length: 16, label: "B-H" },
      { from_: 3, to: 9, length: 13, label: "C-I" },
      { from_: 4, to: 10, length: 17, label: "D-J" },
      
      { from_: 6, to: 12, length: 14, label: "F-L" },
      { from_: 7, to: 13, length: 16, label: "G-M" },
      { from_: 8, to: 14, length: 13, label: "H-N" },
      { from_: 9, to: 15, length: 17, label: "I-O" },
      
      // Additional strategic connections
      { from_: 1, to: 16, length: 15, label: "A-P" },
      { from_: 16, to: 17, length: 10, label: "P-Q" },
      { from_: 17, to: 18, length: 12, label: "Q-R" },
      { from_: 18, to: 19, length: 8, label: "R-S" },
      { from_: 19, to: 5, length: 14, label: "S-E" },
      
      { from_: 11, to: 20, length: 11, label: "K-T" },
      { from_: 20, to: 12, length: 13, label: "T-L" },
      { from_: 20, to: 13, length: 9, label: "T-M" }
    ]
  }
};

export const getDefaultGraph = () => sampleGraphs.simple;
