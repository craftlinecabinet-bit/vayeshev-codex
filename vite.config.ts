import {defineConfig} from 'vite';
export default defineConfig({base:'./',build:{rollupOptions:{input:{main:'index.html',soundTest:'sound-test.html',lein:'lein.html'}}}});
