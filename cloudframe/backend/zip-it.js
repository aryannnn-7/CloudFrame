const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

async function createZip(name, sourceDir) {
    const output = fs.createWriteStream(path.join(__dirname, `${name}.zip`));
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => console.log(`${name}.zip created (${archive.pointer()} bytes)`));
    archive.on('error', (err) => { throw err; });

    archive.pipe(output);
    
    // Add index.js from the source directory
    archive.file(path.join(sourceDir, 'index.js'), { name: 'index.js' });
    
    // Add node_modules from the source directory
    archive.directory(path.join(sourceDir, 'node_modules'), 'node_modules');

    await archive.finalize();
}

(async () => {
    try {
        await createZip('processor', path.join(__dirname, 'processor'));
        await createZip('presigner', path.join(__dirname, 'presigner'));
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
})();
