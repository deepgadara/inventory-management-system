const Service = require('node-windows').Service;
const path = require('path');

// Create a new service object
const svc = new Service({
  name: 'Inventory Management',
  description: 'Inventory Management System',
  script: path.join(__dirname, 'node_modules/next/dist/bin/next'),
  nodeOptions: ['--harmony', '--max_old_space_size=4096'],
  scriptOptions: ['dev'],
  workingDirectory: __dirname,
  allowInteraction: true,
  env: [
    {
      name: "NODE_ENV",
      value: "development"
    }
  ]
});

// Listen for the install events
svc.on('install', function() {
  svc.start();
  console.log('Service installed successfully');
});

svc.on('uninstall', function() {
  console.log('Service uninstalled successfully');
});

// Install the service
svc.install(); 