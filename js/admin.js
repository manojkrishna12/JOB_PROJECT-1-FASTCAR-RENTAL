// Admin JS: manage cars (list, add, edit, delete)
const ADMIN_API = typeof API_URL !== 'undefined' ? API_URL : 'http://localhost:5000/api';

async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function loadCars() {
  try {
    const cars = await fetchJSON(`${ADMIN_API}/cars`);
    const tbody = document.getElementById('carsTbody');
    tbody.innerHTML = '';
    cars.forEach(car => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${car.name || ''}</td>
        <td>${car.type || ''}</td>
        <td>$${car.price || 0}</td>
        <td>${car.seats || ''}</td>
        <td>
          <button class="btn small" data-id="${car._id}" data-action="edit">Edit</button>
          <button class="btn small ghost" data-id="${car._id}" data-action="delete">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Load cars error', err);
    alert('Failed to load cars: ' + err.message);
  }
}

function clearForm() {
  document.getElementById('editCarId').value = '';
  document.getElementById('carForm').reset();
  document.getElementById('formTitle').textContent = 'Add New Car';
}

async function submitCarForm(e) {
  e.preventDefault();
  const editId = document.getElementById('editCarId').value;
  const payload = {
    name: document.getElementById('carName').value,
    type: document.getElementById('carType').value,
    price: Number(document.getElementById('carPrice').value) || 0,
    image: document.getElementById('carImage').value,
    seats: Number(document.getElementById('carSeats').value) || 0,
    fuel: document.getElementById('carFuel').value,
    transmission: document.getElementById('carTransmission').value,
    description: document.getElementById('carDescription').value
  };

  try {
    if (editId) {
      await fetchJSON(`${ADMIN_API}/cars/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      alert('Car updated');
    } else {
      await fetchJSON(`${ADMIN_API}/cars`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      alert('Car added');
    }
    clearForm();
    loadCars();
  } catch (err) {
    console.error(err);
    alert('Save failed: ' + err.message);
  }
}

async function handleTableClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  if (action === 'edit') {
    // fetch car details and fill form
    try {
      const car = await fetchJSON(`${ADMIN_API}/cars/${id}`);
      document.getElementById('editCarId').value = car._id;
      document.getElementById('carName').value = car.name || '';
      document.getElementById('carType').value = car.type || '';
      document.getElementById('carPrice').value = car.price || '';
      document.getElementById('carSeats').value = car.seats || '';
      document.getElementById('carImage').value = car.image || '';
      document.getElementById('carFuel').value = car.fuel || '';
      document.getElementById('carTransmission').value = car.transmission || '';
      document.getElementById('carDescription').value = car.description || '';
      document.getElementById('formTitle').textContent = 'Edit Car';
    } catch (err) {
      alert('Failed to fetch car: ' + err.message);
    }
  } else if (action === 'delete') {
    if (!confirm('Delete this car?')) return;
    try {
      await fetchJSON(`${ADMIN_API}/cars/${id}`, { method: 'DELETE' });
      alert('Car deleted');
      loadCars();
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // protect page: ensure admin
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!user || !user.isAdmin) {
    window.location.href = 'admin-login.html';
    return;
  }

  loadCars();

  document.getElementById('carForm').addEventListener('submit', submitCarForm);
  document.getElementById('cancelEdit').addEventListener('click', (e) => { clearForm(); });
  document.getElementById('carsTbody').addEventListener('click', handleTableClick);
});
