const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');

class hashObjectCommand {
    constructor(flag, filepath) {
        this.flag = flag;
        this.filepath = filepath;
    }

    execute() {
        const absPath = path.resolve(this.filepath);

        if (!fs.existsSync(absPath)) {
            throw new Error(`File not found: ${absPath}`);
        }

        const fileContent = fs.readFileSync(absPath);
        const fileLength = fileContent.length;
        const header = `blob ${fileLength}\0`;
        const blob = Buffer.concat([Buffer.from(header), fileContent]);
        const hash = crypto.createHash('sha1').update(blob).digest('hex');

        if (this.flag && this.flag === '-w') {
            const folder = hash.slice(0, 2);
            const fileName = hash.slice(2);
            const completeFolderPath = path.join(process.cwd(), '.git', 'objects', folder);

            if (!fs.existsSync(completeFolderPath)) {
                fs.mkdirSync(completeFolderPath, { recursive: true });
            }

            const compressed = zlib.deflateSync(blob);
            fs.writeFileSync(
                path.join(completeFolderPath, fileName),
                compressed
            );
        }

        process.stdout.write(hash);
    }
}

module.exports = hashObjectCommand;