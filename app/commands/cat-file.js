const path = require('path');
const fs = require('fs');
const zlib = require('zlib');

class CatFileCommand {
    constructor(flag, commitSHA) {
        this.flag = flag;
        this.commitSHA = commitSHA;
    }

    execute() {
        if (this.flag !== "-p") {
            throw new Error(`Unsupported flag ${this.flag}`);
        }

        const folder = this.commitSHA.slice(0, 2);
        const fileName = this.commitSHA.slice(2);
        const objectPath = path.join(
            process.cwd(),
            "test-dir",
            "objects",
            folder,
            fileName
        );

        if (!fs.existsSync(objectPath)) {
            throw new Error(`Not a valid object ${this.commitSHA}`);
        }

        const compressed = fs.readFileSync(objectPath);
        const decompressed = zlib.inflateSync(compressed);
        const content = decompressed.toString().split("\x00")[1];

        // ✅ This is the only output
        process.stdout.write(content);
    }
}

module.exports = CatFileCommand;