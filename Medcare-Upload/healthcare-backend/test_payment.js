const axios = require('axios');

async function test() {
  try {
    const loginRes = await axios.post('http://localhost:3001/api/auth/login', {
      username: 'admin',
      password: 'Admin@123'
    });
    
    const token = loginRes.data.data.token;
    
    console.log("Logged in, token received");
    
    const payRes = await axios.post('http://localhost:3001/api/payments', {
      Bill_ID: 1,
      Mode: "Cash",
      Payment_Date: "2026-05-02"
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log("Payment success:", payRes.data);
  } catch (err) {
    console.error("Payment error:", err.response ? err.response.data : err.message);
  }
}

test();
