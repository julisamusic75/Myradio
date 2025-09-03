// Test script to verify user deletion endpoint
const fetch = require('node-fetch');

async function testDeleteUser() {
  try {
    console.log('🧪 Testing user deletion endpoint...');
    
    // First, get all users
    console.log('📋 Getting all users...');
    const usersResponse = await fetch('http://localhost:3001/api/users');
    const usersData = await usersResponse.json();
    console.log('👥 Users found:', usersData);
    
    if (usersData.success && usersData.data.length > 0) {
      // Find a user that's not an admin (to avoid deleting the last admin)
      const userToDelete = usersData.data.find(user => user.role === 'user');
      
      if (userToDelete) {
        console.log('🎯 Attempting to delete user:', userToDelete);
        
        const deleteResponse = await fetch(`http://localhost:3001/api/users/${userToDelete.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        const deleteResult = await deleteResponse.json();
        console.log('🗑️ Delete result:', deleteResult);
        
        if (deleteResult.success) {
          console.log('✅ User deleted successfully!');
        } else {
          console.log('❌ Failed to delete user:', deleteResult.message);
        }
      } else {
        console.log('⚠️ No non-admin users found to delete');
      }
    } else {
      console.log('❌ No users found or API error');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testDeleteUser();
