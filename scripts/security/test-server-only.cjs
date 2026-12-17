// Node-only test adapter for Next's compiler-provided server-only marker.
const Module = require('node:module');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return request === 'server-only'
    ? require.resolve('next/dist/compiled/server-only/empty')
    : resolve.call(this, request, ...args);
};
