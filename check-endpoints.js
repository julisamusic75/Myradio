// Script to check available endpoints
const fetch = require('node-fetch');

async function checkEndpoints() {
  try {
    console.log('🔍 Checking available endpoints...');
    
    // Test root endpoint
    console.log('📋 Testing root endpoint...');
    const rootResponse = await fetch('http://localhost:3001/');
    const rootData = await rootResponse.json();
    console.log('🏠 Root response:', rootData);
    
    // Test users endpoint
    console.log('👥 Testing users endpoint...');
    const usersResponse = await fetch('http://localhost:3001/api/users');
    const usersData = await usersResponse.json();
    console.log('👥 Users response:', usersData);
    
    // Test health endpoint
    console.log('💚 Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:3001/api/health');
    const healthData = await healthResponse.json();
    console.log('💚 Health response:', healthData);
    
  } catch (error) {
    console.error('❌ Error checking endpoints:', error.message);
  }
}

checkEndpoints();

