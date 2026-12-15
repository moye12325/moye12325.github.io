'use strict';
// Redefine starts a background version check on `ready`. Its non-2xx
// response can hold the CLI open long after all Hexo work is finished.
const https = require('node:https');
const Hexo = require('hexo');
const command = process.argv[2];
if (!['clean', 'generate'].includes(command)) throw Error('Expected clean or generate');
const hexo = new Hexo(process.cwd(), {_: [command]});
async function run() {
  await hexo.init();
  try {
    await hexo.call(command, { bail:true });
  } finally {
    await hexo.exit();
  }
}
run().catch(error => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => https.globalAgent.destroy());
