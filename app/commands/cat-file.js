const path = require('path');
const fs = require('fs');
const zlib = require('zlib');
class CatFileCommand {
    constructor(flag, commitSHA) {
        this.flag = flag;
        this.commitSHA = commitSHA;

    }
    execute() {
        const flag = this.flag;
        const commitSHA = this.commitSHA;
        switch (flag) {
            case "-p":
                {
                    const folder = commitSHA.slice(0, 2);
                    const fileName = commitSHA.slice(2);
                    const completepath = path.join(process.cwd(),
                        ".git",
                        "objects",
                        folder,
                        fileName
                    );
                    if (!fs.existsSync(completepath)) {
                        throw new Error(`Not a Valid objrect ${commitSHA}`);

                        const fileContent = fs.readFileSync(completepath);
                        const outputBuffer = zlib.inflateSync(fileContent);
                        const outputString = outputBuffer.toString();
                        process.stdout.write(outputString);
                    }
                }
                break;
        }

    }
}
module.exports = CatFileCommand;