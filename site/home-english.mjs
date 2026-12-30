export const englishTopics = {
  "supply-chain": {
    title: "Supply Chain Optimization",
    short: "Facility location, inventory, and supply disruptions",
  },
  "machine-learning": {
    title: "Machine Learning",
    short: "From prediction error to decision quality",
  },
  scheduling: {
    title: "Sequencing and Scheduling",
    short: "Job order, resources, and completion times",
  },
  "dynamic-programming": {
    title: "Dynamic Programming",
    short: "State design, recurrences, and complexity",
  },
  tsp: {
    title: "Traveling Salesperson Problem (TSP)",
    short: "Tours, lower bounds, and local search",
  },
};

export const englishPapers = {
  "reading-dag-all-pairs-essential-edges": {
    title: "Why Compare Degrees in an All-Pairs Shortest Paths Recurrence?",
    summary: "Starting from essential edges in a directed acyclic graph, I trace how two equivalent recurrences reduce the number of candidates and check the tie case on a four-vertex example.",
  },
  "paper-censored-newsvendor-2026": {
    title: "How Randomized Replenishment Helps Learn Demand from Sales",
    summary: "A reading note on a 2026 newsvendor preprint, focusing on what extra inventory reveals about demand and how much it costs to obtain that information.",
  },
  "paper-peak-power-job-shop-2026": {
    title: "When Idle Machines Cannot Start: Job Shop Scheduling Under Peak Power Constraints",
    summary: "Two exact formulations show how time-varying power limits affect job shop schedules and how to recheck the feasibility of existing benchmark schedules.",
  },
  "paper-tsp-heatmap-guarantee-2026": {
    title: "From Edge Probabilities to Tours: TSP with Predictions and Guarantees",
    summary: "This ICML 2026 reading note traces how a heatmap changes the spanning tree, when the approximation guarantee applies, and which decoder produced the reported results.",
  },
};

export const englishWriting = {
  "latex-equation-alignment": {
    title: "Aligning, Numbering, and Referencing Multiline Derivations in LaTeX",
    summary: "A sample-mean derivation illustrates align, aligned, and split, with checks for numbering resets, undefined references, and equations that run past the margins.",
  },
  "latex-publication-figures": {
    title: "Preparing Figures for a Two-Column LaTeX Paper",
    summary: "Choose an output format for the final column width, arrange figures side by side with graphicx and subcaption, and check their print dimensions and references.",
  },
  "tikz-node-edge-diagrams": {
    title: "Positioning Nodes and Routing Arrows in TikZ",
    summary: "Build a three-node algorithm diagram with relative positioning, meaningful node shapes, arrow anchors, and reusable styles for branches and tight layouts.",
  },
  "reproducible-matplotlib-result-figures": {
    title: "Reproducible Error Bars with Matplotlib",
    summary: "Compute means and sample standard deviations from raw runtimes, define what the error bars represent, and export SVG and PDF figures from the same script.",
  },
};
