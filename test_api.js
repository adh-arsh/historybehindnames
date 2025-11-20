const fetch = require('node-fetch');

async function testCreatePlace() {
    try {
        const response = await fetch('http://localhost:3000/api/places', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test Place',
                meaning: 'Test Meaning',
                type: 'CITY',
                shortDesc: 'Test Description',
                latitude: 12.9716,
                longitude: 77.5946
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Place created successfully:', data);
    } catch (error) {
        console.error('Error creating place:', error);
        process.exit(1);
    }
}

testCreatePlace();
