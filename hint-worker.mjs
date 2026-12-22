import {solve} from './engine.mjs';self.onmessage=e=>{let path=solve(e.data.state,120000);self.postMessage({move:path?.[0]||null});};
