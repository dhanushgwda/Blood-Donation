function showPage(id) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// LocalStorage helpers
function getDonors() {
  return JSON.parse(localStorage.getItem('donors') || '[]');
}
function getRequests() {
  return JSON.parse(localStorage.getItem('requests') || '[]');
}
function saveDonors(donors) {
  localStorage.setItem('donors', JSON.stringify(donors));
}
function saveRequests(requests) {
  localStorage.setItem('requests', JSON.stringify(requests));
}

// DONOR REGISTRATION
document.getElementById('donorForm').onsubmit = function(e) {
  e.preventDefault();
  const donor = {
    name: this.name.value,
    email: this.email.value,
    bloodType: this.bloodType.value.toUpperCase(),
    lastDonation: this.lastDonation.value,
    location: this.location.value,
    donations: [this.lastDonation.value]
  };
  const donors = getDonors();
  if (donors.some(d => d.email === donor.email)) {
    alert("Donor with this email already registered!");
    return;
  }
  donors.push(donor);
  saveDonors(donors);
  alert('Donor Registered!');
  this.reset();
};

// DONATE BLOOD FEATURE
function loadDonorsSelect() {
  const donors = getDonors();
  const select = document.querySelector('#donateForm select[name="donorEmail"]');
  select.innerHTML = donors.map(d => `<option value="${d.email}">${d.name} (${d.email})</option>`).join('');
  if (donors.length) {
    showDonationHistory(select.value);
    select.onchange = () => showDonationHistory(select.value);
  } else {
    document.getElementById('donationHistory').innerHTML = "<li>No donors found. Register donors first.</li>";
  }
}

function showDonationHistory(email) {
  const donor = getDonors().find(d => d.email === email);
  const ul = document.getElementById('donationHistory');
  if (!donor) {
    ul.innerHTML = '<li>No donations yet.</li>';
    return;
  }
  if (!donor.donations || donor.donations.length === 0) {
    ul.innerHTML = '<li>No donations yet.</li>';
    return;
  }
  ul.innerHTML = donor.donations.map(date => `<li>Date: ${date}</li>`).join('');
}

document.getElementById('donateForm').onsubmit = function(e) {
  e.preventDefault();
  const email = this.donorEmail.value;
  const date = this.donationDate.value;
  const donors = getDonors();
  const donor = donors.find(d => d.email === email);
  if (!donor) return alert("Donor not found.");
  donor.lastDonation = date;
  donor.donations = donor.donations || [];
  donor.donations.push(date);
  saveDonors(donors);
  alert("Donation recorded!");
  showDonationHistory(email);
  this.reset();
};

// BLOOD REQUEST
document.getElementById('requestForm').onsubmit = function(e) {
  e.preventDefault();
  const req = {
    hospital: this.hospital.value,
    bloodType: this.bloodType.value.toUpperCase(),
    quantity: +this.quantity.value,
    location: this.location.value
  };
  const requests = getRequests();
  requests.push(req);
  saveRequests(requests);
  alert('Blood Request Submitted!');
  this.reset();
};

// FIND DONOR MATCH
document.getElementById('matchForm').onsubmit = function(e) {
  e.preventDefault();
  const bt = this.bloodType.value.toUpperCase();
  const loc = this.location.value.toLowerCase();
  const matches = getDonors().filter(d => 
    d.bloodType === bt && d.location.toLowerCase() === loc
  );
  const ul = document.getElementById('donorMatches');
  ul.innerHTML = '';
  if (matches.length === 0) {
    ul.innerHTML = '<li>No matching donors found.</li>';
    return;
  }
  matches.forEach(d =>
    ul.innerHTML += `<li>
      <b>${d.name}</b> – ${d.email} <br>
      Blood Type: ${d.bloodType}, Last Donation: ${d.lastDonation}
    </li>`
  );
};

// ADMIN PANEL
function showAdminList(type) {
  const ul = document.getElementById('adminList');
  ul.innerHTML = '';
  if (type === 'donors') {
    getDonors().forEach(d =>
      ul.innerHTML += `<li>
        <b>${d.name}</b> (${d.email}) – ${d.bloodType}<br>
        Location: ${d.location}, Last Donation: ${d.lastDonation}<br>
        Total Donations: ${d.donations ? d.donations.length : 0}
      </li>`
    );
  } else if (type === 'requests') {
    getRequests().forEach(r =>
      ul.innerHTML += `<li>
        <b>${r.hospital}</b> needs ${r.quantity} units of ${r.bloodType}<br>
        Location: ${r.location}
      </li>`
    );
  }
}