const fs = require('node:fs/promises');

async function getStoredCollect() {
    try {
        const data = await fs.readFile('collect.json', 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return {}; // Return an empty object if the file doesn't exist or is empty
    }
}

function storeCollect(collectName, collectData) {
    return fs.writeFile('collect.json', JSON.stringify({ [collectName]: collectData || [] }, null, 2));
}


exports.getStoredCollect = getStoredCollect;
exports.storeCollect = storeCollect;