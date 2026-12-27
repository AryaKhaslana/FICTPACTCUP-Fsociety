const fs = require('fs');
const path = require('path');

try {
  const engineDir = path.resolve(__dirname, '../node_modules/@prisma/engines');
  const clientDir = path.resolve(__dirname, '../node_modules/.prisma/client');

  const debianQueryEngine = path.join(engineDir, 'libquery_engine-debian-openssl-3.0.x.so.node');
  const debianSchemaEngine = path.join(engineDir, 'schema-engine-debian-openssl-3.0.x');

  const nixosQueryEngine = path.join(engineDir, 'libquery_engine-linux-nixos.so.node');
  const nixosSchemaEngine = path.join(engineDir, 'schema-engine-linux-nixos');
  const clientNixosQueryEngine = path.join(clientDir, 'libquery_engine-linux-nixos.so.node');

  if (fs.existsSync(debianQueryEngine) && !fs.existsSync(nixosQueryEngine)) {
    fs.symlinkSync(debianQueryEngine, nixosQueryEngine);
    console.log('[prepare-engines] Created engine symlink:', nixosQueryEngine);
  }
  if (fs.existsSync(debianSchemaEngine) && !fs.existsSync(nixosSchemaEngine)) {
    fs.symlinkSync(debianSchemaEngine, nixosSchemaEngine);
    console.log('[prepare-engines] Created schema engine symlink:', nixosSchemaEngine);
  }
  if (fs.existsSync(debianQueryEngine) && fs.existsSync(clientDir) && !fs.existsSync(clientNixosQueryEngine)) {
    fs.symlinkSync(debianQueryEngine, clientNixosQueryEngine);
    console.log('[prepare-engines] Created client engine symlink:', clientNixosQueryEngine);
  }
} catch (err) {
  // Ignored if directories don't exist yet
}
