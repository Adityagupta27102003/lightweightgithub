const fs = require("fs");
const path = require("path");
const GitClient = require("./commands/client.js");
const CatFileCommand = require("./commands/cat-file.js");
const gitClient = new GitClient();
const command = process.argv[2];

switch (command) {
    case "init":
        createGitDirectory();
        break;

    case "cat-file":
        handleCatFileCommand();
        break;

    default:
        throw new Error(`Unknown command ${command}`);
}

function createGitDirectory() {
    fs.mkdirSync(path.join(process.cwd(), ".git"), { recursive: true });
    fs.mkdirSync(path.join(process.cwd(), ".git", "objects"), { recursive: true });
    fs.mkdirSync(path.join(process.cwd(), ".git", "refs"), { recursive: true });

    fs.writeFileSync(
        path.join(process.cwd(), ".git", "HEAD"),
        "ref: refs/heads/main\n"
    );

    console.log("Initialized git directory");
}

function handleCatFileCommand() {
    const flag = process.argv[3];
    const commitSHA = process.argv[4];
    console.log(flag, commitSHA);
    const command = new CatFileCommand(flag, commitSHA);
    gitClient.run(command);
}