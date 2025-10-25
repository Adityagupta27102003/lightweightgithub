const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');
function writeFileBlob(currentPath){
    const contents=fs.readFileSync(currentPath);
    const fileLength=contents.length;
    const header=`blob ${fileLength}\0`;
    const blob=Buffer.concat([Buffer.from(header), contents]);
    const hash=crypto.createHash('sha1').update(blob).digest('hex');
    const folder=hash.slice(0,2);
    const completeFolderPath=path.join(process.cwd(),'.git','objects',folder);
    if(!fs.existsSync(completeFolderPath)){
        fs.mkdirSync(completeFolderPath, { recursive: true });
    }
    const compressed=zlib.deflateSync(blob);
    fs.writeFileSync(path.join(completeFolderPath,hash.slice(2)), compressed);
    return hash
}
class WriteTreeCommand{
constructor(){

}
execute() {
    //RECURSIVE READ ALL THE FILES AND DIR
      function  recursiveCreateTree(basePath){
       const dirContents=fs.readdirSync(basePath);
       const result=[];
       for(const dirContent of dirContents){
        if(dirContent==='.git') continue; //SKIP .git FOLDER
       }
       const currentPath=path.join(basePath,dirContent);
       const stats=fs.statSync(currentPath);
       if(stats.isDirectory()){
       const sha=recursiveCreateTree(currentPath);
       if(sha){
        result.push({
          mode:"40000",
          basename:path.basename(currentPath),
          sha,
        });
       }
      }
      else if(stats.isFile()){
        //CREATE HASH OBJECT FOR THE FILE
        //WRITE THE HASH OBJECT TO .git/objects
        //WRITE THE ENTRY TO TREE
        // const hashObjectCommand = require("./hash-object.js");
        // const command = new hashObjectCommand(null, currentPath);
        // command.execute();
     const sha=writeFileBlob(currentPath);
     result.push({
          mode:"100644",
          basename:path.basename(currentPath),
          sha,
        });
       }
       if(dirContents.length===0||result.length===0){
        return null; //NO FILES OR DIRS
       }
       const treeData=result.reduce((acc,current)=>{
         const {mode, basename, sha} = current;
         return Buffer.concat([acc,Buffer.from(`${mode} ${basename}\0`),Buffer.from(sha)]);
       },Buffer.alloc(0));
       const tree=Buffer.concat([
         Buffer.from(`tree ${treeData.length}\0`),treeData
       ]);
       const hash=crypto.createHash('sha1').update(tree).digest('hex');
     
       const folder=hash.slice(0,2);
       const file=hash.slice(2);
         const treeFolderPath=path.join(process.cwd(),'.git','objects');
       if(!fs.existsSync(completeFolderPath)) fs.mkdirSync(treeFolderPath );
       const compressed=zlib.deflateSync(tree);
       fs.writeFileSync(path.join(treeFolderPath,folder,file), compressed);
       return hash;
      }
     const sha= recursiveCreateTree(process.cwd());
     process.stdout.write(sha );
    //IF THE ITEM IS DIR DO IT AGAIN FOR INNER DIR
    // IF FILE CREATE WRITE HASH AND FILE TO OBJECCTS AND WRITE THE ENTRY TO TREE
}
}
module.exports = WriteTreeCommand;