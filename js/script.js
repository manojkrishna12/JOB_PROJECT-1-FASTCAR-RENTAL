// Scroll to Top
document.getElementById("scrollTopBtn").onclick = function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Scroll to Bottom
document.getElementById("scrollBottomBtn").onclick = function() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
};
