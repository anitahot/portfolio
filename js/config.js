/**
 * Single source of truth for non-translated portfolio configuration.
 * Update contact details, photo path, and feature toggles here.
 */
window.PORTFOLIO_CONFIG = {
  defaultLang: "en",
  supportedLangs: ["en", "es"],

  // Set to false if you want to hide the compact Selected Highlights section
  showProjectsSection: true,

  // Drop a photo at assets/profile.jpg to display it automatically.
  // If missing, the site renders the editorial "AH" monogram cleanly.
  profilePhotoPath: "assets/profile.jpg",

  contact: {
    linkedinUrl: "https://www.linkedin.com/in/anabelahotian/",
    // TODO: Replace with your exact GitHub profile URL and label
    githubUrl: "https://github.com/anabelahotian",
    githubLabel: "github.com/anabelahotian",
    // TODO: Replace with your preferred contact email address
    email: "anabela.hotian@email.com"
  }
};
