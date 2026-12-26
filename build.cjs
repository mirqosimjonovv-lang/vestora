const fs = require('node:fs');
const path = require('node:path');
const files = ['index.html','admin.html','admin.css','admin-panel.js','catalog-map.js','yandex-map.js','welcome.js','map-preview.js','openfreemap.js','google-map.js','location-search.js','regions-data.js','profile-address.js','admin-directory.js','catalog-refresh.js','catalog-more.js','premium.css','premium.js'];
const destination = path.join(__dirname,'dist');
fs.mkdirSync(destination,{recursive:true});
for(const file of files) fs.copyFileSync(path.join(__dirname,file),path.join(destination,file));
fs.cpSync(path.join(__dirname,'assets'),path.join(destination,'assets'),{recursive:true});
console.log('VESTORA tayyor: '+destination);

