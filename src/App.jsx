import React, { useState, useEffect } from 'react';

function App() {
  const [cars, setCars] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);
  const [bookingDetails, setBookingDetails] = useState({ name: '', phone: '', date: '' });

  // Fetching cars from Backend on Port 8081
  useEffect(() => {
    fetch('http://localhost:8081/api/cars')
      .then((response) => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then((data) => {
        const enrichedData = (data || []).map((car) => {
          const brand = (car.brand_name || car.brand || '').toLowerCase();
          const model = (car.model_name || car.model || '').toLowerCase();

          // 🛠️ Core Explicit Parameters Fallback Setup (No Blanks)
          let currentEngine = '6.0L Twin-Turbo W12';
          let currentHp = '750 HP Elite Power';
          let currentSpeed = '330 km/h Track Speed';
          let currentStatus = 'Available';
          
          // Floating Badges INSIDE the picture frame
          let imageBadges = ['⚙️ V12', '🐎 High HP'];
          
          // Left aligned extra highlights list
          let quickHighlights = ['💡 Matrix LED Architecture', '🚀 Carbon Aero Body Kit'];

          if (brand.includes('bugatti') || model.includes('chiron')) {
            finalImage = 'https://images.unsplash.com/photo-1600706432502-75a0e2b3444a?q=80&w=600';
            currentEngine = '8.0L Quad-Turbo W16';
            currentHp = '1500 HP Beast';
            currentSpeed = '420 km/h Max Speed';
            currentStatus = 'Sold Out';
            imageBadges = ['⚙️ W16 Core', '⚡ Fast'];
          }
          else if (brand.includes('mustang') || brand.includes('ford')) {
            finalImage = 'https://images.unsplash.com/photo-1611245451992-1dc318465134?q=80&w=600';
            currentEngine = '5.0L Coyote V8';
            currentHp = '480 HP Muscle';
            currentSpeed = '263 km/h Speed';
            imageBadges = ['⚙️ Coyote V8', '🔊 Loud'];
          }
          else if (brand.includes('chevrolet') || model.includes('corvette') || model.includes('camaro')) {
            finalImage = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=600';
            currentEngine = '6.2L LT1 Performance V8';
            currentHp = '650 HP Output';
            currentSpeed = '318 km/h Velocity';
            imageBadges = ['⚙️ LT1 V8', '🏎️ Tuned'];
          }
          else if (brand.includes('tesla') || model.includes('roadster')) {
            finalImage = 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=600';
            currentEngine = 'Tri-Motor Electric Plaid';
            currentHp = '1020 HP Ludicrous';
            currentSpeed = '400 km/h Instant';
            imageBadges = ['🔌 Electric', '🌪️ Plaid'];
          }
          else if (brand.includes('mclaren') || model.includes('750s')) {
            finalImage = 'https://images.unsplash.com/photo-1621683317711-2ac3a7ae590a?q=80&w=600';
            currentEngine = '4.0L Twin-Turbo V8';
            currentHp = '750 HP System';
            currentSpeed = '332 km/h';
            imageBadges = ['⚙️ Twin-Turbo V8', '🪶 Light'];
          }
          else if (brand.includes('pagani') || model.includes('utopia')) {
            finalImage = 'https://images.unsplash.com/photo-1707923306917-ac434a362705?q=80&w=600';
            currentEngine = '6.0L Twin-Turbo V12 (AMG)';
            currentHp = '864 HP Base';
            currentSpeed = '350 km/h';
            imageBadges = ['⚙️ AMG V12', '💎 Art'];
          }

          return {
            ...car,
            image_url: car.image_url || finalImage,
            displayEngine: currentEngine,
            displayHp: currentHp,
            displaySpeed: currentSpeed,
            availability: currentStatus,
            imgFloatingBadges: imageBadges,
            leftFeaturesList: quickHighlights
          };
        });

        setCars(enrichedData);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching cars:', error);
        setError(error.message);
        setLoading(false);
      });
  }, []);

  const displayCars = (cars || []).filter((car) => {
    if (!car) return false;
    const cleanSearch = searchTerm.trim().toLowerCase();
    const brand = (car.brand_name || car.brand || '').toLowerCase();
    const model = (car.model_name || car.model || '').toLowerCase();
    const matchesSearch = cleanSearch === '' || brand.includes(cleanSearch) || model.includes(cleanSearch);
    const matchesCategory = selectedCategory === 'All' || (car.category || 'Sports') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenModal = (car) => {
    setSelectedCarForBooking(car);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedCarForBooking(null);
    setBookingDetails({ name: '', phone: '', date: '' });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const payload = {
      customerName: bookingDetails.name,
      phoneNumber: bookingDetails.phone,
      bookingDate: bookingDetails.date,
      carDetails: `${selectedCarForBooking.brand_name || selectedCarForBooking.brand || 'Premium Asset'}`
    };

    fetch('http://localhost:8081/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    .then((response) => {
      if (!response.ok) throw new Error('DB rejection entry');
      return response.json();
    })
    .then((data) => {
      alert(`🎉 Royal Success! Booking secured for ${payload.carDetails}.\nToken ID: ${data.id}`);
      handleCloseModal();
    })
    .catch((err) => {
      console.error('Submission error:', err);
      alert('⚠️ Error executing booking check backend system.');
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#fff8f0' }}>
        <h2 style={{ color: '#5c4033', fontFamily: 'serif' }}>Loading Royal Fleet...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#fff8f0' }}>
        <h2 style={{ color: '#b22222', fontFamily: 'serif' }}>Error: {error}. Check system status.</h2>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#fff8f0', minHeight: '100vh', padding: '20px', fontFamily: 'sans-serif' }}>
      
      {/* 🦅 THE UNCHANGED EAGLE LOGO */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '5px' }}>
        <span style={{ fontSize: '20px' }}>🦅</span>
        <h2 style={{ color: '#5c4033', fontFamily: 'serif', letterSpacing: '3px', fontSize: '18px', margin: 0, fontWeight: '900' }}>
          Z R L
        </h2>
      </div>

      <header style={{ textAlign: 'center', marginBottom: '25px' }}>
        <h1 style={{ color: '#5c4033', fontFamily: 'serif', letterSpacing: '1px', fontSize: '28px', margin: '0 0 5px 0' }}>
          ZEBA'S ROYAL LEGACY
        </h1>
        <div style={{ maxWidth: '650px', margin: '0 auto', padding: '0 10px' }}>
          <p style={{ color: '#7c5e43', fontStyle: 'italic', fontSize: '14px', margin: '0 0 8px 0' }}>
            "Where Heritage Meets Pure Performance"
          </p>
          <p style={{ color: '#666', fontSize: '13px', lineHeight: '1.6', margin: 0, textAlign: 'justify', borderLeft: '2px solid #d4af37', backgroundColor: '#fffcf7', padding: '10px', borderRadius: '4px' }}>
            Welcome to India's most exclusive hypercar concierge. Zeba's Royal Legacy curates an ultra-rare fleet of historical vintage specimens, track-focused sports monsters, and cutting-edge hypercars.
          </p>
        </div>
      </header>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '25px' }}>
        {['All', 'Sports', 'Vintage', 'Hypercars'].map((category) => (
          <button 
            key={category}
            onClick={() => setSelectedCategory(category)}
            style={{
              padding: '8px 16px', borderRadius: '20px', border: '1px solid #d4af37',
              backgroundColor: selectedCategory === category ? '#d4af37' : '#ffffff',
              color: selectedCategory === category ? '#ffffff' : '#5c4033',
              cursor: 'pointer', fontSize: '13px', fontWeight: 'bold'
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '35px' }}>
        <input
          type="text"
          placeholder="Search by brand or model..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', maxWidth: '450px', padding: '10px 18px', borderRadius: '25px', border: '1px solid #ccc', fontSize: '14px', outline: 'none' }}
        />
      </div>

      {/* Cars Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', maxWidth: '1200px', margin: '0 auto 60px auto' }}>
        {displayCars.map((car, idx) => (
          <div key={car.id || idx} style={{ backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', border: '1px solid #eee', position: 'relative' }}>
            
            {/* Main Image Frame Box */}
            <div style={{ width: '100%', height: '200px', backgroundColor: '#f0f0f0', position: 'relative', overflow: 'hidden' }}>
              <img src={car.image_url} alt="Showroom Asset" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              
              <div style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: car.availability === 'Sold Out' ? '#b22222' : '#2e7d32', color: '#fff', padding: '3px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold', zIndex: 10 }}>
                {car.availability}
              </div>

              {/* ⚡ FLOATING OVERLAY GLASSMOPHIC ICONS INSIDE IMAGE FRAME ⚡ */}
              <div style={{ position: 'absolute', bottom: '10px', left: '10px', display: 'flex', gap: '5px', zIndex: 10 }}>
                {(car.imgFloatingBadges || []).map((badge, bIdx) => (
                  <span key={bIdx} style={{
                    backgroundColor: 'rgba(92, 64, 51, 0.85)', color: '#fff8f0',
                    fontSize: '10px', padding: '3px 8px', borderRadius: '4px',
                    fontWeight: 'bold', backdropFilter: 'blur(2px)', border: '1px solid rgba(212, 175, 55, 0.4)'
                  }}>
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            {/* Core Text Section Layout */}
            <div style={{ padding: '15px' }}>
              <h3 style={{ color: '#5c4033', margin: '0 0 4px 0', fontFamily: 'serif', fontSize: '18px' }}>
                {car.brand_name || car.brand} {car.model_name || car.model}
              </h3>
              
              <p style={{ color: '#777', fontSize: '13px', margin: '0 0 12px 0' }}>
                Year: {car.year} | Price: <span style={{ color: '#d4af37', fontWeight: 'bold' }}>{car.price}</span>
              </p>

              {/* Left Aligned Quick Highlights Row Layout */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '15px', alignItems: 'flex-start' }}>
                {(car.leftFeaturesList || []).map((feat, fIdx) => (
                  <div key={fIdx} style={{
                    backgroundColor: '#fffcf7', borderLeft: '3px solid #d4af37',
                    borderRadius: '0 4px 4px 0', padding: '4px 10px', textAlign: 'left',
                    fontSize: '11px', color: '#7c5e43', fontWeight: 'bold', width: 'fit-content'
                  }}>
                    {feat}
                  </div>
                ))}
              </div>

              {/* 🛠️ RESTORED COMPREHENSIVE TEXT PARAMETERS DATA TABLE BLOCK */}
              <div style={{ backgroundColor: '#fff8f0', padding: '12px', borderRadius: '6px', marginBottom: '12px', fontSize: '12px', lineHeight: '1.7' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>⚙️ <strong>Engine:</strong></span> 
                  <span style={{ color: '#5c4033', fontWeight: 'bold' }}>{car.displayEngine}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  <span>🐎 <strong>Power:</strong></span> 
                  <span style={{ color: '#5c4033', fontWeight: 'bold' }}>{car.displayHp}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  <span>⚡ <strong>Top Speed:</strong></span> 
                  <span style={{ color: '#5c4033', fontWeight: 'bold' }}>{car.displaySpeed}</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => handleOpenModal(car)}
                style={{
                  width: '100%', padding: '10px', backgroundColor: '#5c4033',
                  color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px',
                  cursor: 'pointer'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#d4af37'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#5c4033'}
              >
                BOOK NOW
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* 🏛️ BANJARA HILLS UPDATED MULTI-COLUMN COMPREHENSIVE FOOTER */}
      <footer style={{ backgroundColor: '#5c4033', color: '#fff8f0', padding: '40px 20px', margin: '40px -20px -20px -20px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', textAlign: 'left' }}>
          <div>
            <h4 style={{ color: '#d4af37', fontFamily: 'serif', fontSize: '16px', margin: '0 0 12px 0', letterSpacing: '1px' }}>THE HQ SHOWROOM</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6', margin: 0, color: '#dfd5ca' }}>
              <strong>Zeba's Royal Legacy Ltd.</strong><br /> 
              Elite Auto Mall, Road No. 12, Banjara Hills, Hyderabad, 500034
            </p>
          </div>
          <div>
            <h4 style={{ color: '#d4af37', fontFamily: 'serif', fontSize: '16px', margin: '0 0 12px 0', letterSpacing: '1px' }}>ROYAL FINANCIAL SUITE</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#dfd5ca', margin: 0 }}>
              💎 Private Banking Tier Allocations.<br />Down payments from 20% via premium institutional assets.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#d4af37', fontFamily: 'serif', fontSize: '16px', margin: '0 0 12px 0', letterSpacing: '1px' }}>CONCIERGE HOURS</h4>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: '#dfd5ca', margin: 0 }}>
              ⏰ <strong>Mon - Sat:</strong> 10:00 AM - 08:00 PM<br />
              (Prior Verification Profile Required)
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '30px', paddingTop: '15px', borderTop: '1px solid #7c5e43', fontSize: '12px', color: '#bfae9e' }}>
          &copy; 2026 Zeba's Royal Legacy. Premium Architecture. All rights reserved.
        </div>
      </footer>

      {/* BOOKING MODAL */}
      {isModalOpen && selectedCarForBooking && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10000 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '30px', borderRadius: '20px', width: '90%', maxWidth: '450px', border: '2px solid #d4af37' }}>
            <h2 style={{ color: '#5c4033', fontFamily: 'serif', margin: '0 0 5px 0', fontSize: '22px' }}>Secure Your Legacy</h2>
            <p style={{ color: '#7c5e43', fontSize: '13px', marginBottom: '20px' }}>
              Booking for: <strong>{selectedCarForBooking.brand_name || selectedCarForBooking.brand}</strong>
            </p>
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>Full Name <input type="text" required value={bookingDetails.name} onChange={(e) => setBookingDetails({...bookingDetails, name: e.target.value})} placeholder="Enter full name" style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} /></label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>Contact Number <input type="tel" required value={bookingDetails.phone} onChange={(e) => setBookingDetails({...bookingDetails, phone: e.target.value})} placeholder="Enter phone number" style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} /></label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '13px', fontWeight: 'bold' }}>Preferred Date <input type="date" required value={bookingDetails.date} onChange={(e) => setBookingDetails({...bookingDetails, date: e.target.value})} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }} /></label>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" onClick={handleCloseModal} style={{ flex: 1, padding: '10px', backgroundColor: 'transparent', border: '1px solid #5c4033', color: '#5c4033', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#5c4033', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Confirm Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;