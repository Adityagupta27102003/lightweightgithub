const fs = require("fs");
const path = require("path");
const GitClient = require("./commands/client.js");
const CatFileCommand = require("./commands/cat-file.js");
const gitClient = new GitClient();
const command = process.argv[2];
const hashObjectCommand = require("./commands/hash-object.js");
const LSTreeCommand = require("./commands/ls-tree.js");
const writeTreeCommand = require("./commands/write-tree.js");
const CommitTreeCommand = require("./commands/commit-tree.js");
switch (command) {
    case "init":
        createGitDirectory();
        break;

    case "cat-file":
        handleCatFileCommand();
        break;
    case "hash-object":
        handleHashObjectCommand();
        break;
    case "ls-tree":
        handleLSTreeCommand();
        break;
    case "write-tree":
        handleWriteTreeCommand();
        break;
    case 'commit-tree':
        handleCommitTreeCommand();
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

    const command = new CatFileCommand(flag, commitSHA);
    gitClient.run(command);
}

function handleHashObjectCommand() {
    let flag = process.argv[3];
    let filepath = process.argv[4];
    if (!filepath) {
        filepath = flag;
        flag = null;
    }
    const command = new hashObjectCommand(flag, filepath);
    gitClient.run(command);
}

function handleLSTreeCommand() {
    let flag = process.argv[3];
    let sha = process.argv[4];
    if (!sha && flag === '-name-only') {
        return;
    }
    if (!sha) {
        sha = flag;
        flag = null;
    }
    const command = new LSTreeCommand(flag, sha);
    gitClient.run(command);
}
function handleWriteTreeCommand() {
  const command = new writeTreeCommand();
  gitClient.run(command);
}
function handleCommitTreeCommand() {
    let sha = process.argv[3];
    const commitSHA=process.argv[5];
    const commitMessage = process.argv[7];
    const command = new CommitTreeCommand(sha, commitSHA, commitMessage);
    gitClient.run(command);
}