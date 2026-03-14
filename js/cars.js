// Car filter functionality
document.addEventListener('DOMContentLoaded', function() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const carItems = document.querySelectorAll('.car');

  filterButtons.forEach(button => {
    button.addEventListener('click', function() {
      const filter = this.getAttribute('data-filter');

      // Update active button
      filterButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');

      // Filter cars
      carItems.forEach(car => {
        const category = car.getAttribute('data-category');
        
        if (filter === 'all' || category === filter) {
          car.style.display = 'block';
          setTimeout(() => {
            car.style.opacity = '1';
            car.style.transform = 'scale(1)';
          }, 10);
        } else {
          car.style.opacity = '0';
          car.style.transform = 'scale(0.95)';
          setTimeout(() => {
            car.style.display = 'none';
          }, 300);
        }
      });
    });
  });

  // Book Now button functionality
  const bookButtons = document.querySelectorAll('.car-btn');
  bookButtons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const carName = this.closest('.car').querySelector('h3').textContent;
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (user) {
        alert(`Booking ${carName}... Redirecting to booking form.`);
        // In future, redirect to booking page: window.location.href = 'booking.html?car=' + carName;
      } else {
        alert('Please sign in first to book a car');
        window.location.href = 'signup.html';
      }
    });
  });
});
