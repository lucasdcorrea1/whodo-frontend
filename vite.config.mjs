// https://github.com/vitejs/vite/discussions/3448
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import jsconfigPaths from 'vite-jsconfig-paths';

// ----------------------------------------------------------------------

export default defineConfig({
  plugins: [react(), jsconfigPaths()],
  // https://github.com/jpuri/react-draft-wysiwyg/issues/1317
  build: {
    outDir: 'dist',  // O diretório onde os arquivos de build serão gerados
    rollupOptions: {
      input: path.resolve(__dirname, 'index.html'),  // Defina o ponto de entrada para o Vite
    },
  },
  base: '/', // accessing env variable is not possible here. So hard coding this.
  define: {
    global: 'window'
  },
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.join(process.cwd(), 'node_modules/$1')
      },
      {
        find: /^src(.+)/,
        replacement: path.join(process.cwd(), 'src/$1')
      },
      // Aliases para corrigir importações do MUI X Date Pickers
      {
        find: '@mui/x-date-pickers/AdapterMoment/index.js',
        replacement: path.resolve(
          __dirname,
          'node_modules/@mui/x-date-pickers/esm/AdapterMoment/index.js'
        ),
      },
      {
        find: '@mui/x-date-pickers/DateTimePicker/index.js',
        replacement: path.resolve(
          __dirname,
          'node_modules/@mui/x-date-pickers/esm/DateTimePicker/index.js'
        ),
      },
      {
        find: '@mui/x-date-pickers/LocalizationProvider/index.js',
        replacement: path.resolve(
          __dirname,
          'node_modules/@mui/x-date-pickers/esm/LocalizationProvider/index.js'
        ),
      },
    ],
  },
  optimizeDeps: {
    include: [
      '@mui/x-date-pickers/AdapterMoment',
      '@mui/x-date-pickers/DateTimePicker',
      '@mui/x-date-pickers/LocalizationProvider',
    ],
  },
  server: {
    // this ensures that the browser opens upon server start
    open: true,
    // this sets a default port to 3000
    port: 3001,
    allowedHosts: [
      'intranet-web-apps-i39i3.ondigitalocean.app'
    ]
  },
  preview: {
    // this ensures that the browser opens upon preview start
    open: true,
    // this sets a default port to 3000
    port: 3001
  }
});
