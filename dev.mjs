import {spawn} from 'node:child_process';
import {createServer} from 'vite';
const python=process.env.PYTHON || (process.platform==='win32'?'python':'python3');
const backend=spawn(python,['app.py'],{stdio:'inherit'});
backend.on('error',e=>{console.error('Python startup failed:',e.message);process.exit(1)});
backend.on('exit',code=>process.exit(code||0));
try {const server=await createServer();await server.listen();server.printUrls();for(const sig of ['SIGINT','SIGTERM'])process.on(sig,async()=>{backend.kill();await server.close();process.exit(0)});}catch(e){backend.kill();throw e;}
