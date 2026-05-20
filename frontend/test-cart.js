const axios = require('axios');

async function test() {
  try {
    const res = await axios.post('http://localhost:8080/api/buyer/cart', {
      productId: 1,
      quantity: 1
    });
    console.log("Success:", res.data);
  } catch (err) {
    console.log("Error:", err.response ? err.response.data : err.message);
  }
}

test();
