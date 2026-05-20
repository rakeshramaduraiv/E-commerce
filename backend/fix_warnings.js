const fs = require('fs');
const files = [
  'config/DataSeeder.java',
  'service/AdminService.java',
  'service/AuthService.java',
  'service/CartService.java',
  'service/EnquiryService.java',
  'service/NotificationService.java',
  'service/OrderService.java',
  'service/QuotationService.java'
];

const basePath = 'c:/Users/balan/OneDrive/Desktop/Samrat/backend/src/main/java/com/nectaragrow/';

for (const file of files) {
  const p = basePath + file;
  let content = fs.readFileSync(p, 'utf8');
  if (!content.includes('@SuppressWarnings("null")')) {
    content = content.replace(/public class /g, '@SuppressWarnings("null")\npublic class ');
    fs.writeFileSync(p, content);
    console.log('Fixed ' + file);
  }
}
