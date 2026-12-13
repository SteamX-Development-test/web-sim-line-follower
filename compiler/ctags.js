// This code implements the `-sMODULARIZE` settings by taking the generated
// JS program code (INNER_JS_CODE) and wrapping it in a factory function.

// Single threaded MINIMAL_RUNTIME programs do not need access to
// document.currentScript, so a simple export declaration is enough.
var Module = (() => {
  // When MODULARIZE this JS may be executed later,
  // after document.currentScript is gone, so we save it.
  // In EXPORT_ES6 mode we can just use 'import.meta.url'.
  var _scriptName = globalThis.document?.currentScript?.src;
  return async function(moduleArg = {}) {
    var moduleRtn;

// include: shell.js
// include: minimum_runtime_check.js
(function() {
  // "30.0.0" -> 300000
  function humanReadableVersionToPacked(str) {
    str = str.split('-')[0]; // Remove any trailing part from e.g. "12.53.3-alpha"
    var vers = str.split('.').slice(0, 3);
    while(vers.length < 3) vers.push('00');
    vers = vers.map((n, i, arr) => n.padStart(2, '0'));
    return vers.join('');
  }
  // 300000 -> "30.0.0"
  var packedVersionToHumanReadable = n => [n / 10000 | 0, (n / 100 | 0) % 100, n % 100].join('.');

  var TARGET_NOT_SUPPORTED = 2147483647;

  // Note: We use a typeof check here instead of optional chaining using
  // globalThis because older browsers might not have globalThis defined.
  var currentNodeVersion = typeof process !== 'undefined' && process.versions?.node ? humanReadableVersionToPacked(process.versions.node) : TARGET_NOT_SUPPORTED;
  if (currentNodeVersion < 160000) {
    throw new Error(`This emscripten-generated code requires node v${ packedVersionToHumanReadable(160000) } (detected v${packedVersionToHumanReadable(currentNodeVersion)})`);
  }

  var userAgent = typeof navigator !== 'undefined' && navigator.userAgent;
  if (!userAgent) {
    return;
  }

  var currentSafariVersion = userAgent.includes("Safari/") && !userAgent.includes("Chrome/") && userAgent.match(/Version\/(\d+\.?\d*\.?\d*)/) ? humanReadableVersionToPacked(userAgent.match(/Version\/(\d+\.?\d*\.?\d*)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentSafariVersion < 150000) {
    throw new Error(`This emscripten-generated code requires Safari v${ packedVersionToHumanReadable(150000) } (detected v${currentSafariVersion})`);
  }

  var currentFirefoxVersion = userAgent.match(/Firefox\/(\d+(?:\.\d+)?)/) ? parseFloat(userAgent.match(/Firefox\/(\d+(?:\.\d+)?)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentFirefoxVersion < 79) {
    throw new Error(`This emscripten-generated code requires Firefox v79 (detected v${currentFirefoxVersion})`);
  }

  var currentChromeVersion = userAgent.match(/Chrome\/(\d+(?:\.\d+)?)/) ? parseFloat(userAgent.match(/Chrome\/(\d+(?:\.\d+)?)/)[1]) : TARGET_NOT_SUPPORTED;
  if (currentChromeVersion < 85) {
    throw new Error(`This emscripten-generated code requires Chrome v85 (detected v${currentChromeVersion})`);
  }
})();

// end include: minimum_runtime_check.js
// The Module object: Our interface to the outside world. We import
// and export values on it. There are various ways Module can be used:
// 1. Not defined. We create it here
// 2. A function parameter, function(moduleArg) => Promise<Module>
// 3. pre-run appended it, var Module = {}; ..generated code..
// 4. External script tag defines var Module.
// We need to check if Module already exists (e.g. case 3 above).
// Substitution will be replaced with actual code on later stage of the build,
// this way Closure Compiler will not mangle it (e.g. case 4. above).
// Note that if you want to run closure, and also to use Module
// after the generated code, you will need to define   var Module = {};
// before the code. Then that object will be used in the code, and you
// can continue to use Module afterwards as well.
var Module = moduleArg;

// Determine the runtime environment we are in. You can customize this by
// setting the ENVIRONMENT setting at compile time (see settings.js).

// Attempt to auto-detect the environment
var ENVIRONMENT_IS_WEB = !!globalThis.window;
var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;
// N.b. Electron.js environment is simultaneously a NODE-environment, but
// also a web environment.
var ENVIRONMENT_IS_NODE = globalThis.process?.versions?.node && globalThis.process?.type != 'renderer';
var ENVIRONMENT_IS_SHELL = !ENVIRONMENT_IS_WEB && !ENVIRONMENT_IS_NODE && !ENVIRONMENT_IS_WORKER;

// --pre-jses are emitted after the Module integration code, so that they can
// refer to Module (if they choose; they can also define Module)


var arguments_ = [];
var thisProgram = './this.program';
var quit_ = (status, toThrow) => {
  throw toThrow;
};

if (typeof __filename != 'undefined') { // Node
  _scriptName = __filename;
} else
if (ENVIRONMENT_IS_WORKER) {
  _scriptName = self.location.href;
}

// `/` should be present at the end if `scriptDirectory` is not empty
var scriptDirectory = '';
function locateFile(path) {
  if (Module['locateFile']) {
    return Module['locateFile'](path, scriptDirectory);
  }
  return scriptDirectory + path;
}

// Hooks that are implemented differently in different runtime environments.
var readAsync, readBinary;

if (ENVIRONMENT_IS_NODE) {
  const isNode = globalThis.process?.versions?.node && globalThis.process?.type != 'renderer';
  if (!isNode) throw new Error('not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)');

  // These modules will usually be used on Node.js. Load them eagerly to avoid
  // the complexity of lazy-loading.
  var fs = require('fs');

  scriptDirectory = __dirname + '/';

// include: node_shell_read.js
readBinary = (filename) => {
  // We need to re-wrap `file://` strings to URLs.
  filename = isFileURI(filename) ? new URL(filename) : filename;
  var ret = fs.readFileSync(filename);
  assert(Buffer.isBuffer(ret));
  return ret;
};

readAsync = async (filename, binary = true) => {
  // See the comment in the `readBinary` function.
  filename = isFileURI(filename) ? new URL(filename) : filename;
  var ret = fs.readFileSync(filename, binary ? undefined : 'utf8');
  assert(binary ? Buffer.isBuffer(ret) : typeof ret == 'string');
  return ret;
};
// end include: node_shell_read.js
  if (process.argv.length > 1) {
    thisProgram = process.argv[1].replace(/\\/g, '/');
  }

  arguments_ = process.argv.slice(2);

  quit_ = (status, toThrow) => {
    process.exitCode = status;
    throw toThrow;
  };

} else
if (ENVIRONMENT_IS_SHELL) {

} else

// Note that this includes Node.js workers when relevant (pthreads is enabled).
// Node.js workers are detected as a combination of ENVIRONMENT_IS_WORKER and
// ENVIRONMENT_IS_NODE.
if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
  try {
    scriptDirectory = new URL('.', _scriptName).href; // includes trailing slash
  } catch {
    // Must be a `blob:` or `data:` URL (e.g. `blob:http://site.com/etc/etc`), we cannot
    // infer anything from them.
  }

  if (!(globalThis.window || globalThis.WorkerGlobalScope)) throw new Error('not compiled for this environment (did you build to HTML and try to run it not on the web, or set ENVIRONMENT to something - like node - and run it someplace else - like on the web?)');

  {
// include: web_or_worker_shell_read.js
if (ENVIRONMENT_IS_WORKER) {
    readBinary = (url) => {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', url, false);
      xhr.responseType = 'arraybuffer';
      xhr.send(null);
      return new Uint8Array(/** @type{!ArrayBuffer} */(xhr.response));
    };
  }

  readAsync = async (url) => {
    // Fetch has some additional restrictions over XHR, like it can't be used on a file:// url.
    // See https://github.com/github/fetch/pull/92#issuecomment-140665932
    // Cordova or Electron apps are typically loaded from a file:// url.
    // So use XHR on webview if URL is a file URL.
    if (isFileURI(url)) {
      return new Promise((resolve, reject) => {
        var xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.responseType = 'arraybuffer';
        xhr.onload = () => {
          if (xhr.status == 200 || (xhr.status == 0 && xhr.response)) { // file URLs can return 0
            resolve(xhr.response);
            return;
          }
          reject(xhr.status);
        };
        xhr.onerror = reject;
        xhr.send(null);
      });
    }
    var response = await fetch(url, { credentials: 'same-origin' });
    if (response.ok) {
      return response.arrayBuffer();
    }
    throw new Error(response.status + ' : ' + response.url);
  };
// end include: web_or_worker_shell_read.js
  }
} else
{
  throw new Error('environment detection error');
}

var out = console.log.bind(console);
var err = console.error.bind(console);

var IDBFS = 'IDBFS is no longer included by default; build with -lidbfs.js';
var PROXYFS = 'PROXYFS is no longer included by default; build with -lproxyfs.js';
var WORKERFS = 'WORKERFS is no longer included by default; build with -lworkerfs.js';
var FETCHFS = 'FETCHFS is no longer included by default; build with -lfetchfs.js';
var ICASEFS = 'ICASEFS is no longer included by default; build with -licasefs.js';
var JSFILEFS = 'JSFILEFS is no longer included by default; build with -ljsfilefs.js';
var OPFS = 'OPFS is no longer included by default; build with -lopfs.js';

var NODEFS = 'NODEFS is no longer included by default; build with -lnodefs.js';

// perform assertions in shell.js after we set up out() and err(), as otherwise
// if an assertion fails it cannot print the message

assert(!ENVIRONMENT_IS_SHELL, 'shell environment detected but not enabled at build time.  Add `shell` to `-sENVIRONMENT` to enable.');

// end include: shell.js

// include: preamble.js
// === Preamble library stuff ===

// Documentation for the public APIs defined in this file must be updated in:
//    site/source/docs/api_reference/preamble.js.rst
// A prebuilt local version of the documentation is available at:
//    site/build/text/docs/api_reference/preamble.js.txt
// You can also build docs locally as HTML or other formats in site/
// An online HTML version (which may be of a different version of Emscripten)
//    is up at http://kripken.github.io/emscripten-site/docs/api_reference/preamble.js.html

var wasmBinary;

if (!globalThis.WebAssembly) {
  err('no native wasm support detected');
}

// Wasm globals

//========================================
// Runtime essentials
//========================================

// whether we are quitting the application. no code should run after this.
// set in exit() and abort()
var ABORT = false;

// set by exit() and abort().  Passed to 'onExit' handler.
// NOTE: This is also used as the process return code code in shell environments
// but only when noExitRuntime is false.
var EXITSTATUS;

// In STRICT mode, we only define assert() when ASSERTIONS is set.  i.e. we
// don't define it at all in release modes.  This matches the behaviour of
// MINIMAL_RUNTIME.
// TODO(sbc): Make this the default even without STRICT enabled.
/** @type {function(*, string=)} */
function assert(condition, text) {
  if (!condition) {
    abort('Assertion failed' + (text ? ': ' + text : ''));
  }
}

// We used to include malloc/free by default in the past. Show a helpful error in
// builds with assertions.
function _malloc() {
  abort('malloc() called but not included in the build - add `_malloc` to EXPORTED_FUNCTIONS');
}
function _free() {
  // Show a helpful error since we used to include free by default in the past.
  abort('free() called but not included in the build - add `_free` to EXPORTED_FUNCTIONS');
}

/**
 * Indicates whether filename is delivered via file protocol (as opposed to http/https)
 * @noinline
 */
var isFileURI = (filename) => filename.startsWith('file://');

// include: runtime_common.js
// include: runtime_stack_check.js
// Initializes the stack cookie. Called at the startup of main and at the startup of each thread in pthreads mode.
function writeStackCookie() {
  var max = _emscripten_stack_get_end();
  assert((max & 3) == 0);
  // If the stack ends at address zero we write our cookies 4 bytes into the
  // stack.  This prevents interference with SAFE_HEAP and ASAN which also
  // monitor writes to address zero.
  if (max == 0) {
    max += 4;
  }
  // The stack grow downwards towards _emscripten_stack_get_end.
  // We write cookies to the final two words in the stack and detect if they are
  // ever overwritten.
  HEAPU32[((max)>>2)] = 0x02135467;
  HEAPU32[(((max)+(4))>>2)] = 0x89BACDFE;
  // Also test the global address 0 for integrity.
  HEAPU32[((0)>>2)] = 1668509029;
}

function checkStackCookie() {
  if (ABORT) return;
  var max = _emscripten_stack_get_end();
  // See writeStackCookie().
  if (max == 0) {
    max += 4;
  }
  var cookie1 = HEAPU32[((max)>>2)];
  var cookie2 = HEAPU32[(((max)+(4))>>2)];
  if (cookie1 != 0x02135467 || cookie2 != 0x89BACDFE) {
    abort(`Stack overflow! Stack cookie has been overwritten at ${ptrToString(max)}, expected hex dwords 0x89BACDFE and 0x2135467, but received ${ptrToString(cookie2)} ${ptrToString(cookie1)}`);
  }
  // Also test the global address 0 for integrity.
  if (HEAPU32[((0)>>2)] != 0x63736d65 /* 'emsc' */) {
    abort('Runtime error: The application has corrupted its heap memory area (address zero)!');
  }
}
// end include: runtime_stack_check.js
// include: runtime_exceptions.js
// end include: runtime_exceptions.js
// include: runtime_debug.js
var runtimeDebug = true; // Switch to false at runtime to disable logging at the right times

// Used by XXXXX_DEBUG settings to output debug messages.
function dbg(...args) {
  if (!runtimeDebug && typeof runtimeDebug != 'undefined') return;
  // TODO(sbc): Make this configurable somehow.  Its not always convenient for
  // logging to show up as warnings.
  console.warn(...args);
}

// Endianness check
(() => {
  var h16 = new Int16Array(1);
  var h8 = new Int8Array(h16.buffer);
  h16[0] = 0x6373;
  if (h8[0] !== 0x73 || h8[1] !== 0x63) abort('Runtime error: expected the system to be little-endian! (Run with -sSUPPORT_BIG_ENDIAN to bypass)');
})();

function consumedModuleProp(prop) {
  if (!Object.getOwnPropertyDescriptor(Module, prop)) {
    Object.defineProperty(Module, prop, {
      configurable: true,
      set() {
        abort(`Attempt to set \`Module.${prop}\` after it has already been processed.  This can happen, for example, when code is injected via '--post-js' rather than '--pre-js'`);

      }
    });
  }
}

function makeInvalidEarlyAccess(name) {
  return () => assert(false, `call to '${name}' via reference taken before Wasm module initialization`);

}

function ignoredModuleProp(prop) {
  if (Object.getOwnPropertyDescriptor(Module, prop)) {
    abort(`\`Module.${prop}\` was supplied but \`${prop}\` not included in INCOMING_MODULE_JS_API`);
  }
}

// forcing the filesystem exports a few things by default
function isExportedByForceFilesystem(name) {
  return name === 'FS_createPath' ||
         name === 'FS_createDataFile' ||
         name === 'FS_createPreloadedFile' ||
         name === 'FS_preloadFile' ||
         name === 'FS_unlink' ||
         name === 'addRunDependency' ||
         // The old FS has some functionality that WasmFS lacks.
         name === 'FS_createLazyFile' ||
         name === 'FS_createDevice' ||
         name === 'removeRunDependency';
}

function missingLibrarySymbol(sym) {

  // Any symbol that is not included from the JS library is also (by definition)
  // not exported on the Module object.
  unexportedRuntimeSymbol(sym);
}

function unexportedRuntimeSymbol(sym) {
  if (!Object.getOwnPropertyDescriptor(Module, sym)) {
    Object.defineProperty(Module, sym, {
      configurable: true,
      get() {
        var msg = `'${sym}' was not exported. add it to EXPORTED_RUNTIME_METHODS (see the Emscripten FAQ)`;
        if (isExportedByForceFilesystem(sym)) {
          msg += '. Alternatively, forcing filesystem support (-sFORCE_FILESYSTEM) can export this for you';
        }
        abort(msg);
      },
    });
  }
}

// end include: runtime_debug.js
// include: binaryDecode.js
// Prevent Closure from minifying the binaryDecode() function, or otherwise
// Closure may analyze through the WASM_BINARY_DATA placeholder string into this
// function, leading into incorrect results.
/** @noinline */
function binaryDecode(bin) {
  for (var i = 0, l = bin.length, o = new Uint8Array(l), c; i < l; ++i) {
    c = bin.charCodeAt(i);
    o[i] = ~c >> 8 & c; // Recover the null byte in a manner that is compatible with https://crbug.com/453961758
  }
  return o;
}
// end include: binaryDecode.js
var readyPromiseResolve, readyPromiseReject;

// Memory management
var
/** @type {!Int8Array} */
  HEAP8,
/** @type {!Uint8Array} */
  HEAPU8,
/** @type {!Int16Array} */
  HEAP16,
/** @type {!Uint16Array} */
  HEAPU16,
/** @type {!Int32Array} */
  HEAP32,
/** @type {!Uint32Array} */
  HEAPU32,
/** @type {!Float32Array} */
  HEAPF32,
/** @type {!Float64Array} */
  HEAPF64;

// BigInt64Array type is not correctly defined in closure
var
/** not-@type {!BigInt64Array} */
  HEAP64,
/* BigUint64Array type is not correctly defined in closure
/** not-@type {!BigUint64Array} */
  HEAPU64;

var runtimeInitialized = false;



function updateMemoryViews() {
  var b = wasmMemory.buffer;
  HEAP8 = new Int8Array(b);
  HEAP16 = new Int16Array(b);
  HEAPU8 = new Uint8Array(b);
  HEAPU16 = new Uint16Array(b);
  HEAP32 = new Int32Array(b);
  HEAPU32 = new Uint32Array(b);
  HEAPF32 = new Float32Array(b);
  HEAPF64 = new Float64Array(b);
  HEAP64 = new BigInt64Array(b);
  HEAPU64 = new BigUint64Array(b);
}

// include: memoryprofiler.js
// end include: memoryprofiler.js
// end include: runtime_common.js
assert(globalThis.Int32Array && globalThis.Float64Array && Int32Array.prototype.subarray && Int32Array.prototype.set,
       'JS engine does not provide full typed array support');

function preRun() {
  if (Module['preRun']) {
    if (typeof Module['preRun'] == 'function') Module['preRun'] = [Module['preRun']];
    while (Module['preRun'].length) {
      addOnPreRun(Module['preRun'].shift());
    }
  }
  consumedModuleProp('preRun');
  // Begin ATPRERUNS hooks
  callRuntimeCallbacks(onPreRuns);
  // End ATPRERUNS hooks
}

function initRuntime() {
  assert(!runtimeInitialized);
  runtimeInitialized = true;

  checkStackCookie();

  // Begin ATINITS hooks
  if (!Module['noFSInit'] && !FS.initialized) FS.init();
TTY.init();
  // End ATINITS hooks

  wasmExports['__wasm_call_ctors']();

  // Begin ATPOSTCTORS hooks
  FS.ignorePermissions = false;
  // End ATPOSTCTORS hooks
}

function preMain() {
  checkStackCookie();
  // No ATMAINS hooks
}

function postRun() {
  checkStackCookie();
   // PThreads reuse the runtime from the main thread.

  if (Module['postRun']) {
    if (typeof Module['postRun'] == 'function') Module['postRun'] = [Module['postRun']];
    while (Module['postRun'].length) {
      addOnPostRun(Module['postRun'].shift());
    }
  }
  consumedModuleProp('postRun');

  // Begin ATPOSTRUNS hooks
  callRuntimeCallbacks(onPostRuns);
  // End ATPOSTRUNS hooks
}

/** @param {string|number=} what */
function abort(what) {
  Module['onAbort']?.(what);

  what = 'Aborted(' + what + ')';
  // TODO(sbc): Should we remove printing and leave it up to whoever
  // catches the exception?
  err(what);

  ABORT = true;

  // Use a wasm runtime error, because a JS error might be seen as a foreign
  // exception, which means we'd run destructors on it. We need the error to
  // simply make the program stop.
  // FIXME This approach does not work in Wasm EH because it currently does not assume
  // all RuntimeErrors are from traps; it decides whether a RuntimeError is from
  // a trap or not based on a hidden field within the object. So at the moment
  // we don't have a way of throwing a wasm trap from JS. TODO Make a JS API that
  // allows this in the wasm spec.

  // Suppress closure compiler warning here. Closure compiler's builtin extern
  // definition for WebAssembly.RuntimeError claims it takes no arguments even
  // though it can.
  // TODO(https://github.com/google/closure-compiler/pull/3913): Remove if/when upstream closure gets fixed.
  /** @suppress {checkTypes} */
  var e = new WebAssembly.RuntimeError(what);

  readyPromiseReject?.(e);
  // Throw the error whether or not MODULARIZE is set because abort is used
  // in code paths apart from instantiation where an exception is expected
  // to be thrown when abort is called.
  throw e;
}

function createExportWrapper(name, nargs) {
  return (...args) => {
    assert(runtimeInitialized, `native function \`${name}\` called before runtime initialization`);
    var f = wasmExports[name];
    assert(f, `exported native function \`${name}\` not found`);
    // Only assert for too many arguments. Too few can be valid since the missing arguments will be zero filled.
    assert(args.length <= nargs, `native function \`${name}\` called with ${args.length} args but expects ${nargs}`);
    return f(...args);
  };
}

var wasmBinaryFile;

function findWasmBinary() {
  return binaryDecode(' asm   \'` ` ` `  ```~~``|` ` ``~`~`~` ``~` ` `||``~`~`|~`~ `~~~~ `~~ `~~`~~ ` `~`~~`~ `~~~~`| `} `~~|`~~}ìenv\ninvoke_vii 	envinvoke_i envinvoke_v env	invoke_vi  env	invoke_ii env\ninvoke_iii envexit envinvoke_viii \nenv__syscall_fcntl64 env__syscall_ioctl wasi_snapshot_preview1fd_close wasi_snapshot_preview1fd_read wasi_snapshot_preview1fd_write wasi_snapshot_preview1clock_time_get env__syscall_openat env__syscall_getcwd wasi_snapshot_preview1environ_sizes_get wasi_snapshot_preview1environ_get wasi_snapshot_preview1fd_seek \renv__syscall_fstat64 env__syscall_stat64 env__syscall_newfstatat env__syscall_lstat64 env__syscall_getdents64 env__syscall_unlinkat env__syscall_rmdir env__syscall_truncate64 env	_abort_js envemscripten_resize_heap env_emscripten_throw_longjmp        \n         		                  	  		          	\n                                  	      	            	     	 	   	\n	\n \n ! "" 	 #$  %&pÙÙAA A A ·memory __wasm_call_ctors __indirect_function_table __main_argc_argv úfflush ¯strerror °emscripten_stack_get_end emscripten_stack_get_base setThrew emscripten_stack_init emscripten_stack_get_free _emscripten_stack_restore  _emscripten_stack_alloc ¡emscripten_stack_get_current ¢	 AØ)+,1358<=Å>?¬ÆBDFHjlnopqrstuv§wÖÚ¥¦§¨©ª«¬­®¯°±²ÑÓÔÕÖ×ØÙëö ¡¢¤¥¦£§¨©ÞËÉÌÍÎÏÐÁÔÕðÖ×ØÙÚÛÜÝ(*0247;ACikm¤ÐEÒêõøûýÿ¬°³µ·ÀçêGóùùüþ­±´¶¸½¾ÁÂÃÄÅÆÇèëìíîïðôõö÷çßøáúûüýþÿ¡¢ ¥¦ÕÖÛô\n³Ø\r ßCA "  6   6 A6  B 7   6   Aj  6 Õ ( !@@@  (\r @ "Aj! -  " ÀArj!  A F\r  AzK\r   \rA ! ! !@@ -  " E\r  A\nF\r Aj! @@  G\r A !  k" Aj  (   µ "  jA :   -  ! @@  AÿqAvj  Aj! Aj Aj - A\nF! !@@@  AÿqA F\r  ÀArjAzK\r - !  Aj"!  \r  !  k" Aj    µ "  jA :    6  ;A "A 6 B 7   6   6 A6    ( 6 á  (!  ® !@@@  E\r  \r !  ² !@@@@  ( !@@@@ Avj  AF\r@ Aj  (G\r      ( !  ( j :   E\r    ( Aj"6   ( jA :   \r ² !  \rA ! A\rG\r  ² "A\nF\r   É @  ( "Aj  (G\r      ( !  ( jA :       ( Aj   (­ ! \r ! A !@ ² "AwjAI\r  A F\r  AF\r @@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :  @@ ² "Awj"AK\r A tAq\r AG\r@  ( "Aj  (G\r      ( !  ( jA :    ( Aj   (­ !    A =A "B 7 B7 A6    6    ¢ 6    (   (E@@@@  ( Aj @  ("E\r       (6      Aj  6    ("Aj6   (6@  ("E\r         (¢ 6@@  ( AG\r   ("E\r     B 7  B 7  B 7    /AÃ à " A6   A 6  A 6  :   AÛå AÑ A A î   A³å AÑ Aÿ A î PAÙ© à " A 6  AÀ 6  A  6  A6  AÐÉ 6  A 6  ±# Ak" $  ! !@ "E\r A !@@@@@ -  "\r A !A !A !AÇÉ  A÷ A G! A/F\rA !AA  - AÿqA*F"!  j!@@@ \r  E\r -  !@@ AÿqA*G\r  - A/G\r  Aj!A! - ! Aj! \r A ! \r @@ -  "A#F\r  A G ArjAÿqAûIq!	@@ Aÿq"AwjAI\r  A G\r - ! Aj!  Aj! !@@ - "­ \r  !@@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj"! ­ \r @ ( "Aj (G\r    ( ! ( jA :  @ (AÕ´ « \r @@@ -  "AwjAI\r  A G\r Aj!   @ -  "­ E\r @@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj! ­ \r @ ( "Aj (G\r    ( ! ( jA :   AÐÉ A ß     ® !@ ( E\r A 	 -  A:F"!	  j!@@ -  "Awj"AK\r A tAq\r \r@@@ Aÿq"AwjAI\r  A G\r - ! Aj!   @@ ( "Aj! (!@ -  "Awj"\nAK\r A \ntAq\r E\r@  G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   Aj! @  G\r    ( ! ( jA :  @ ( "\r @@@ -  "AwjAI\r  A G\r Aj!   ®  ( E\r   Aj¯ !@@  (E\r  AG\r@@ ( "E\r  ("-  Ä AÄ G\r @@ A~j  - A.G\r - A.F\r 	E\r   Aj¯   (\rA! E\rA ! AÐÉ  ß  "\r       Aj$ HA   6Àç A ! @  At"(à A (Àç  (ä å   Aj" AG\r 0 @  \r A @  á E\r AAøË   A÷ A G  @  -  "AÿqE\r @ A rAjAÿqAåK\r  Aÿq"Aß F\r  A$G\r@@ Aÿq­ \r   !@@ ( "Aj (G\r    ( !  -  ! ( j :  @  -  E\r   ( Aj"6  ( jA :    - !  Aj"!  ­ \r @ ( " Aj (G\r    ( !  (  jA :     ] "    (A (Àç ç !   A!   AG6 @  AF\r   AtAä j( ! :AØ¢ à " A 6  Aà 6  A6  AÊ 6    ! @ "E\r @@ -  "E\r @@@@@@ Aÿq"AwjAI\r  ! A`j  - ! Aj!@ Aj! - "E\r ! A"G\r  A\'F\r@@ AÅ¼ A² \r  Aj!@ - "AwjAI\r  A F\r  !@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  Aé§ A² E\r ! A¨Á A² \r@ AÖ A² \r  Aj!@ - "AwjAI\r  A F\r  !@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  Aé§ A² E\r ! A¨Á A² \r@@@@@@ AøÀ A² \r  Aj!@ - "AwjAI\r  A F\r  !@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  Aé§ A² \r Aj!@@ -  "AwjAI\r  A F\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :   Aj! @@ AÊ± A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  Aé§ A² \r Aj!@@ -  "AwjAI\r  A F\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :   Aj! @ Aé§ A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :  @ A¨Á A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :  @ Aé© A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :  @ AÇ A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :    AÊ Aß    @ A» A² \r  Aj!@ - "AwjAI\r  A F\r  !	@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :    AÊ A ß      A Gj!@ A¨Á A² E\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :   Aj!@@ -  "AwjAI\r  A F\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :   Aj!  A¨Á A² E\r á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :    AÊ Aß     Aj!@@ -  "AwjAI\r  A F\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :   Aj!   AÊ Aß      AÊ Aß     -  ! Aÿq\r  "\r    :Aç¬ à " A 6  Að 6  A6  AàÊ 6  ¸ ! @ "E\r @@ Aé§ A³ \r @ - "AwjAI\r  A G\r Aj!@@ Aÿq"AwjAI\r  A F\r  á !@@ Aß F\r  ! E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :  @@ -  "AwjAI\r  A F\r @ A(G\r   AàÊ A ß     Aj!  - ! Aj!  "\r    :AêÀ à " A 6  AðÊ 6  A6  AË 6  ¥	A° ! @@@A (Ø (¦ "-  "Að F\r  Aâ G\r - Aâ G\rA ! - Aâ G\rAÐ !A°   - ! @ "E\r @ "Aj! -  "ÀArj! A F\r  AzK\r @ E\r   !@  ( "E\r @A !@@ ± "E\r @  j,  Ã   j,  G\r Aj" G\r  !@ (A H\r   j!A !@  ¶ !  (H! Aj! \r  AË  (ß    (! Aj! \r @@ -  Aâ G\r  - Aâ G\r  - \r  -  A.G\r  "¶   ± j!@ Aj"-  "ÀArj! A F\r  AzK\r  A:G\r "   k  AË Aß    "\r @  "Aj!  ,  "Arj! A F\r  AzK\r   @@ -  " E\r @  Aÿq"A F\r  ÀArjAzK\r !@ AXj    @ ( "Aj (G\r    ( ! -  !  ( j  :  @ -  E\r   ( Aj" 6  (  jA :   - !  Aj"!  \r  !@ ( "Aj (G\r    ( ! ( jA :   :A¼É à " A 6  AÌ 6  A6  AðË 6  ¦\rA(Ø !  !A (Ì !A ( Ì !A !@  @@ ! ( "Aj! (!@@ Avj  AF\r@  G\r    ( ! ( j :   E\r   ( Aj"6  ( jA :   @  G\r    ( ! ( jA :   ( "	Aj"\n! 	!@@ !A !@ "Aj"\r A!A ! Aj! ( j,  "A F\r  ArjAzK\r  AH\r  (!A !@@  j,  "A F\r  ArjA{I\r Aj" G\r  !@@@@  kAH\r  (" j"-  A-G\r  - A-G\r   j-  A-G\r   jA~j-  A-G\r  \r Aj!A !@ A}j"E\r @@  j-  A:F\r Aj"\r @@  jAj,  "A F\r  ArjA{O\r  ! Aj"\r @  N\r @@  j-  "ÀAwjAI\r  Aÿq"A-F\r  A G\r Aj" G\r   AjN\rA !  jA :  A¸É  ( j"§ E\rA¨È  § E\rA ! A ¹ A !A !@@ \r A !A!@@@    	N\r@@@@@@@@@@ (" j"-  "AYj  A<F\r Aû G\r Aj!  \nN\r Aj-  A*G\r Aj!A! Aj" 	N\r  j-  A<G\r AöÌ ¼ E\r@ Aj" 	N\r @@  j,  "A F\r  ArjA{I\r Aj" 	G\r  	!@ Aj" 	J\r     jA©Ç A² !@  	N\r @@  j,  "A F\r  ArjA{I\r Aj" 	G\r  !@  	H\r  !@@  j"-  "AûqA:F\r A F\r ÀArjAzK\r Aj" 	F\r  A :  A¸É  ( j"§ E\rA¨È  § E\rA©Ç  § E\r A¹  Aj" 	N\r@@@  j-  "A\'F\r @ AÜ F\r  ! Aj   \nH! Aj" 	N\r	  j-  A\'G\r Aj" 	H\r  	! 	! Aj" 	N\r (" j-  ! ! AÿqA:G\r @ \r  E\r  jAj-  AFj  A ! !@ E\r @@  jAj,  "A F\r  ArjA{O\r  ! Aj"\r @A !  jA :  @ E\r  (! !@@  jAj-  - à \r  ! Aj"\r   F\r ( jA¹  E\r (! !@@@  jAj-  "A F\r  ÀArjA{I\r Aj"\r  A,F\r  Aj" 	H\r   	N\r (!@@@@  j"-  "A*G\r   \nN\r  Aj-  A)G\r Aj! Aý G\r  Aj!A! Aj" 	G\r A ! A !A!  ® E\r   e# Aà k"$ @ At"(ðË E\r       AðË j"(60  (: 4   Aà j$  A (ÀÌ EA­É à " A 6  Aà 6  A6  A°Ì 6  A 6  å	# Ak"$ A A 6ð· A   AKA (Äç AÈ (Ø F A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r   Aj "E\r   !@ AF\r A A 6ð· A  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r A  6Èç A A 6ð· A  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r A !A  6Ìç AÐç A Aj @@@ "\r A !A A 6ð· A A A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA !@A (ìè E\r @A A 6ð· A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA (ìè \r   AG\r  AG\r  A8(Ø (6 A A 6ð· A Aø   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r  A! ! AF\rA A 6ð· A A (Èç  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r A A 6ð· A A (Ìç  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r A A 6ð· A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r  Aj$       A   6øè   A À ¼C~# Aà k"$ A "A0j!A !@  AtjÉ 6  Aj"AG\r  É 6l É 6p !  6  6|A !@ E\r A !@@@@ ("A~j A ! AtjAA A (ðè AÈ (Ø F!AAA (ðè AÈ (Ø F!A!  6t  6x A Ê A  6ìè   Aj!AÈ (Ø !AÀ (Ø !@@@@@@@@@@@@@@@@@@@Ë "A9J\r  AZj\n@ AFj	\r  Aj  (,"AjApAtj( !@ (E\r  ( \r  A6$ ( E\r  Atj( !	A A: ôè A (øè !\nA (Èç  @A (Èç "( "Aj (G\r   A (Èç "( ! \n F!\n ( jA(:  A!  ( Aj"6 A ! ( jA :   	Aj!\rA !A!A!A !A!A !@@@ ! \n!Ë !@A (Èç "( "\nAj (G\r   A (Èç "( !\n ( \nj :  A!@@@ E\r   ( Aj"6 A !\n ( jA :  @@@@@@@@@@@@@@@@@@@ AZj	\r	\r  AFj@Ë "A.F\r  É @Ë "A.F\r  É A !A (Èç AÀâ  	 E\rA!\n Aj!A ! Aq\r\r Ì A !A !A !Í @ Aq\r A(É A !A (Èç   Ì A (Èç  A !@ 	( A\nF\r A !A!Ë "A*G\rA­ì Î @Ë "A(G\r A­ì Î A !\n É A !\nA !\n@A (ðè  F\r A ! Ï  AÛ F\r@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r 	 Ð A   Aj"AK!\n@@ 	( Ayj  E\r\n 	A\n6 A!\r 	("A\rF\r Aä G\r A  Aq!A!  j"E\r !\n	A ! 	 6 	Bp7  \rA )Ø 7 \rA)Ø 7  	( A !\n A  !A! É A(É A !A!A ! \rAáÅ Î A !\nA !A !A !\nA !A! \n r\r @A­ì Î  Aj"\r A !A ! 	 6 	Bp7  \rA )Ø 7 \rA)Ø 7  	( A!@A (Èç "( "Aj (G\r   A (Èç "( ! ( jA :  @ E\r   A A : ôè @@A (øè  F\r A (üè  G\rA (Ìç    (,"AjApAtj( ( E\r  Aj!\nA!A!A !@  A\rjApAtj( ( AG\r @@@  \n kApAtj( ( AF\r  ! Aj!A! Aj"AG\r  AtAr!A !@@  \n "kApAtj( ( A~qAF"\r Aj"AG\r @A AjA " A H" L\r @@@@@@@  (, kAjApAtj( "( "\nAzj	 A (Ìç AÖÏ  @A (Ìç "( "\nAj (G\r   A (Ìç "( !\n ( \njA*:    ( Aj"\n6  ( \njA :  @A (Ìç "( "\nAj (G\r   A (Ìç "( !\n ( \njA&:    ( Aj"\n6  ( \njA :   \nE\rA (Ìç  ((  ( AG\r @A (Ìç "( "\nAj (G\r   A (Ìç "( !\n ( \njA :    ( Aj"\n6  ( \njA :   Aj" J\r A (Ìç  A (Ìç  @A (Ìç "( "Aj (G\r   A (Ìç "( ! ( jA :  Ë "É  \r\r@ \r  	( A\nG\r  (\r @ E\r  A(F\r  (E\r @ A=G\r  ((AG\r (\r Aÿq"E\r  A;F\r  A,G\r 	A6 @ (E\r  (\r  A6 A6 B7@ E\r  A(F\r  6 (\r E\r A6  (,Atj( " 6 Bp7  A)Ø "7 A )Ø "7 (  A6  A  (,"Aj A\rK"6,  Atj( " 6 Bp7   7  7 (  ( AF\rË "É AéÍ  A÷ \rA (ðè !\n  (,Atj( !Ë !@ \n G\r @@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r  Ð  (AÕ G\r @@@Ë "A rAjAI\r  A$F\r  Aþ F\r  Aß G\r  Ð Ë ! A}qA,F\r  É   (,Atj( " 6 Bp7   7  7 (  A 6  E Er!A !@@@@@@@@@@@ A9J\r  AXj@@@ AFj  AÛ F\r Aj@@@@@Ë "A rAjAI\r @ AÞ J\r @ AFj  A$F\r Aß F\r Aþ F\r A:F\r  Ð AÍ Î Ë !@ A(G\r A­ì Î Ë ! A,F\r  É AáÅ Î A­ì Î  AjA  ! E\r AI\r Aj"\rA;!\n@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r  Ð @@@ ("\nA3J\r @ \nAvj  \nE\r \nAgj"\nAK\rA \ntAq\r@ \nALj(  \nAjÑ A (Èç "( "\nE\r@ \nAj (G\r   A (Èç "( !\n ( \njA :    ( Aj"\n6  ( \njA :    ((  É  !\n ( !\n@@A (üè  G\r  \nAG\r A»  (("\n« E\rA¬  \n« \r \nE\r \r Aj!A!\nË "AG\r É "  (,Atj( "\n( 6   \n(6  \n)7  \n)7  \n(6 ( \n((  A Ê   (,Atj( "\n ( 6  \n (6 \n )7 \n )7 \n (6 \n( ((  (    \n Ò   (,Atj( " 6 Bp7   7  7 (  A 6  \n! AG\rA8(Ø (! A(Ø 6$  6 Aó  A j¬ AÐç A   AF\r  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6  AÛ G\r AáÅ Î \n  (,"AjApAtj( !\n@@ A rAjAI\r  A$F\r  Aß F\r  Aþ F\r A (ðè ! AF\r AÀqAÀG\r  G\r  Atj( " Ð @ ( E\r   Ò  (l"( AG\r\n  (,Atj( ( AG\r\n \n( AG\r\n  6 Bp7  A)Ø 7 A )Ø 7 ( \n@ ASjAK\r @ ( \r  A6$ A-G\r\nË "A>F\r\n É \n@@@@ ABj\r  AÓF\r A!G\rË "A=F\r É   G\r\n Ï \n (\r	 ( AG\r	 B7 	@@ ("\r A ! (AF!Ë "A=F\r É @@@@@@@@@@@@@Ë "A:J\r @ ATj	  A(F\r AG\rAÐç A  @ Aj  AEj ((AG\r A6( AÛ G\rAáÅ Î A­ì Î A Î Í @ ("E\r  (AF\rÃ \r A8(Ø (! A(Ø 64  60AÅó  A0j¬ AÐç A   A6 @ A;G\r A! A,F\r A6  E\rAý É A!  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (   6  ( AG\r A 6   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6 @@A (üè  G\r Ë !Ë !@ A:G\r   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6  A 6 É A (Äç !@@@A (üè " F\r   G\r@@ ("\nA~j   G\r \nAF\r@ ("E\r  (AG\r @AÕÎ Ó "A;F\r  A,G\r	  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6 	  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6 @  G\r  (AG\r @AÒÎ Ó "A;F\r  Aû G\r	  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6 	  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6   (,"AjApAtj( (AF\r A\rjAp! \r  Atj( (A	F\r A:Ô   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A6  A 6  (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A\r6 Í   (,Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A 6  A Ê @@@@@@@@@@@  (,"Atj( "( "\n   \rA8(Ø (! A(Ø 6  6AÅó  Aj¬ AÐç A  @  AjApAtj( "( AG\r @ (l("( E\r AÖÏ !\n@A (øè  F\r A (üè  F\r Aå !\nA (ðè  F\r A (Äç  G\r  \n  (l(!  ((  (lA6  (,! A  Aj A\rK"6,  Atj( " 6 Bp7  A)Ø 7 A )Ø 7 ( 	  A\rjApAtj( !  AjApAtj( !@@@ \nA}j	  ("E\r (AG\r  AAÕ @ ( "\nAG\r  (E\r@A (é  F\r  A6@ ( AG\r  (p"A6   (6  )7  )7  (6 ( ((   Ö @ ("AK\r A tA³qE\r @@@@ \nAG"\r A (üè  G\r A¬  ((« \r ( AG\r (p"\nA6  \n (6 \n )7 \n )7 \n (6 \n( ((  \r (p" \n6   (6  )7  )7  (6 ( (( A A (é Aj"\n6é   \n6  AÀ jA¸À  ¢  (p( AÀ j  (pBp7  ("\nAK\rA \ntA³qE\r ( AG\r \n× "\nE\r  A (ðè  GA (Äç  GqA (é  Gq \nÕ A (Äç  G\r  A AÕ @ ("\nE\r  \n(AF\r@ ( "\nAF\r  \nAG\r@ ("\nAÍ J\r  \nAhj"AK\rA tAÀqE\r \nAÞ F\r \nAÎ G\r ( AG\r@ (E\r   Ø @@A (ðè  F\r A (Äç  G\r  Ö @ ( AG\r   AAÕ  ("AK\rA tA qE\r  AAÕ ¿  Aà j$  \nAF\r  Ø   AAÕ A (ðè  G\r  ( "AG\r ("E\r (AG\r  A6 ( ! AG\r @@@@ ("AK\r A t"A§q\r A À qE\r  A6AA Ù E\r  ¾ A Î  A  (,"Aj A\rK"6,  Atj( " 6 Bp7  A)Ø "7 A )Ø "7 (   (,Atj( " 6 Bp7   7  7 (  A6 @@@@@  (,Atj( ( "A~j  AÊ A (ðè  F\rA (Äç  F\r ("AK\rA tA£q\r AF\rÇ  A  (,"Aj A\rK"6,  Atj( " 6 Bp7  A)Ø 7 A )Ø 7 (  A Ê È  AÐç A  A (ìè " A0j!  (!A !@  Atj"( Ú  A 6  Aj"AG\r   (pÚ   A 6p  (lÚ   A 6l  (|   A 6|   A  6ìè KA ! At!@@ AlA j" j/E\r  (    (å  Aj"Aç G\r EA¯å à " A 6  Að 6  A6  A°Ì 6  A 6   A   6üè   AÀ EAÐî à " A 6  A¨ 6  A\r6  AÎ 6  A 6   A   6Äç   AÀ EAÛÁ à " A 6  A° 6  A6  AàÏ 6  A 6   A   6ðè   AÀ EAÂ à " A 6  AÀ 6  A\r6  AàÐ 6  A 6   A   6é   AÀ ]A  !  !  AÀ (Ø 6  Bp7    6  A)Ø 7  A )Ø 7    ~@@ E\r   (!  A 6 @  ("E\r  ("AK\r A tA£qE\r   A6  A 6A !  AjA A(ü @ E\r    (6  A0j!AÀ (Ø !A)Ø !A )Ø !@  Atj( " 6 Bp7   7  7 (  Aj"AG\r   (l" 6 Bp7  A)Ø "7 A )Ø "7 ( @ \r   (p" 6 Bp7   7  7 (   (|     (x6t  (| ¬A ! @@  !Ë "Awj"AK\rA! A vAq\r @ A - ôè qAqE\r @A (Èç " ( "Aj  (G\r    A (Èç " ( !  ( jA :      ( Aj"6   ( jA :   @  A0j"  (,"A\rjApAtj( ( AG\r    AjA "6,  Atj( " AÀ (Ø 6  Bp7   A)Ø 7  A )Ø 7  (   A 6 A­ì Î @Ë " A>F\r @  ABjA}K\r A (üè AÈ (Ø "FA (Äç  FrA (ðè  FrE\r   É AÍ Î @  A<G\r Ë " A=F\r  É   É ¡# Ak"$ @@  -  "Aû F\r Aû  k!@  - "Aý F\r Aý  k!A   - k!Ã A G Eq!AÈ (Ø !A(Ø !Ä !  , !  ,  "	A<G!\nA!@@@@@Ë " AF\r @A - ôè E\r @A (Èç "( "Aj (G\r   A (Èç "( ! ( j  :    E\r   ( Aj"6  ( jA :  @   	G\r Ë ! @ \n\r   A<G\r A - ôè E\r@A (Èç " ( "Aj  (G\r    A (Èç " ( !  ( jA<:      ( Aj"6   ( jA :    É  Aj! E\rÄ  F\r@   G\r Ë É  Aj! E\rÄ  G\r  A¿qA;G\rA (üè  G\r \n\r  É A8(Ø (!   6  	6   6 Aïó  ¬ @ E\r AÐç A  AÐç A   A J\r Ü  Aj$ >    (,AtjA0j( "Ë Ð @ (A,G\r   A6Ñ ¾# Ak"$   Bp7   AÀ (Ø "6  A)Ø 7  A )Ø 7  (" AÈ (Ø !@ Aþ G\r A (üè  G\r @ ( "Aj (G\r    ( ! ( jAþ :    ( Aj"6  ( jA :  Ë !  Aj!A!@@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :  @A - ôè E\r @ E\r A !@A (Èç "( "Aj (G\r   A (Èç "( ! ( j :  A ! E\r   ( Aj"6 A ! ( jA :  Ë "á \r  A$F\r  Aß F\r @@A (ðè  F\r A (Äç  G\r AG AÀqAÀFq\r A.F\r@ ( "Aj (G\r    ( ! ( jA :   É   ((! A 6 A 6@@@A (ðè  F\r   Aj Aj½ \r ("\r   ((!    ç "6@ AG\r   A6   A6    6  Bp7  A )Ø 7 A)Ø 7   (  (E\r Ë A(G\r A­ì Î  Aj$ )@Ë " A(G\r A­ì Î   É  @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  (Ajh """"""""""""""""!!!	\n""""""""""""\r"""""""" !"""""""""""!"@ (E\r  (\r  A6 B7 A6(Ñ   Bp7   AÀ (Ø 6  A)Ø 7  A )Ø 7  ( Ñ Ý @A (üè AÈ (Ø G\r  (AF\r A6 A6 A.Ô  A Û  A6  A6AÏ Ó  A.Ô  A Û  A6AÏ Ó  A6 AÞ  ß  AÞ  A6 AÞ  AÞ  A6AÏ Ó Ñ @A (üè AÈ (Ø G\r  (AF\r A6 A\r6  à  A6 A6AÏ Ó  A6( A6 Aá  A\ná A (Äç AÈ (Ø G\r A6 A Ê  A6 @A (Äç AÈ (Ø G\r  (\r A Ê  B7 A (ðè AÈ (Ø " F\rA (Äç   F\r A Ê  B7 Ë A(G\r A­ì Î )@@Ë "AjA}K\r   © E\r  ÅÉ !É "Aj!AÀ (Ø !@@@@Ë "A rAjAI\r  A$F\r  Aþ F\r  Aß G\r  Ð @ ( AG\r  ( ((    â   6 Bp7  A )Ø 7 A)Ø 7  ( @  G\r @ ("( "Aj (G\r    ("( ! ( j :   (" ( Aj"6  ( jA :  @ A<G\r AÍ Î  ( AG\r    â   6 Bp7  A )Ø 7 A)Ø 7  ( @ Aû F\r  AG\r É  Ú  Ú Ó# Aà k"$ @  ( AG\r   (( E\r   A GAÄ (Ø Eq"Ù E\r  ! !   ((    (6   )7   )7  6  ã 60@@A (Äç AÈ (Ø "G\r  ä AtAÎ j! @A (ðè  G\r  å AtAàÏ j! @A (é  G\r  æ AtAàÐ j!  ç AtA°Ì j!    (: 4  @ (l" ( AG\r    (( @ (E\r  !@ (" E\r @@  ("AK\r A tA³qE\r   (   @  (l"( AG\r  ("( E\r   (  è    (p(( @ ( E\r  è   (   (" \r   @ AK\r @@A t" A¾=q\r @  AÀq\r  AG\r \r@A (Èç " ( E\r    (6PA (Ìç " ( E\r    (6T@ ( E\r A! @ (l( AF\r @@ (" E\r   (A~j" AK\rAã(  AÿÿqvAqE\r  At( ! A ! A (AG\r  × !    ã 6H  (6L@ AK\r A tAqE\r  (|" ( E\r    (6D@ ((" E\r @A (üè  F\r A (Äç  F\r A (ðè  G\r   AtAÐ j( 6@@@ (l( AF\r  (" E\r  (" AK\rA  tA£qE\r@@A (üè  G\r A³¼ !  ( AF\rA !  (t"E\r  AtAà j( !    68 A	F\r  AG\r (" AK\r A  tA£qE\r    × ã 6X@@ (p((" E\r   -  \r  (,A\rjApAtj(0"( AG\r  ((! @ ( E\r   (  è      (!    6\\  @ E\r A(Ø E\r  ( E\r  ! (!@@ AF\r     A:º "E\r @@ "  M\r  Aj!  -  AÿqA:F\r      kAj @ ( E\r  è   (,   (6,         Aà j$ È@ ( AG\r A!@  (tAF\r A !  (l( AF\r @  ("E\r  (A~j"AK\r Aã( AÿÿqvAq\r  ( AF!A\n!@A (ðè AÈ (Ø "F\r A (Äç  F\r @A (é  G\r A!  (A\rF\rA!     Õ \'A !@  A~j" AK\r   At(À ! æ@@ ( AG\r @  ( "AG\r    AAÕ   ("AK\r @A tA q\r  AF\r A\nG\r   A AÕ   ($\r @@  (l( AF\r   ("E\r ("AK\rA tA£qE\r@@A (ðè AÈ (Ø "F\r A (Äç  G\r     (tAFAÕ  AK\r   AA	Õ @@ AF\r   (\r   A AÕ  AF!@  (E\r     AÕ     AÕ      (tAFAÕ µ @@ E\r A !A(Ø E\r@A (Äç AÈ (Ø "G\r   ä AtAÎ j( @A (ðè  G\r   å AtAàÏ j( @A (é  G\r   æ AtAàÐ j(   ç AtA°Ì j( !  @  E\r   (    [     (,AtjA0j( " AÀ (Ø 6  Bp7   A)Ø 7  A )Ø 7  (    6 JË ! Ë !@  AF\r @ !@  A\nG\r  Aý F\rË ! !  AG\r *@Ë " Aû G\r A Î   É @@  (l( AF\r   ("E\r ("AK\rA tA£qE\r@A (üè AÈ (Ø G\r @@Ë "A:G\r   A Ê  É    6x   6t£  A0j"  (,"Atj( "(!  AjApAtj( !Ë !@@ ( AG\r  ("AF\r AÎ F\r AÞ F\r@ A(G\r @Ë A)G\r @ ( "Aj (G\r    ( ! ( jA :    ( Aj"6  ( jA :  Ë "A(G\r A­ì  A(!A­ì Î Ë !@@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\rA!@A!@ AwjAI\r A! A F\r @ E\r @ ( "Aj (G\r    ( ! ( jA :    ( Aj"6  ( jA :  @ ( "Aj (G\r    ( ! ( j :  @ \r A !  ( Aj"6 A ! ( jA :  @Ë "Aÿq"E\r  A(F\r  A;F\r  ! AG\r@ ( "Aj (G\r    ( ! ( jA :  AÓÅ  A÷ E\r @ ( "Aj (G\r    ( ! ( jA :    ( Aj"6  ( jA :  @@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :  AÓÅ Ë "A÷ \r @ ( "Aj (G\r    ( ! ( jA :   É  Bp7 @  (E\r   (\r   A6  B7a@Ë !@@@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r   Ð Ë "A}qA,F\r  É á   6@@ AG\r A (Äç AÈ (Ø G\r    (,AtjA0j( !Ë ! AÀ (Ø 6 Bp7  A)Ø 7 A )Ø 7 (" @@@ á \r  A$F\r  Aß F\r  A.G\r@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :  Ë ! @ ( "Aj (G\r    ( ! ( jA :   É  A6   B7@ ("( E\r   (|"( "E\r @ Aj (G\r     (|"( ! ( jA,:    (|" ( Aj"6  ( jA :   (!  (| ( @@A (Äç AÈ (Ø "G\r   ä AtAÎ j! @A (ðè  G\r   å AtAàÏ j! @A (é  G\r   æ AtAàÐ j!   ç AtA°Ì j!   (\'A!@  Aj" AK\r   At(ô ! \'A!@  Aj" AK\r   At(¼ ! \'A!@  Aj" AK\r   At(ì ! \'A!@  Aj" AK\r   At(À ! fAÖÏ !@@A (øè AÈ (Ø "F\r A (üè  F\r Aå !A (ðè  F\r A (Äç  G\r    /Aßª à " A6   A 6  A   6  Â   Aè AÑ A Aç­ î   A©à AÑ Aøè Aç­ î   Aÿà AÑ Aö Aç­ î   A§á AÑ A÷ Aç­ î   AÑà AÑ A¤ Aç­ î   Aà AÑ Aâ Aç­ î /AÉ® à " A6   A 6  A´  6  :   Aê AÑ A¥ A î   AîÍ AÑ Aª A î EA¨« à " A 6  AÀ  6  A6  A°Ò 6  A 6  õ<	# AÐk" $ A A 6ð· A  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r Aé A  Aj A !@@@@ \r A(Ø ! (AF\rA !A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r  AÐj$ A!@@@@  A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (AG\rA!A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( AG\r @A (°Ò E\r  ((!A A 6ð· A   Aj  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð·   A (¸Ò 6@  A (´Ò : DA   Aj A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (! ((!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@@@@@@ ( Atj A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ("AF\r @@ AF\r  AG\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\r ( AG\r@A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	@ ( "AG\r @@@@ ("ATj\n\n\n\n @ Anj\n\n  A7F\r	@A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\rA A 6ð· A¡   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\r@ E\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A¡   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r E\r A A 6ð· A¢   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AF\r  (AF\r@A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\n ( !@ AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\n ( ! AF\r @@ AG\r  A6A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	A!@ ( AG\r  A 6@@@ AF\r  AG\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\r ((!A A 6ð· A£  AíÈ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r  ( A Gr6A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r ( !  (!@@@ Acj  AF\rA A 6ð· A¡   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	@ E\r @A A 6ð· A¢   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r@ ( AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A¡   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r \r @ (\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r@ ( AG\r A A 6ð· A¢   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r@ ( "AG\r @A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r ( !@ AG\r A A 6ð· A¤   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r@ ("AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r (!@ A\'G\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r ( AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r ("!@ A"G\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r (!@@@ Ajj"AK\r A tA©q\r Asj  A!@@@@@ ("AJ\r  AF\r AF\r AG\r Aj!@ Agj  A`j  Aj!A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\r@ ("AF\r A)F\r@ ( AG\r A (ÐÒ E\r  E\r  ((!A A 6ð· A  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   Að j  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r  A6  A (ØÒ 6   A (ÔÒ : ¤ ((!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( "Aj (G\r A A 6ð· A¥   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( ! ( jA.:    ( Aj"6  ( jA :   ((!A A 6ð· A¦    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r  A (ÈÒ 6¸   (6¼A A 6ð· A   Að j A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AG\r A A 6ð· A¤   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A J\r  ( !@@ A"F\r  AG\r AG\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\nA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	@ ("Acj  AF\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (! AG\r A !     HA   6¬ê A ! @  At"(Ð  A (¬ê  (Ô  å   Aj" A=G\r AA " A6  Bp7    6   6   6  +   (   (   (    \r  Bp7   ( @@@@@@@@@@@@@@@ "AJ\r  AwjAI\r AG\r\nAé A  @@@@@@@@@@@@@@@ A`j \r\r\r @ A¥j\n\r  Aj  A6   A6   A6   A6   A6   A6   A\n6   A	6   A6   A6   A6   A6   A6 @@ "A-F\r  AwjAI\r A F\r A>G\r  A6 @ "AF\r A\nF\r     A6 @ "AwjAI\r  A F\r @ A=G\r   A6   @ A:G\r   A6   A6 @ "AAjA}K\r  AwjAI\r  A F\r     A6 @ "AAjA}K\r  AwjAI\r  A F\r     A6 @ "AwjAI\r @ A`j"AK\r A tAq\r    A6  "Awj"AM\r  A6   (! ! !A !A!A !A !@ ! @@@@@@ "A^j @ A\nF\r  !  AG\r@ Aq\r   @ AÛ G\r     @ ( "Aj (G\r    ( ! ( jAÝ :  A!  ( Aj"6  ( jA :    ( ( Aj   A!A\n! E\r !  E\r@A!  "AwjAI\r A! A F\r ø ! Aq\r  ( (« E\r A! A"!@ ( "Aj (G\r    ( ! ( jA :       ! @ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :    E! !A !  E\r @ ( " Aj (G\r    ( !  (  j :  @ E\r   ( Aj" 6  (  jA :  @ ( " Aj (G\r    ( !  (  jA :  A! ! A tAqE\r@ A rAjAK\r   ( ù     (A (¬ê é "6@ AG\r   A6   A6 @ APjA	K\r  ú !  ( (     A\r6 @@@ A]j  Aü F\r  AÀ G\r  ( û   A6   A 6   A6 @ A%G\r ø  A\'F\r @ "AF\r A\nG\r  AÜ F\r     A6 UA !@@@@  ( "AF\r  AG\r  ò  Aj!  ò  Aj!  ô  \r áð "  ý   ò @  ( AG\r  ò   ò @@@@@ ("AJ\r  AF\r AG\r AF\r  A#G\r  ( AF\r  (AF\r   ý   ò  ( AG\r@  ( AG\r   ó A®Ç  ((« \r  ò  ñ a@  (AG\r   ò A!@  ( AF\r   ("AF\r @@ A+F\r  AG\r  ò   ( AFA ! Æ# Aà k"$ @A (ÀÒ E\r   (A(Ø rE\r    ((   (! A (ÄÒ : 4 A (ÈÒ 60 A (¸Ò 6H  E6   ((6L  A(Ø E\r @  (( "( "Aj (G\r    ( ! ( jA.:    ( Aj"6  ( jA :     ((   (6,      (  ((  Aà j$ 5  ò @@  ( "AF\r  AG\r  ò   ô ©A ! @@@@@@@@@@@@@@@@@@@@@@ "A[j2	\n\r  A\nG\r\r@ "AF\r A%G\r AÀ AAÞ A$AAÜ Aþ A\nAà A\rA#A	Aü  A"G\r AÛ AÝ Aû Aý A ü " (£ !    A  AIA  A/F!   Ç@@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :   "á ! Aß F\r  \r @  ( "Aj  (G\r      ( !  ( jA :  @ AwjAI\r  A F\r    "  ü " (    @ " A.G\r A ü ! @ ( "Aj (G\r    ( ! ( jA.:    ( Aj"6  ( jA :     (     ! @@  Ã Aå G\r A ü !@ ( "Aj (G\r    ( ! ( j  :  @  E\r   ( Aj" 6  (  jA :    (     AwjAI\r   A F\r    @ ( " Aj (G\r    ( !  (  jA :   ¸@@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :   "A J\r @  ( "Aj  (G\r      ( !  ( jA :  @ AwjAI\r  A F\r   Ò !@  \r  ! @@@@  A-G\r @ ( " Aj (G\r    ( !  (  jA-:    ( Aj" 6  (  jA :    APjA\nI\rA! " AF\r@@  Aß F\r   APjA	M\r   !@ ( "Aj (G\r    ( ! ( j  :    ( Aj" 6  (  jA :  A! " AG\r @ ( " Aj (G\r    ( !  (  jA :     Y    ( 6    (6   (6  ( ((   ( ((   ( (( ,@A (´ê " E\r    A (Üê   A (°ê â\r	# Aàk" $ ® A ù "6àê @A (Üê \r A  6Üê A (àê !@@@ E\r A A A°ê « 6¸ê ® A Aè (Ø  "6°ê @ ¢ "E\r @@A (°ê A¬Á Ã "\r  ( A,G\r@A (Üê   "E\r @@ ± Aj"Al "\r AAì· A     6@  AÐ j  Atj"6     Alj"6L    Atj"6H    j"6D@@ AóÆ   AÀ j£ AG\r  ± AG\r  ± AG\r  -  A#F\r   ± jAj-  A;G\r    !   \r@ -  AF\r  ­  - ! ­  Avj ­   A (°ê 60AAËÒ   A0j  A GAÄ (Ø A Gq!A (°ê !@@AÌ (Ø E\r @ E\r A  AÎÁ Ã "6¸ê A  AÊÁ Ã "6¸ê @ E\r A !A  Aå Ã "6¸ê  E\r  AÃ 6  AjAÉ   Aj¢   Aj± !   Aj¸ @A (Üê   "E\r A2A1A0AØ (Ø "AF AF!  - Aÿq!A !@@ -   F\r @ Aj!A (Üê   \r @   Aj ³ \r     Aà j6     Aÿ j6@  jAÁ   £ AG\r   - AÿqA	G\r   )`Bß¦½Åª"R\r     )7¸    )7° A	© "E\r  Aj-  AþqA0G\r @@   AÐj¸ AF\r    A°jÒ AG\rAAÍ¯ A  @ ² "AujA~I\r    AÀj¸  ² !@ A	G\r  A~qA0G\r   F\r    AÀjÒ   È    AÐjÒ    Aj¸  Aj!A (Üê   "\r A  6Àê A (¸ê ­ A A (°ê A å Ã "6¸ê A  A Ã "6¸ê  E\rAà (Ø \r  Aô (Ø "6   AjA°   A j¢ A²Ç   AjA A  A­  AF AF AÉ AüÐ AÑ A±Ñ AØ (Ø "AF AFA¼²  AÛÇ AÇ A  A÷È A± A  A°È A¦ A¬±  AÈ Aù A  A (¸ê ! E\r@@A (àê E\r A (¸  !A (°ê © !A  6´ê   Aàj$ AA×· A  A  # Ak"$ A!@  -  "E\r  A/F\r  A?F\r    ± Aj "6 A !@  AìÆ  £ AG\r  AÐ »  ± F!   Aj$  ®# Ak"$  AÃ 6    6  6  6A (¸ê Aåü  Ä !A A (¼ê Aj6¼ê @  ± " A (Èê M\r A   6Èê @ A (Äê M\r A  6Äê  Aj$ ¸# A k"$ @AÌ (Ø E\r Að (Ø "E\r A !A (¸ê ! Þ E\r @   ß (6 A¬ú  AjÄ  Aj" Þ I\r A (¸ê Õ !A (¸ê A AÑ A (¸ê Õ !A (¸ê ­ @  E\r   N\r A (°ê  ¬È AG\r   ( 6 A (ü Aêú  Ä @@A (¼ê E\r @AØ (Ø E\r Aú A ¬ A (àê ¼ A (àê E\rA (°ê » A (àê E\r A (°ê   A (°ê  A A 6°ê  A j$ ( A AÊÁ AÐê « 6Ôê A A 6Øê ñ# Ak"$    6  A (Øê 6A (¸ê Aàú  Ä @A (Ôê " E\r   ¡ @A (Üê A (Ôê  " E\r @  A (¸ê Î A (Üê A (Ôê  " \r A (Ôê ­ A (Ðê   A (Ðê  A B 7Ðê  Aj$ ì\n# Ak"$ @@  (,"-  \r  A (Ø (6 AA°   @@Aà (Ø E\r A !  ( \r   )7ø   )7A (Üê  AøjA  !  (,!A (¸ê !@@Aô (Ø AG\r   (!   ((6Ø  6Ô  6Ð A¢ð  AÐjÄ !  (0!  (!   ((6ì  6è  6ä  6à A´ð  AàjÄ !A !A (¸ê !	A !@@ -  "E\r A\nF\r À!@@@ E\r  ArjA{I!A ! A F\rA! ArjAzK\r@@@ A F\r  \r !@A ! "- "Aÿq"A\nF\r Aj! A F ÀAwjAIr\r  A\rG\r A\r!A! - A\nF\r  	 A! Aj! Aj! A\nA (¸ê    jAj!@AÌ (Ø E\r @@  ( E\r   (!  6À  6ÄA (Ôê AÚü  AÀjÄ !   )7°   )7¸A (Üê  A°j Aj !@@  ($E\r    (,A   ± jAjA :    (!  (,!  6   6¤  6¨  (6¬A (Ôê AÑú  A jÄ !A A (Øê  j6Øê   ((!  6  6A (¸ê A  AjÄ !@@  ( E\r    (6A (¸ê A¬  AjÄ !   )7ð   )7øAÈ (Ø !A (Üê  AðjA  !@  ($E\r    (,A    ± jAj-  ! A?A/ "	6àA !A (¸ê AÃ  AàjÄ !\nA (¸ê !@ -  "E\r @@ À!@@ Aÿq"AÜ F\r @ Avj    	 F\r  A$G\r - Avj  AÜ    Aj!    Aj! Aj"-  "\r A (¸ê !  	6Ô AÎî A  AÿqA\nF6Ð  \nj AÁ  AÐjÄ j!  j!@Aô (Ø AI\r AÐÏ A A (Ø !@@  (0"E\r @A$(Ø \r A(Ø E\r  - 4\r Aýï 6À  6Ä  6ÈA !A !A (¸ê Aæ  AÀjÄ !A !A!Aýï !  , 4"	E\r @A(Ø \r  \rA$(Ø E\r Aýï 6°  6´  	6¸A !A !A (¸ê AÁ  A°jÄ !@A,(Ø E\r   (!  6   6¤A !A (¸ê AÔ½  A jÄ  j!@A((Ø E\r   ("E\r   6 Aýï A  6A !A (¸ê Aá  AjÄ  j!@A0(Ø E\r   (H"E\r   (L"E\r   6  6 Aýï A  6A !A (¸ê A¢  AjÄ  j!@A<(Ø E\r   (X"E\r   (\\"E\r   6t  6x Aýï A  6pA !A (¸ê A  Að jÄ  j!@A(Ø E\r   (E\r  Aýï A  6`A !A (¸ê AÇÏ  Aà jÄ  j!@A(Ø E\r   (D"E\r   6T Aýï A  6PA !A (¸ê Aõ  AÐ jÄ  j!@A(Ø E\r   (8"E\r   6D Aýï A  6@A !A (¸ê A  AÀ jÄ  j!@A(Ø E\r   (@"E\r   64 Aýï A  60A !A (¸ê A«  A0jÄ  j!@A4(Ø E\r   (P"E\r   6$ Aýï A  6 A !A (¸ê AÀ  A jÄ  j!@A8(Ø E\r   (T"E\r   6 Aýï A  6A (¸ê AÐ  AjÄ  j!  j!A (¸ê A A Ä  j!A A (¼ê Aj6¼ê @  (,± "A (Èê M\r A  6Èê  A (Äê M\r A  6Äê  Aj$ ; @   ¼ " E\r    ± j" -  "A G E A\nGrqjA :  v   AjA AØ ü   AÀ (Ø 6  AÐ (Ø AF6   AÈ (Ø á 6   6,  A<(Ø 6(  A)Ø 7  A )Ø 7:A«¯ à " A§ 6  AÀ¤ 6  A6  AàÒ 6  Û# Aà k" $  !@ "E\r @@@@@ -  "A^j  A-G\r  "(! Aj  !@@@ -  "AwjAI\r  A G\r Aj!   A(Fj!@ Aå» « \r  A @ AÕ´ « \r  A   Aäµ « \r  "  AàÒ Aß   (    A rAjAÿqAæI\r  " A (ðÒ E\r  ( E\r    (   A (øÒ 60  A (ôÒ : 4@ E\r  ( E\r   Aäµ 6H   (6L      "\r     Aà j$ Ð  @@@  -  "á \r  Aß F\r  A:G\r@ ( "Aj (G\r    ( !  -  ! ( j :  @  -  E\r   ( Aj"6  ( jA :    Aj!  @ ( "Aj (G\r    ( ! ( jA :    -   "  AàÒ  ß   EAÕ à " A¨ 6  A6  A Ó 6  AÔ¤ 6  A© 6  ¦# Ak" $ A A 6ð· Aª  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r A A 6ð· A«  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A  6äê A A 6ð· A«  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A !A  6èê Aðê A  Aj @@ \r @A A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@@@ ( Amj A A 6ð· A­   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( AG\r A A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( AF\r @A A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AG\r A A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA! (AG\rA A 6ð· A¬   A (ð· !A A 6ð· @ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AF\r@A A 6ð· A¬   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AF\r A A 6ð· A®   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A¯ A (äê  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A¯ A (èê  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6èê A A 6äê A A 6ð· A°   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     HA   6ì A ! @  At"(à¤ A (ì  (ä¤ å   Aj" AG\r lA8 " Bp7    6 !  A 60   6  B 7(  AÀ (Ø 6  A)Ø 7  A )Ø 7   ~  Bp7   (   Aj!AÀ (Ø !A )Ø !A)Ø !@@@@@ !   6  7  7 @ AJ\r  AwjAI\r AG\rAðê A  @@@@@@@@@@@@@@@@@ A`j \r\r	 @ A¥j\n  Aj  A6   A6   A6   A6   A6   A6   A6   A\r6   A6   A6   A6   A6   A\n6   (!@@@@ "AÜ F\r  AF\r  F\r@ ( "Aj (G\r    ( ! ( j :   E\r !@ ( "Aj (G\r    ( ! ( j :   E\r  ( Aj"6  ( jA :   @ ( "Aj (G\r    ( ! ( jA :     6 A )Ø 7 A)Ø 7 @ "AwjAI\r @@ A`j  AÜ F\r     6  A6  A )Ø 7 A)Ø 7 @@@ "A*F\r  A/F\r A>F\r     6  A6  A )Ø 7 A)Ø 7 @A*  "A/F\r   AjA~O\r A\n    6  A6  A )Ø 7 A)Ø 7 @@ "A!F\r  A/F\r Aí F\r     6  A6  A )Ø 7 A)Ø 7 @ "A-F\r   A!    6  A6  A )Ø 7 A)Ø 7 @ "A-F\r   A- A!    6  A6  A )Ø 7 A)Ø 7 @@A-  "A-F\r   AjA~O\r  "A>F\r  A- @ "Aø F\r   Aí     6  A6  A )Ø 7 A)Ø 7 @ "A:F\r   Aø  Aí     6  A6  A )Ø 7 A)Ø 7    6  A6  A )Ø 7 A)Ø 7 @ "Aí F\r   A/    6  A6  A )Ø 7 A)Ø 7 @ "Aø F\r   Aí     6  A6  A )Ø 7 A)Ø 7 @ "A:F\r   Aø  Aí     6  A6  A )Ø 7 A)Ø 7    6  A6  A )Ø 7 A)Ø 7    6  A6  A )Ø 7 A)Ø 7   A6 @ APjA\nI\r  A rAjAI\r  A]jAI\r  AÀ F\r  Aß F\r   A 6   (!@@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :   "A rAj! APjA\nI\r  AI\r  A]jAI\r  AÀ F\r  Aß F\r @ ( "Aj (G\r    ( ! ( jA :  @ AwjAI\r  A F\r      6 A )Ø 7 A)Ø 7     (A (ì é "6@ AG\r   A	6   A6 © ! !   @@@  (AG\r @@     ( Alj     @@  ( AG\r      ( AG\r     (AG\r     ( AG\r     ( AG\r     ( AG\r           ( AF\r         ( !@@@ AG\r      (AG\r             (  (,\r  !@@ ("( E\r   (  Aå    ((   (( @ ( "Aj (G\r    ( ! ( jA :   A        ( "AjjA~I\r  AG\r          @   @  ( "AG\r      ( !@@@@@@ Anj      ( AG\r     ( AG\r    AF\r         @  ("AK\r A tAqE\r      (!@ AK\r A tAqE\r      (!@ \r            (   (    n    ((6(   (6   )7   ) 7    ( 6    (6   (060  ( ((   ( (( r@  ("( E\r  Aå    (!  ( @  ("( "Aj (G\r     ("( ! ( jA :  Å# Aà k"$ @ At( Ó E\r   (,\r @ \r AA   (0!@  (( E\r  "  ((  Aå     (( @ ( "Aj (G\r    ( ! ( jA :    ( (    At"( Ó E\r   (,\r    ((    (6   )7   ) 7  A Ó j" (60   (: 4   Aà j$ v@  ( AG\r @  ("AK\r @A t"A°q\r @ Aq\r  A\rG\r   A   A      ¡ A  ¡  !@  (\r           @  ( "AG\r      ( !@ AG\r         ( !@ AG\r           P@  ( AG\r A!@      ( "AFj" AF A Jqk! AG\r  \r    ¶ "    ((     ((Aj6(@@@  ( "AG\r A!  (AG\r     ( ! A\rF\r@@@ AG\r       E\r     ( "A\rG\r       ((Aj6(Ú@  (,\r  !@@  ("( E\r   (  Aå     ((    (( @ ( "Aj (G\r    ( ! ( jA :  @A (èê  (á \r A (èê   ×   A    P@@@@@@  ( "Ayj        AG\r    Y   @  ( "AG\r      ( !@ AG\r @     ( "AK\r A tAÀÀqE\r µ@@@  (Axj     @  ( "AG\r      ( !@ AG\r          @@  ( AG\r            (A	G\r      ( AG\r    @@   @  (AG\r    @  ( "AG\r      ( !@@ AG\r       A !  ( A\rF\r     ( A\rF\r  (AF\rA! ¤\r ! ! "    ((   ("!@ AG\r      (!@ AG\r      (!@ AG\r    A!@  ( AG\r @@@@@@@@  (          !    ! !  (0!     (( @  (AG\r      A60    (        @  ( AG\r  ¢      ( (    60    A   A ! ! "    (( @  (AG\r           @  ( "AG\r         ( !@ AF\r @     ( AG\r @ AG\r  A   ( (       A   A!    A !@@@@@  ( "Asj  AF\r   @  ( "AG\r @   @@  ("AF\r  AG\r@ E\r    ((    ( A!@ ("( E\r  Aå   (!   (( @ ("( "Aj (G\r    ("( !A ! ( jA :   ¢    A!@@  ( Auj      (AG\r   ((    (   A A!  A6,     A 6,     ( AG\r    £      A 6,A!     ( "AF\r @ AG\r      ( !@ AG\r         ( !A! AG\r @      ( "AFj" AF A Jqk! AG\r  \r     A !   @@@  ("\r    @@@  (AG\r   ( AF\r         ( "AG\r     ( ! AG\r@  (0E\r  A  (( E\r        (( E\r  @@  ( "AF\r  AG\r     ( AG\r A    £ A   ( A\rF! AG\r     ("AK\r   @  ( "AG\r      ( ! AG\r  ((\r@@ AK\r  E\r ¢           ( (        Ú@  (,\r  !@@  ("( E\r   (  Aå     ((    (( @ ( "Aj (G\r    ( ! ( jA :  @A (äê  (á \r A (äê   ×   A   ò !@   @@@  ( A\nF\r   (AG\r         ( "AG\r   @@  (\r    @  ( "AG\r      ( ! AG\r  (  A      (  A      ( ! AF\r      EA°© à " A± 6  A°¦ 6  A6  AÔ 6  A² 6  %# Ak"$ A A 6ð· A³  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r   Aj "E\r   !@ AF\r A  6ì A A 6ð· A³  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r A !A   AK6ì A A 6ì A ì A Aj @A !@@ AF\r  AG\rA (ì \r A8(Ø (6 A A 6ð· A AÒ÷   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r  A! ! AF\r@A (Äí E\r @A A 6ð· A´  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA (Äí \r @A (Ìí "E\r A A 6ð· Aµ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6Äí A A 6Ìí A A 6Èí A A 6ð· A¶   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A¶ A (ì  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r Aj$  A A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r @@ ( AG\r A A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r@@@@@@@@@@ ("A,J\r @ Aoj  AF\r A"G\rA A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\r@ ( AG\r A A 6ð· A¸  A A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A¹   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\rA A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\rA A 6ð· A»   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\r@ ("A\nG\r A A 6ð· A¼   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r (!@ AF\r @A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r\r (AG\r A A 6ð· A½   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\rA A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\rA A 6ð· A´  A (ð· !A A 6ð· A! E\r	A (ô· "E\r	  Aj "\r@ ASj  AIjA A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	@ (AG\r A A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r\n ( AG\r A A 6ð· A¸  A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r\nA A 6ð· A¹   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	A A 6ð· A»   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	@ (AF\r @A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\r   ! AF\r (AG\r A A 6ð· A½   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	A A 6ð· A´  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r	A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r\n   ! AF\rA A 6ð· A¾  A A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r	   ! AF\rA A 6ð· A¾  A\n A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A¾  A A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A»   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\rA A 6ð· A¿   ! A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r   r\rA A 6ð· A·   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r   Aj "E\r   ! AF\r   ! AF\r     IA   6Ðí A ! @  At"(ð¦ A (Ðí  (ô¦ å   Aj" AÄ G\r aA( " A6  Bp7  !  AÀ (Ø 6  A 6   6  A)Ø 7  A )Ø 7   iA A (Äí " Aj6Äí   A(lA (Ìí jAdj(  A (Ìí A (Äí A(lj" Bp7   B 7  Bÿÿÿÿ7/ @  E\r   (   (©   A 6   ý\r~# Ak"$   (©   A6  Bp7   A 6  (   Aj!AÀ (Ø !A )Ø !A)Ø !@@@@@@@@@@@@@@@@@@@@@³ !   6  7  7 @ A`j\n\n	  Awj   A6   A	6   A6 \r  A\n6 @@  ("( "Aj (G\r     ("( ! ( j :  @ E\r   (" ( Aj"6  ( jA :  AýÌ ³ "A÷ \r A  6¼í @  ("( "Aj (G\r     ("( ! ( jA :    A6 @A (ì \r @@ "A\nF\r AG\r A A 6ì @³ "AF\r A\nG\r   A6 A (ì E\r	@³ "A	F\r  A F\r @ APjA	K\r A !A !@@ \r § "A6 @ (" ( "Aj  (G\r     (" ( !  ( j :   (" ( Aj" 6  (  jA :  @³ "APjA	K\r  AI!  Aj!  \r@ (" ( "Aj  (G\r     (" ( !  ( jA :   A«  © A  6¼í 	  (A.´ @³ "A.G\r @  ("( "Aj (G\r     ("( ! ( jA.:    (" ( Aj"6  ( jA :  @  ("( "Aj (G\r     ("( ! ( jA :    A6 	A  6¼í   A 6   (!A A: Àí @³ " F\r @ AF\r A\nF\r@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :  ³ " G\r  A\nF\r AG\r  A6 @³ "A:G\r   A6 A  6¼í   A 6  AF\r@ A rAjAK\r   ( ´     (A (Ðí é "6@ AF\r   A6   A6   (("-  Aå G\r - Aî G\r - Aä G\r Aj "A (Ðí é !   AF\r  § "6  6 A6   A6@ APjA	K\r  µ !  ( (     A6   A 6  !A8(Ø (! A(Ø 6  6 AÛò  ¬  AF\rA (ì E\r@ ( "Aj (G\r    ( ! ( jA :  A A : Àí   A6  Aj$ A ì A  A ì A  A ì A  ´# Aà k"$    6@ At(Ô "E\r A(Ø   AqAFE\r    (( @  ("AG\r  AÐ (Ø AG6    (6   )7   ) 7  A~qAF6  At" AÔ j( 60  AÔ j( !   AG6$   : 4@A (Äí "E\r A (Ìí ! ! @@@@   A(lj"AXj( AG\r  A`j( "AF\r  AG\r  Aj" \r   AtAÔ j( 6H  Adj( (6LA ! @@   A(lj(!  Aj"  O\r  !  AG\r  AG\r A (ÀÔ E\r   Aà j$ Í@@@A (Ìí "\r A A\n6Èí A A 6Äí A !A (Äí "A (Èí G\rA  A\nj"6Èí   A(l !A  6Ìí  A (Äí A(lj  A(ü\n    ( !A (Ìí A (Äí " A(lj 6A   Aj6Äí ! @  A¶   ª   ( AF\r Ï@@  ("A>F\r A !@  ­   ("A>F\r A!@@@@@ Amj   ·  A&F\r@@@@@@@ Asj"AK\r A tAÆðq\r@@@ AF\r  AG\r  ª   ( AG\r  A« § "  A(ü\n     ( 6  A 6  · @@  ("A$F\r  AG\r  ª @  ( "A	G\r   ª   ( ! AG\r   A« § "  A(ü\n     ( 6  A 6§ "A6 A6  ¬ @@@@@@@  ("Aoj @ AQj  AIj  A±   A±   ª @  ¸ E\r   ¹   ­    °   ­ ¨  © @@@@ AJj  A~j  ª   ª   ¸ E\r  ¸ \r@  ( AG\r   ª   ( A	G\r  º   ( AG\r  (("-  A=G\r - !  ­  \r@@@@@ AJ\r @ Axj  AljAI\r E\r@ A+J\r  Acj	@ A7J\r  A,F\r A.F\r A3F\r AHj  A»   A	»   ¼  A*G\r  ­   ­    ½   (!A!   ­   (!A! @  (A\nG\r   ­ @@@@@@@  ("Aoj @ AQj  AIj  A±   A±   ¸ E\r   ¹   ª  #@  (\r   § "6 ª n   ª @  ( AG\r    «   ¬   ­   ®   ² @  (A\nG\r   ¯   °   ­ ¨ ËA !@@@@@@@  ("A.J\r  Aoj@ AQj  AIj   ª A!  · A!  °   ("E\r@ ("A3J\r  AF\r AF\r AÂ F\r A4G\r A\nG\r   ­ A! 	@A (¼í " E\r A A 6¼í   @A (ì E\r @@@@ " A&G\r @@ "A\nF\r A F AwjAIr\r @ A!G\r  ! A\n!  A\nG\rA A6àÕ   A}qA!G\rA (àÕ E\r@@  AwjAI\r @@@  A`j   A#G\rA (àÕ E\r@@ " AF\r  A\nG\r  ! A A6àÕ   A&G\r !    A&! A   A\nF6àÕ   A ! A!A!@@A (ì E\r A ! !A A (ì Aj"6ì A\n!A\n! @@ A\nF\r  A!G\rA - Àí Aq\r@ " AF\r  A\nG\r A A 6ì @ A&G\r  " A\nF\r   A (ì !@ E\r  A! ! A!@A ! !@@@@@ !@@@@@ \r A¯À  A	÷ E\rA! A	G\r A F\rA!@ Awj  AG\r@ AG\r  AoqA F\rAA ( "! A F\r AF\r A\nG\r A!@ APjA	M\r A!@ ( "Aj (G\r    ( ! ( j :    ( Aj"6  ( jA :   Aj! A!A! ( !@ E\r @ Aj (G\r    ( ! ( jA :  § "A6  ( (  A«  ©   @@@@@@@ Aj A ì A  @ "AF\r A\nG\r  \rA\n!A A6ì  A A6ì @ ! A A (ì Aj"6ì @@  Awj A !A A 6ì A\n!   A F\r  AI\r   A ! A (ì ! E\r   A ì A  ¶@@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :  ³ "á ! Aß F\r  \r @  ( "Aj  (G\r      ( !  ( jA :  A  6¼í ö "  ¾ " (    @³ " A.G\r A ¾ ! @ ( "Aj (G\r    ( ! ( jA.:    ( Aj"6  ( jA :     (    ³ ! @@  Ã Aå G\r A ¾ !@ ( "Aj (G\r    ( ! ( j  :  @  E\r   ( Aj" 6  (  jA :    (   A   6¼í @ ( " Aj (G\r    ( !  (  jA :   O@  ( " F\r  AF\r @@  ("E\r  ( AF\r  ª   ( " F\r AG\r )   ª @  ( AG\r   A«   ­ kA!@@@  (" AJ\r   AF\r  AF\r  A	G\r@  APj"AK\r A tA q\r@  Adj   AF\rA ! @@@@@@@@@@@@@@  ("AJ\r  A|j			@ Adj			  APj  ª @  ( "AG\r   (("-  A*G\r	 - \r	  ª   ( ! Azj  ª @  ( "A	G\r   º   ( ! AG\r  (("-  A*G\r - \r	  ª   ( AG\r  (("-  A/G\r - \r  ª  A<G\r  ª   ( "AF\r A	G\r  º   ¿   ( !@ AG\r   ª   ( !@ AG\r   A«   ¬   ­ @@  ("A5F\r  A,G\r  ­   (!@ AF\r @@@  ¸ E\r   ¹ @  ( "AG\r   ¿   ( !@ AG\r   ª   À   ­   (AG\r   °   A¶ ¨  AF\r  A¶   ª   ("A+F\r A	F\r  A¶   ª   ª EA !@@@@@  ( Axj  Aj! Aj!  ª  A J\r Ñ  ª   ( !@@@ AG\r   (("-  A/G\r - \r  ª @  ( AG\r    «   ª   Á   ( ! AG\r   A«   ª @  ( "A	G\r   º   ( !@ AG\r   ª   ( ! AG\r   ­ Á  ª @@  ( AG\r   (("-  A/G\r  - \r   ª @  ( AG\r   A« § "  A(ü\n     ( 6  A 6  Á § "A6 A6  (AÕ  @  ( AG\r @  A«   ª @  ( "AG\r   ª   ( ! AF\r   ­  ¬ @  (AF\r @  Â   (AG\r   °   ­ ¨  © c  ¹ @@  ( "AF\r @ AG\r   ¿   ( !@ AG\r   ª   À   ( AG\r  ­ Í !@@@  A-G\r @ ( " Aj (G\r    ( !  (  jA-:    ( Aj" 6  (  jA :    APjA\nI\r³ ! @  APjA	K\r @@ ( "Aj (G\r    ( ! ( j  :    ( Aj" 6  (  jA :  ³ " APjA\nI\r @ ( "Aj (G\r    ( ! ( jA :  @  Aß G\r @³ " A rAjAI\r A   6¼í  º@  ª @@@@@  ("A)J\r @ AJ\r  E\r AF\r AF\r Acj\n AVj"AK\rA tAqE\r  ª   ª   º   A¶   ( "AF\r @ AF\r   A¶ Í@@  ( "A\nF\r @@@ A}j   ("AF\r A9F\r  A6 A\r!@A (Äí "E\r A!@@@A (Ìí  A(ljA`j( "Auj  AG\rA!A\r!   «   ª @  ( "A	G\r   º   ( !@ AG\r   (("-  A*G\r  - \r   ª @  ( A	G\r   º   ª @  ( "AG\r @  (("-  "A=F\r A! A/G\r - \r  ª   Á   ( !A! - \r@ AF\r AF\r  ª   ( "A	G\r   º   ( ! @ AF\r  AG\r  ª   ( !   ­ !   A¶ @  ( AF\r   ª ©@  ¸ E\r   ½ @@  ("A=F\r  A8G\r  ¼   ­ @  (A!G\r @  ­ @  (AF\r @  Â   (AG\r   °   ­   (A!F\r   °   ­  A (Ôí  A (ôí  A B 7ôí A B7èí A  6äí A B 7Øí A   6Ôí A B 7üí A A 6àí A A 6î @A (ðí "\r A  6ðí   (@A (ðí " E\r    A A 6ðí \r A A6àí \r A A 6àí  A A (Øí 6Üí A   6Øí ;@@ ! @@  A*F\r   AG\r " A/G\r A !   Þ# Ak" $ @@A (Øí "\r   A	j!Aø (Ø E!A !A !@ !@@@@@@@@@@@ A?F\r @@@@@@@@ AJ\r  !@ Awj  AG\rA ! !@ A`j  A/F\r AÜ G\rAÜ ! "A\nF\r A?G\rA A (Øí 6Üí A A?6Øí A A6ìí  A    !A\n!A A 6ìí A Ì AÓ!A#!A (ìí E\rA B7èí A!A !A A 6ìí AÃ!A ! "AF\r\r@@@ AÜ F\r @ A\nF\r  A\'F\r@ \r A¯É  Ä A÷ E\r  !@ \r A ! á \r    Aj! "AG\r @ AÀ G\r A (äí E\r  A"G\r A A 6ìí AÌ AÓ!\rA A 6ìí  \r !A !A (ôí "At(î !A! !@@@@@@A (èí Aj A ! !@@@ E\r @ "AF\r  A rAjAI\r   !  Aj j :  A	! Aj"A	G\r A !  Aj jA :  A!@  ( AäÊËs (  AéÜsr\r A!@  ( AõÜ«s  AjAj"/  Aæ sr\r A!@  / AéÌG\r A!@@  ( AåØ¥³s -  rE\r   ( AåØÍ«s -  r\rA (ôí AtAøí j!A (Ôí !	@A (àí "\nE\r  	\r  A6@ ( E\r A! A6A !@ (\r  A 6A !  ("A G6 E\rA!@  ( AåÜËs /  Aæ sr\r A !A !@A (ôí "E\r A  Aj"6ôí  At(î !A !A A  ( Aðä»s (  AçÚsr!A !@ AK\r A!A  Aj"6ôí  At" 6øí A (àí !  A0G"	6î   6üí  Aøí j!@ \r A ! 	\r A (Ôí \r  A G r!  6A A 6èí  ! !@@ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r A (ðí Í A (ðí (AÍ­ « \r @ "A F\r @ A rAjAI\r  A$F\r  Aþ F\r  Aß G\r A (ðí Í A (ðí (Î A A 6èí  !\r Ï  !A !A !  ( AåØÍ«s -  rA G 	r\r A !  ( \nrA G6A !A  6èí  !\n@ "A?F\r   A?!\nAþ !AÞ !AÜ !@@ "A_j @ ADj A#!  A A (Øí 6Üí A?!A A?6Øí AÛ !AÝ !Aû !Aý !Aü ! !  @@ "A/F\r  A*G\rÊ !@@ "AÜ G\r   AF\r A\nG\r A\n!A\n   A A 6ìí A/!  r\r A A (Üí 6Øí A A 6Üí   Aj$  F@ "AF\r @@@  \r  AÜ G\r   A"F\r "AG\r È  @@ ( "Aj (G\r    ( ! ( j  :  @  E\r   ( Aj" 6  (  jA :  @ " AF\r   á \r  A$F\r  Aß F\r   @ ( " Aj (G\r    ( !  (  jA :  # Aà k"$ @º E\r AÄ (Ø "A(Ø rE\r      Aä : 4 A¤ 60 A6$  E6 AÐ (Ø AG6    Aà j$ p @@  A rAjAI\r   A$F\r   Aþ F\r   Aß G\r  A (ðí Í A (ôí At(î \r A (ðí (Î A A 6èí /AÌÈ à " A6   AÀ 6  A« 6  >   AÍ AûÐ A Aç­ î   A©í AÑ A³ A î EA­ à " AÁ 6  A6  AðÕ 6  A« 6  AÂ 6  §\n# Ak" $ A A 6ð· AÃ  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r A A 6ð· A«  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A  6¸ð A A 6ð· A«  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A !A  6¼ð AÀð A  Aj @@ \r @A A 6ð· AÄ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( AG\r @ (\r A A 6ð· AÅ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· AÆ  A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· AÆ  A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A¯ A (¸ð  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A¯ A (¼ð  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6¼ð A A 6¸ð A A 6ð· AÇ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     HA   6Üñ A ! @  At"(°« A (Üñ  (´« å   Aj" AG\r eA0 " Bp7    6 !  B 7(   6  AÀ (Ø 6  A)Ø 7  A )Ø 7   ¼	~  Bp7   (   Aj!AÀ (Ø !A )Ø !A)Ø !@@ !   6  7  7 @@@@@@@@@@@@@@@ A9J\r @ A`j\r\r  AwjAI\r AG\rAÀð A  @ AFj	 @ A¥j\n\r  Aj  A6   A6   A6   A6   A6   A6   A6   A\r6   A6   A6   A6   A\n6   (!@@@@ "AÜ F\r  AF\r  F\r@ ( "Aj (G\r    ( ! ( j :   E\r !@ ( "Aj (G\r    ( ! ( j :   E\r  ( Aj"6  ( jA :   @ ( "Aj (G\r    ( ! ( jA :     6 A )Ø 7 A)Ø 7 @ "AwjAI\r @@ A`j  AÜ F\r     6  A6  A )Ø 7 A)Ø 7 @@ "A*F\r  A/F\r  A6   @A*  "A/F\r   AjA~O\r A\n  @ APjA\nI\r  A rAjAI\r  A]jAI\r  AÀ F\r  Aß F\r   A 6   (!@@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :   "A rAj! APjA\nI\r  AI\r  A]jAI\r  AÀ F\r  Aß F\r @ ( "Aj (G\r    ( ! ( jA :  @ AwjAI\r  A F\r      6 A )Ø 7 A)Ø 7     (A (Üñ é "6@ AG\r   A	6   A6 ÁÕ "Ö    (Ú   Ö @  ( "AG\r @  Ö @  (AG\r    Û   Ö   ( "AF\r @ AG\r   Ü   ( !@ AG\r @   Ý E\r  Þ  ß   à  Ù @@@@@  ( "AG\r A !@ !@  ("AxjAI\r  AK\rA tA°qE\r@  Ö @  (AG\r   Ö @  ( "AG\r   Ü   ( !@ AG\r     Ý   à A !  ( A\rF\r  Ö   ( A\rF\r  (AF\r   Ö @  ( "AG\r   Ü   ( !A!A ! AF\r  AG\r     Ý  AF!   á !@ A\nF\r  A\rG\r  Ö @  ( "AG\r   Ü   ( !A! AG\r    Ý   Ö @@  ( AG\r     Ý   A Ø   Ö A!  (A	G\r  Ö   ( AG\r  Ü    á A!A  Aq    (   (    r@  ("( E\r  Aå    (!  ( @  ("( "Aj (G\r     ("( ! ( jA :  u@  ("( E\r  Aå    (!  (( @  ("( "Aj (G\r     ("( ! ( jA :  P@  ( AG\r A!@  Ö    ( "AFj" AF A Jqk! AG\r  \r   Ö  !    ((Aj6(@@@  ( "AG\r A!  (AG\r  Ö   ( !A ! A\rF\rA !@@@@@@@  ("A{j    ((    (Ú A!  AØ   ( (    ((    (Ú    Ø   ( (  E\r@ AG\r    Ý    Ø E\r   ((    (Ú   ×   ( (   Ö   ( "A\rG\r       ((Aj6( Ú@  (,\r  !@@  ("( E\r   (  Aå     ((    (( @ ( "Aj (G\r    ( ! ( jA :  @A (¸ð  (á \r A (¸ð   ×   Aâ   Ú@  (,\r  !@@  ("( E\r   (  Aå     ((    (( @ ( "Aj (G\r    ( ! ( jA :  @A (¼ð  (á \r A (¼ð   ×   A â   S@@@@@@  ( "Ayj     Ý   Ü  AG\r  Ö  ±\nÕ !Õ ! " A !@  ("AG\r   ((!  Ö  E!  (!@ AG\r   Ö   ( AG\r   Ö    ã A ! !@@@@@  ( "Asj @ AF\r   Ö @  ( "AG\r @  Ö @@@  ("AF\r  AG\r E\r   ((    (Ú A! Þ   Ö A!@@  ( Auj   Ö   (AG\r   ((    (Ú   Aâ A!  A6,  à   A 6,	  Ö   ( AG\r   ä   à   A 6,   Û A !  Ö   ( "AF\r A !@ AG\r   Ü   ( !A!	 AG\r@  Ö  	  ( "AFj"	 AF 	A Jqk!	 AG\r  	\r   Ö A!  ((\r E\r Aâ   Ö @@  ("\r   Ö @@@  (AG\r   ( AF\r   ã   Ö   ( "AG\r  Ü   ( ! AG\r@ E\r  Aâ @ (( E\r  ß    Ý @@   Ý E\r  Þ  ß A! (( E\r ß @@  ( "	AF\r  	AG\r  Ü   ( AG\r Aâ    Ý    ä @ AF\r  AG\r  Ö   ("	AK\r  Ö @  ( "AG\r   Ü   ( ! AG\r  ((\r@@ 	AK\r  E\r Þ  ß   ((\r  E\r  !@@  ("	( E\r   	(  Aå     ((    (( @ ( "	Aj (G\r    ( !	 ( 	jA :  @A (¼ð  (á \r A (¸ð  (á \r   à   ( AG\r  Aâ     à A!  ( (  Ù  Ù    ­# Aà k"$ @ At"(ðÕ E\r   (,\r  AðÕ j!@  (( E\r  "  ((  Aå     (( @ ( "Aj (G\r    ( ! ( jA :    ( (    ( E\r  (,\r    ((    (6   )7   ) 7  (60  (: 4   Aà j$ d    ((6(   (6   )7   ) 7    ( 6    (6  ( ((   ( (( õÕ !@  Ö @@@  ( A\nF\r   (AG\r   ã   Ö   ( "AG\r  Ö @@  (\r   Ö @  ( "AG\r   Ü   ( ! AG\r  (Ú  Aâ    Ý   (Ú  Aâ   Ö   ( ! AF\r   à  Ù Ï  æ !@@A - äñ E\r A (àñ !A A "6àñ  A Aü A A: äñ @  Atj"( "\r A " 6  6   6 A 6   6 @ "( "\r A " 6  6   6 A 6   6 \\A !@  -  "E\r @ At"AþqAr  Aq Aÿqs!  - !  Aj!  \r  A·¼lA	vAÿ q!   æ !@@A - äñ E\r A (àñ !A A "6àñ  A Aü A A: äñ @  Atj( "E\r @@  (G\r    (« \r  ( ( "\r AjA ! @A (àñ E\r @@A (àñ   Atj( "E\r @ ( !   ! \r   Aj" AG\r A (àñ  - "    ( ç !     :AÏ¢ à " AÈ 6  AÀ¬ 6  A6  AÀÖ 6  « ! @ "E\r @@ -  A(G\r A(!@@ ì E\r @@@ Aÿq"Awj"AK\r A tAq\r E\r - ! Aj! @@ Aÿq"AwjAI\r  A G\r - ! Aj! @ Aj!@ - "AJ\r  ! A\rK\r !A tAü qE\r AXjAI\r A F\r ! A:G\r @ "Aj! - "A:F\r  ì E\r@@@ Aÿq"Awj"AK\r A tAq\r E\r - ! Aj! @@ Aÿq"AwjAI\r  A F\r  ! - ! Aj!    í  "\r    BA !@  - A rAä G\r   - A rAå G\r A!  - " Aæ F\r   AÆ F! ¢@@@ -  AYj  - A rAñ G\r - A rAõ G\r - A rAï G\r - A rAô G\r - A rAå G\r@ - "AwjAI\r  A G\r Aj!@@ -  "AwjAI\r  A G\r Aj!  Aj!@@  ( "Aj!  (!@ -  "A\rK\r A tAü q\r@ A`j"A	K\r A tAq\r@  G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   Aj! @  G\r      ( !  ( jA :  @  ( E\r   AÀÖ A ß     h# Ak"$ A !@  A-© "E\r   AÚ    k³ \r    6 AAÝ¤   A! Aj$    A    :AäÁ à " AÉ 6  AÜ¬ 6  A6  AÐÖ 6  Ã ! @ "E\r @ !@@ -  "AwjAI\r  A F\r @ E\r @ A-G\r  - A-F\r Aé§ ¼ "E\r @ A=© "\r  A	j!  A(©   ÷     ÷  "\r Aj!    @   O\r @  "Aj!  ,  "Arj! A F\r  AzK\r @ " Aj!  ,  "Arj! A F\r  AzK\r    O\r @@ ( "Aj (G\r    ( ! ( j -  ":  @ E\r   ( Aj"6  ( jA :   Aj"  G\r @ ( "Aj (G\r    ( ! ( jA :   AÐÖ A ß   A A A (èñ   j6èñ A A (ìñ  j6ìñ A A (ðñ  j6ðñ _@@Aà (Ø A(Ø r\r A ! Aè (Ø "E\r@ -  A-G\r  - E\r AÐ « \rA!   £   (  ô  Ajµ "Ä ± î È Å Aù A ¬  Ã °  û  · è   þ Ê ï ó A   ô# A k"$ A !A(Ø !@@@@@  ¸ EAä (Ø "A Gr"\r  \r@¯ E\r   6AAöä  Aj AÔ (Ø \rAÌ (Ø E\rAð (Ø \r \r A!A!A !A !@A(Ø "E\r ¥ !  6@  ¸ \r A !Aúô A ¬   ¸ \r @  ¹ ü !  º   Ã   r!  ¸ E\r @ E\r Aú A ¬ @@ -  A-G\r  - \r A ( A ý !@ A»¢ Ã " \r   6 AA¨ï     A ý !  ­   rA G!@ \r Aô A ¬ A ( Aý  rA G!@ AÔ (Ø Er\r Aå þ !@@ \r A ! ¥ !    6@ E\r    E\r  ¥ 6 Ajÿ  A j$ # AÀ k"$     !@@  ¼ E\r    60A  A0j¬ A ! @ (E\r A(Ø \r    6 Aè  A j¬ A ! @ (\r    6 AAàï   A ! @ (E\r   þ ! @ (\r    6A  Aj¬ A !   ÷ !  ¡  AÀ j$   ­@  \r A   ¶ " Ã A !@  ¸ \r A !A ( !A(Ø !@  ¹ ü !@ E\r @ E\r   Î  ¯   r!  º   Ã   ¸ E\r   ·  õ# AÀ k"$ @@  £ E\r    60AÈ  A0j¬ A !@AÔ (Ø \r    6 A­  ¬ A !   6 Aæ  A j¬ @@@   "E\r   "\rA !   6AAÓî  Aj A !A !@@@ - A.G\r  - E\r - A.G\r  - E\r Aj!@@  -  A.G\r   - \r   !   ¨ ! (ü !    r!  "\r  ¨  AÀ j$  ¯|# Ak"$  Aà jAjA (ðñ Am6  A (èñ "6` A (ìñ "6h A Aî  AF6d A Aî  AF6lA(°ê !A(°ê !A (ü "Aþ¾  Aà jÄ    (  ( k·D    .A£"9P Aµ  AÐ jÅ @ D        a\r  A (ðñ · £üA\nv6@ AÌæ  AÀ jÄ   j!A\n È  A(°ê "60 A Aî  AF64 A»·  A0jÄ @AÄ (Ø E\r   6  Aæ  A jÄ A\n È @ E\r AØ (Ø E\r   6 A Aî  AF6 Aö½  AjÄ    (  (k·D    .A£9  A£  Å A\n È  Aj$ EA¹ à " Aä¬ 6  A6  AàÖ 6  AÊ 6  Að¬ 6  æ ! @ "AF\r A !A!A!A !@ !@@@ \r  !A!@ \r A !A ! A	G\r  A! !A!A !@@@@@@@@@ AJ\r A! Awj				@@@ A9J\r  A`j A:F\r Aû G\rA  A !	 A ! A(F\rA ! E\r  E\r    A!A !  ("A´° « E\r \r@ AÕ´ « \r   E\r @@ "Awj"AK\rA tAq\r     A !  AàÖ A ß @ A « \r   E\r @@ "Awj"AK\rA tAq\r     @@ "Awj"AK\rA tAq\r @@A£å  A÷ E\r A  A:F!@ "A=F\r    A+G\r A!A !A !	 A=G\rA !  AàÖ A ß  A !A !A !A! A!A!A !A !A­ì  A ! ! "AG\r    ,@ " AÜ G\r  " A\nG\r  !   &@@ " AF\r  A\nG\r A\n Â# Ak"$ A(Ø !  , !  ,  !A! @@@@@ " G\r   Aj! @  G\r   Aj!  AF\r A\nF\r  A J\r  AG\rA8(Ø (!   6  6   6 Aïó  ¬  Aj$ 0 @  \r A @  á E\r AAñÂ   A÷ A G½  @   E\r @@ ( "Aj (G\r    ( ! ( j  :  @  E\r   ( Aj" 6  (  jA :   "  \r    @ ( " Aj (G\r    ( !  (  jA :  /A¹Á à " A6   AË 6  Aü¬ 6  V   Aé AÑ A»§ A î   AÍé AÑ A»§ A î   Aî AÑ A»§ A î EAþª à " AÌ 6  A­ 6  A	6  AðÖ 6  AÍ 6  # Ak" $  !A8(Ø ("± ! !@@  Aj"j-  A.F\r A J\r  !@ AH\r  !@@@  j-  "AÜ F\r  A/G\r Aj! AJ! Aj! \r A !   j  k @ ( "Aj (G\r    ( !A ! ( jA :  @ ("-  "AjAÿqAæI\r   A`j:   AðÖ Aß   @ At 6¬ú  Aj"AG\r A !A  6 A  6 A  6ú A  "6ú  AÃ     6 !A AÎ 6ú    6@  Aj "A/F\r @  ( A (ú     Aj "A/G\r   A (ú  A (  A (  A (ú  @ At(¬ú   Aj"AG\r   Aj$ ëA A6øõ A A6øô A A6ô A B7øó A B7ðó A A6èó A A6¼ó A B7´ó A B7¨ó A A6ó A B7ó A A6ó A   6¬ A A6ðõ A ! @  At"(­ A (¬  (­ å   Aj" A*G\r  @@@@@@@@@@ 										  Agj@A (ú E\r A A 6ú  A A ( 6ú @A (ú E\r A A 6ú  A AÏ 6 A AÏ 6ú @A (ú E\r A A 6ú  A AÐ 6 A AÐ 6ú @A (ú E\r A A 6ú  A AÑ 6 A AÑ 6ú A A 6ú  "AK\rA tA9qE\r @A (ú E\r A A 6ú  A AÒ 6ú @A (ú E\r A A 6ú  A AÓ 6 A AÓ 6ú @A (ú E\r A A 6ú  A AÔ 6ú A A 6 ªA !@@@@@@@@@@@@@@@  (!@@@ E\r  -  "\r   "6 \r A/@ AßqA¥jAÿqAæI\r   (  @@  ("-  "Aß F\r  AßqA¿jAÿqAK\r@  ( "( "Aj (G\r     ( "( !  (-  ! ( j :    ("-  E\r   ( " ( Aj"6  ( jA :    (!@@ Aj!@ - "AFjAÿqAõK\r  AßqA¿jAÿqAI\r  Aÿq"Aß F\r  A\'G\r@  ( "( "Aj (G\r    -  !  ( "( ! ( j :   ! -  E\r   ( " ( Aj"6  ( jA :   !    6@  ( "( "Aj (G\r     ( "( ! ( jA :  A  ( (A (¬ ç " AF@ AFjAÿqAöI\r @   Aj"6 - ! ! AFjAÿqAöO\r @ Awj"AK\r A tAqE\r @@ AÿqAwj"AK\rA tAqE\r - ! Aj!    6@ At(ò E\r     Aj!@ A(F\r @ AÚ J\r @ A^j\r	\n  AEj\r\n\r@ A¥j\r\r  Aj@ -  A*G\r       Aj6A   6A    6A!   6A"   6A#   6A$   6A%   6A+   6A\'   6A*@ -  "E\r Aj!  A"Gr! AÜ F! Aq\r    6A(   6A-   6A.A (  ! @@  AH\r  Aj" At"( ú \r A   6  A  A ú j" (6ú   (   (A AÎ 6ú A A 6  Aó# Aà k"$ @@@@@ Abj  A%G\rA AÕ 6ú A AÏ 6ú A A 6ú A AÏ 6ú A AÖ 6ú    A   A A AÎ    A A\'6ú A A6ú A A× 6ú A AØ 6ú     Aà j$ ¨# Aà k"$ AÐ !A"!AÖ !@@@ Abj    A    A (ú   ( AÙ !A\'!AÚ !A  6ú A  6ú A  6ú  Aà j$ }# Aà k"$ @ AG\r    A   A (   ( A AÛ 6ú A A\'6ú A AÚ 6ú  Aà j$ £# Aà k"$ @@@@@@ Aej  Aoj   A   A AAÎ    A AÜ 6ú  AF\rA AÎ 6ú   Aà j$ ö# Aà k"$ @@@@@ AJ\r  Aoj@@ Aej  A)G\r   A   A AAÎ    A AÜ 6ú    A   A AAÎ    A AÜ 6ú A A6ú  AF\rA AÎ 6ú   Aà j$ O# Aà k"$ @ AG\r    A   A AÎ 6ú  Aà j$ ë  (!  (  A !@  ("-  At(ò E\r @@  ( "( "Aj (G\r     (!  ( "( ! ( j  j-  :  @  (" j-  E\r   ( " ( Aj"6  ( jA :    (!  Aj"j-  At(ò \r @  ( "( "Aj (G\r     ( "( ! ( jA :      ( j6@ AK\r A&A\'A) -  " A=F  Aü F@@ AG\r  -  A-G\r A,!  - A>F\rA)!   »  (Aj!A !A!@@ E!@@ Aq\r@ -  "\r    "6A ! \r@@ E\r  A)G\r A!A !@@ A(G\r  - A*G\r    6     (!A ! A*F!A! Aj!   6 A A (ú 6ú G @@@ A (ú G\r A (ú ! AG\r AÎ !A  6ú ¼   (    At"(øÖ 60   (ôÖ : 4@A (  "AH\r @@@ Aj"At"(¬ú "("E\r  -  \r AK! ! \r A !@ A ú j("AK\r  At(à¯ !   6H   (6Lç~@A (  "AH\r A¿¿ A ¬  At"A¨ú j 6  A¤ú j 6  A ú j"  6 @@ AH\r  !@@ Aj"At(¬ú (" E\r   -  \r AK!  !  \r A!@ \r A  Aj6   (  (!@@ A H\r   At"(¬ú (  A ú j!@A (  AtA¬ú j( "( Aj (G\r   A (  AtA¬ú j( "( ( jB®Þùòå 5"B§A$ BT:  A (  AtA¬ú j( " ( Aj"6  ( jA :  A (  AtA¬ú j(  (   ( A A (  Aj6  º @@@ E\r  A#F\r AG\r@  ("-  A¥jAÿqAæI\r A (   A¨ A ( A A AÝ 6ú A A× 6ú A AØ 6ú A A&6ú A AÏ 6ú A AÞ 6ú 0 @ A (ú G\r A A (ú 6ú    GA (ú !@@ AG\r A AAÎ     A AÎ 6ú @ Aaj"AK\r  At"(ü¯ " (  (° j6 @@@ A (ú G\r A ( \r A ( \r A ( \r A (ú ! AG\r AÎ !A  6ú Ó @@@ AkjAI\r  AF\r A	G\rA A,6ú A AÚ 6ú A AÛ 6ú A AAÎ A (  A AÎ 6ú A AÎ 6ú A AÚ 6ú A A 6ú A A ( Aj6 A (  A AÎ 6ú ø# Aà k"$ @@@@ AYj A Aß 6ú  AG\rA (ôñ E\r   A   @@  (-  "Aþ F\r  A?F\r A:G\rA AØ 6ú A Aß 6ú A A\'6ú A Aà 6ú A A :   A Aá 6ú A A :    Aà j$  @@@@@ AZj A AÎ 6ú  A A 6ú A¨  A (  A A× 6ú  AF\rA¨  A (  A A× 6ú A AØ 6ú A A&6ú     A¨  A (  A A× 6ú A AØ 6ú A A&6ú # Aà k"$ @@@ A$F\r  AG\r   A   A A$6ú A A*6ú A AÞ 6ú Aâ ! AÎ !A  6ú  Aà j$ Q @ A (ú G\r A A (ú 6ú @ A (ú G\r A AÎ 6ú    ý @@@@@@@@ Axj  Ahj A Aã 6ú A A6ú A AÖ 6ú A Aß 6ú A Aß 6ú AAAä    A Aä 6ú  AF\rA Aå 6ú   © A (ú  A AAå A  A AÎ 6ú A A 6ú Ö# Aà k"$ @@@@@ Abj A -   \r@A (ôñ E\r    A   A A:   A A (¤ Aj6¤ A A (¤ Aj"6¤  \rA AÜ 6ú @ A)F\r A (¤ \rA -   AqE\rA AÜ 6ú      @  ("-  A:G\r A AÜ 6ú A AÕ 6ú A (¤ \r A -   AqE\r A AÜ 6ú @@ -  "Aþ F\r  A?F\r A:G\rA AØ 6ú A Aß 6ú A A\'6ú A Aà 6ú A A :   A Aá 6ú A A :    Aà j$ Ï# Aà k"$ @@@@ Abj A -   \r@A (ôñ E\r    A   A A:   A (¨ \rA AÜ 6ú A A (¨ Aj6¨ A A (¨ Aj"6¨  \r A AÜ 6ú  Aà j$ Ï# Aà k"$ @@@@@ A\'J\r @ Abj  AF\r AF\r@@ AXj @A (ôñ E\r    A   AAAß    A AÜ 6ú @A (ôñ E\r    A   AAAß    A AÜ 6ú @A (ôñ E\r    A   AAAß    A AÜ 6ú  A Aå 6ú  Aà j$ > @@ AF\r  A,G\rAAAä A  A Aß 6ú «  @@@@@@@@@@@@@@@ +\r\r\r\r\r\r	\r\r\r\r\r\r\r\r\r\r\r\r\n\r   \r \r\r\r\rª A AAß A  A Aß 6ú « A A$6ú A AÚ 6ú A Aå 6ú A A ( Aj6 A Aß 6ú AAAå A  A Aß 6ú « A Aã 6ú ª AAAå A  A Aß 6ú AAAå A  A Aß 6ú AAAå A  A Aß 6ú ª A Aä 6ú AAAä A   "AK\rA tA9qE\r A AÖ 6ú A Aß 6ú A A,6ú A A6ú    ]@A (  " A J\r A AÎ 6ú A   Aj" 6  A   At" (¨ú 6ú   (¬ú  @@A (  " AH\r @@  Aj"At"(¬ú "("E\r  -  \r  AK! !  \r A AÎ 6ú A A 6  A  6  A  A ú j(6ú   A# Ak"$ @A (ÜØ E\r   6   Ú  Aj$  @  ( "E\r  Ú   A 6 5 @A (èØ \r A AÍÇ A¦ A (ÌØ  6èØ  A (ÔØ EA - ° Asq# AÀ k" $ @A (àØ E\r A (Ø E\r   A¸ 60AAË   A0j A A 6Ø @A (ÄØ E\r ù E\r   Aé­ 6 AA¤   A j @A (Ù E\r @A (Ù E\r   A» 6AA´   Aj A A 6Ù A (èØ E\r   A» 6 AAµ      AÀ j$ v@  " A¤  "¼ E\r Aºú A ¬ A A6ÌØ A A6Ù A A 6Ù A A 6ØØ      ?A "A 6 B 7 B 7 B 7     6  ³  ó@  ( ¥ \r   ( ¤ !  A 6@ -  A-G\r  - !  A6@ A-G\r   A6@@ Aj"A=© "\r     6A !    k"Aj "6   µ   ( jA :   Aj!   6  A 6   Aj6  ´    6  B 7  A 6¨    ("Aj"6 ,  !    Aj6  A : 	   : @AÀÁ  A\n÷ \r   A 6@ -  \r   ( ¦ A !@  ( ¥ \r   ( ¤ !  A 6   6  A 6   6?A "A 6 B 7 B 7 B 7    ¡ 6  ³  ?A "A 6 B 7 B 7 B 7    £ 6  ³  1   ( §   A 6  B 7  B 7  B 7    * @  ( ¥ \r A @  (" \r A  -  E   ([@  ("E\r  -  E\r   ´   ( ¦ @  ( ¥ \r   ³   B 7  A 6  B 71A !  ¦ ! @A (ìØ "E\r    ä ! QA !   !@A (´ "E\r   å "\r A !   F\r A (´   å ! òA !@A (ÀØ "E\r   ± !@ E\r  A 6  Þ E\r  Aj!A !@@A (ÀØ  ß "("   ³ \r A!  ( "	F\r  j"-  !@ 	 G\r  AÿqA+G\r  E\r A6 A AÿqA=G\r A ! E\r  Aj6 A A ! Aj"A (ÀØ Þ I\r  ¢# Aàk"$ @  (E\r @@  (E\r   (!@@  ("\r   6ÀAÒõ  AÀj¬   6Ô  6ÐA¿õ  AÐj¬ A !@@  Al"(°° « \r A!@A tAÖq\r A - ¸ E\r   6AA¾µ  Aj  A°° j!@ -  E\r A ! ¿ \r A! À \r   6A!AAà¥  Aj  ( 6  Aj"AG\r A !@@  Al"(À± « \r  AÀ± j!@A tAþq\r A - ¸ E\r   6 AA¾µ  A j    (   Aj"AG\r   ñ \r  ï \r  6°AA  A°j   (!@ "Aj! -  "A F\r   (!@@@ \r   6àAâõ  Aàj¬ AÀÁ  ,  "A\n÷ \r  6ô  6ðAñõ  Aðj¬ AÀÁ  ,  "A\n÷ E\r -  \r   6ÐAA¾¥  AÐj @@@@@@@@@@@@@@@@@@ Aÿq"Aà J\r @ Aºj		 @ A®j  AAj Aj\r  Á  A A6ÈØ @A - ¸ E\r   6 AA¾µ  A j A A6ÌØ A A6Ù A A 6Ù A A 6ØØ @A - ¸ E\r   6@AA¾µ  AÀ j @@A (èØ E\r   60AA¾  A0j A (èØ "E\r  A A 6èØ  -  A-G\r  -  E\r AAÓí A  A   6èØ \rA A 6ÈØ @ ¢ E\r  Aè 6pAAê  Að j @ AÎ « \r Â   -  A+F"j!@A (ìØ \r A Ö 6ìØ Aü A ¬ A (ìØ !  !@ \r AÂø A ¬  Û A¾ò A ¬ @ -  "E\r @@ A.G\r  Aj! ! E\rA !@ A.© "E\r @ A :   -  !  6`  Añè  6dAé  Aà j¬    × AÐò ! Aj"A.© "\r  -  !  6P  Añè  6TAé  AÐ j¬    × @A (ÜØ E\r Añ A   æ A\n   @AÇ  ,  "A÷ E\r @  AÀ Fj"Ý "\r   6AAï  Aj @A (ÀØ "\r A  6ÀØ   Ù @ A-G\r  -  \r @A (ÀØ "E\r  Ú A A 6ÀØ A´ô A ¬ @  "A Á "E\r @  !@A (ÀØ "\r A Ö "6ÀØ   ×   (6A÷  Aj¬ A A Á "\r   \n@A (äØ E\r   6 AA¾  A j A (äØ "E\r   A A 6äØ A   6äØ 	A A6ÐØ A A6ÐØ A A6ÔØ @A - ¸ E\r   6°AA¾µ  A°j A A 6ØØ A A6ÜØ @A - ¸ E\r   6ÀAA¾µ  AÀj A A6àØ  Aá F\r  6 AA   @A - ¸ E\r   6AA¾µ  Aj A A6ÄØ   º  Aàj$ QA!@  A±Ñ § E\r   AÂ© § E\r   A¤ § E\r   A¦° § E! QA!@  AÑ § E\r   A § E\r   Aß § E\r   Aí¨ § E! / Ñ A\n Ò A\n Ó A   M A A ¹ Ü 6ìØ @A (ÜØ E\r A¤ñ A  A (ìØ æ A\n A A : ¸ @@@  ( ¥ E\r   ("E\r -  E\r  (E\r  ¾  @@  ( ¥ E\r   ("E\r -  E\r  (\r A A: ¸ «@  (E\r A (ü !@@@@@  ("-  AÖ G\r  - E\r A² « \r  ¾  A¤ « \r  (AíÈ « \rAÇô A2A × A A: ¼   º   (\r ¯# Ak" $ @A - ¼ \r AòÈ à !Aÿ¯ Æ Aõ¯ Æ @ E\r  Ç Aå Ç @@A (ÌØ E\r AÆÇ !AÆÇ à "\rAÌÇ !AÌÇ à "E\r -  E\r  ² !A®û A ¬  Ã  ( §  A 6 B 7 B 7 B 7   A - ¸ E\r    6 AAÇ¸      Aj$ â# AÀ k"$ A !A   6Ä @@A (À Aæ â E\r  AÚ¾ 64   60AÑö  A0j¬ @  A»¢ Ã "\r  A¼ 6   6 AÑö  ¬  ¶ !   !A (À  ×  A¹â 6$   6 AÑö  A j¬  Ã @A - ¸ E\r    6AAö  Aj  ( §  A 6 B 7 B 7 B 7    ­ A! AÀ j$  $   Aª ¨ " (Æ    ÓA Ö 6À Aõ A ¬ Â A±ü A ¬ ç Añû A ¬   A É   A É   AÏ É   A×¹ É   Aõ¡ É   Að É   AÑ³ É   AÂÇ É   AÆ³ É   Aº É   Aø É   AÈ É   Aã É   A¼¯ É   AáÈ É   AÒÇ É   A£É É   AÖÇ É   A§¤ É # A0k"$ @@@ -  "AÀ F\r  \rA (´ "E\r Ú A A 6´ @ Aj"Ý "\r   6 AAï  A j @@A (´ "\r A  6´   Ù   6A¬ö  Aj¬   !@A (´ "\r A Ö "6´   ×   6 Añö  ¬  A0j$ ¤@A (èØ " E\r    A A 6èØ @A (äØ " E\r    A A 6äØ @A (Ù " E\r    A A 6Ù @A (´ " E\r   Ú A A 6´ @A (ÀØ " E\r   Ú A A 6ÀØ @A (ìØ " E\r   Ú A A 6ìØ @A (ðØ " E\r   Ú A A 6ðØ @A (À " E\r   Ú A A 6À # Ak"$ @@A (ÌØ \r    6 AAð¦     ! @A (ðØ "\r A Ö "6ðØ    × A A: °  Aj$ }# Ak"$ @@@@@ -  Aj A A 6ÐØ A A6ÐØ A A6ÐØ    6 AAà¥    Aj$ Ú# Ak"$ @@ -  AUj  A B 7Ø A!@ !@@A! "Aj!@@@ -  "Að J\r @ Aæ F\r @ AUj A !A  6Ø  Añ G\rA  6Ø  E\r   6  À6 AA ¦     Aj$ þ# Ak"$ @@ -  AUj  A B 7Ø A B 7Ø A B 7Ø A B 7¤Ø A A 6¼Ø A A 6°Ø A!@ ! Aj!@@@@@@@@@@@@@@@@@@ -  "AÒ J\r A! !@ AUj  AË F\r \r Aj$ @ Aj	  A­j	\rA ! !A  6Ø A  6Ø \rA  6Ø A  6Ø A  6¤Ø \nA  6¨Ø 	A  6¬Ø A  6°Ø A  6´Ø A  6 Ø A  6¼Ø A  6¸Ø  Aá F\r   6  À6 AA ¦   A  6Ø  ! ! IA !@A (Ù "E\r   A A 6Ù @ E\r   !A  6Ù # A0k"$   A,j6 @@ A°  A j£ A J\r    6 AAà¥   @ (,"AK\r A  6ôØ    6AAþ¥  Aj  A0j$  # AÀ k" $   AÇ 6<  A¡Ð 68  Aù 64  A± 60Aö   A0j   AìÐ 6$  AÁÐ 6 A§÷   A j   A¦ 6  A 6A»÷   Aj A !@@@@  AÌñ A     AtA¹ j( 6  AÐò A  6 Aª     Aj! A\n   AÀ j$ :# Ak" $    6 Aû      Aj$ gA (ÌØ ! AØ !A !@@@  E\r  At(À³ E\r  A (ÌØ !  Aj"At(Ä³ ! AØ G\r ¿# A k"$ @@ Aö£ § \r A! â !@@  A­¯ « E\r   AØº « \r   6AAõ¿  Aj @@ A~G\r    6  6 AAË¦   A  6Ù  A j$ ³# A k"$   !Aëñ A ¬ @ E\r A !A!A! !@ A,© !@@@@ -  AUj  Aj!AÓò !A !A !A! Aj!AÍò !A!@ AF\r  !A !A í A!@ E\r  A :  @@ -  \r  !@@ A« « \r  AGí @ â "	A~G\r    6  6AAË¦  Aj  	 AGì   6  6A ! A AÐò  6 Aß  ¬ A ! Aj! \r A A ¬    A j$ Ò# Ak"$   !@@@ AÎ « E\r  E\r -  E\r !@ A:© "E\r A :   â "A~F\r Aj Aj - A+F""!@@ -  "E\r A,F\r Aj! @@  kAG\r  AÎ A² \r   á 6Aò  Aj¬  æ  á !@@ \r   6AªÏ  Aj¬  è   6pAÏ  Að j¬  !@@@@@@ -  "AXj  E\r  á 6 AAº  A j A A ¬  Aj"!@@ -  "AXj"AK\r A tAÑ qE\r  A :    6@Aü  AÀ j¬   ë   :  @ E\r  Aj!  60Aü  A0j¬   ë   ± j!A A ¬  Aj"!@@@@ -  "AÜ F\r  E\r A)G\r A :    6`Aòæ  Aà j¬   é  Aj! Aj  - A)F! Aj!   á 6PAA²º  AÐ j    -  A,Fj"-  \r AËû A ¬ ç    6  6 AAË¦      Aj$ 4 Ñ A\n A  Aóü  A   # Ak"$ @@@ -  E\r  A« § \rAò @ â "A~G\r    6  6 AAË¦    ò A   # Ak"$ @@@ -  E\r  A« § \rAô @ â "A~G\r    6  6 AAË¦    ô A    ö A   j# A k"$ @@ -  \r    6 AAöî    Æ \r   6AAÃï  Aj  A j$ µ# Ak"$ @@ ¿ E\r A A 6ØØ @ À E\r A A6ØØ @@ Aß° § E\r  A®½ § E\r  AÔ² § \rA A6ØØ    6 AAà¥    Aj$  Ñ A    A (Ä   ¥ k# Aà k"$ @  E\r   Atj"( E\r   ( E\r    (   (60  (: 4   Aà j$ AA4 "   6  /A¤ !@  A~F\r A (È   Atj( ( ! lA !@A (Ì "\r A~A (È !@A~!@  Atj( ( "E\r A~    § !@ A~G\r  Aj" I\r @A(Ø "AG\r   ¦ ä "A~G\r    !@A (Ì "E\r A (È !A !@A~!@  Atj( (,"E\r  A~  å !A (Ì !A (È !@ Aj" O\r  A~F\r A~G\rA~!    (E\r   A»¢ Ã "E\r A~!@ "   "E\r  -  A#G\r  - A!G\r  A/º "Aj Aj ! !@  @ "Aj! -  "ÀArj! A F\r  AzK\r  !@ E\r @@ AÿqA F\r ÀArjAzK\r@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj"! \r  !@ ( "Aj (G\r    ( ! ( jA :   ("A¤ « E\r @ ä "A~G\r  (â !      ­  @A (Ì "\r A~A (È !A !@A~!@  Atj( (0"E\r  A~   ä !A (Ì !A (È !@ A~G\r  Aj" I\r ¢# A k"$ A !@@A (È   Atj( "(,"\r A !A !@ Þ E\r @   ß (6  6Aëæ  Aj AÙò ! Aj" Þ I\r A (È   Atj( !@ (0"E\r  Þ E\r A !@   ß (6  6 Að   AÙò ! Aj" Þ I\r  A j$ º@A (È   Atj( "(,"E\r  Ú @ (0"E\r  Ú @@ ("\r Ö ! Ü !  6,@@ ("\r Ö ! Ü !  60@AÜ (Ø E\r   å A A ¬ # Ak" $ A !@A (Ì E\r @A¤ !@ A~F\r A (È  Atj( ( !   6 Aò   ¬  æ  Aj"A (Ì I\r   Aj$ 7 A (È   At" j( (,Û A (È   j( (0Û C  !@A (È   Atj( "(," \r  Ö " 6,   × Å# Ak"$ A !@@A (Ì \r A !@@A (È  Atj( (0"E\r    ã E\r A¤ !@ A~F\r A (È  Atj( ( !  6 Aøæ  ¬ A!A ! Aj"A (Ì I\r  Aj$  4  ! ê A (È   Atj( (0 ×  A (È   Atj(  6(CA !@A (Ì "E\r A (È !@  Atj(   6( Aj" G\r È# A k" $ A A¤ 6È Añ A ¬ A !@@ At(Ð¹   "E\r @@ ( "E\r  -  \rAAÀù A   ( \r @ (E (A GF\r    6 AAÒø       6  AÐò A  6Aé   Aj¬ A A (Ì "Aj6Ì   6$A (È  Atj 6  Aj"A)G\r A !A A ¬ @A (Ì "E\r A (È !@  Atj( A6( Aj" G\r A !@@  Atj( ("E\r     A (Ì !A (È ! Aj" I\r   A j$ A ! @A (Ì E\r @A (È   Atj( "A,j­  A0j­  (   A 6     Aj" A (Ì I\r @A (È "E\r   A A 6Ì A A 6È 7# Ak"$    6 AAÝ¤    Aj$ # A k"$ A !@  A-© "E\r @ Aj"Aè « E\r  A « \r "     k @@ ("â "A~G\r    6  6 AAË¦   @@ -  AUj  @A (È  Atj( "( \r  ("E\r (!A !@  AtjA 6  Aj" G\r  ð  At!A!@ !	@ !@A! Aj! -  "À!\n@@@ AUj A ! E\r@@A (È  j( "( \r  ("E\r (!A !@@ E  Atj"( \nGr! Aj" O\r \r  \r  	6  !  \n 	ñ \r   6  \n6AA¥  Aj    A! A j$  ¯# Ak"$ @@  AG\r A ! A (Ì E\r@A (È   Atj( "((!  ( 6  A AÇÅ  6A¹õ     Aó   Aj" A (Ì I\r   A ó  Aj$ ò# Ak"$ @@A (È   Atj( "(\r  ( E\r@ (E\r AÖò A  !A !@ ( Atj"(!@ ("\r  ("A  ! ( !  6  6  6  A A¥Å  6A³õ    Aj" (I\r    ò  Aj$ G @@  AG\r A ! A (Ì E\r@  õ   Aj" A (Ì I\r   õ # A0k"$ A ! A (È   Atj( " ( 6 AÚ  A j @  (0"E\r  Þ E\r @   (0 ß (6Aö  Aj  Aj"  (0Þ I\r @  (,"E\r  Þ E\r A !@   (, ß (6 Aì    Aj"  (,Þ I\r A\n  A0j$ ¹# Ak" $ @A (Ì "E\r A (È !A !@@@  Atj( "(\r  ( E\r ((!   ( 6   A AÇÅ  6A¹õ    A (Ì !A (È ! Aj" I\r   Aj$ É	# Ak"$ @A(Ø "AG\r   ã !@@ A~G\r    6 A¥  ¬ A !A !@A (È  Atj( ((\r    6AÅ  Aj¬ @A(Ø E\r  A(°ê !A(°ê  A j¸ @@    \r A !A<(Ø ! At!A!A !@A (È  j( !@AÌ (Ø E\r  @A (Ø E\r  A0j     AÆ : d A¸ 6` B70 A6P A0j @@@@ ("	E\r  	   ("\rA!    E!@AÌ (Ø E\r     \rA(°ê  A jÒ A 6°ê A! Aj!    \r @A(Ø E\r   AA A ø  Aj$  :A¸¬ à " A£ 6  A6  A Ù 6  Aôº 6  Õ	# Aà k" $  !A  "6Ð @ E\r A !A !A !A !A !A !A !	A !\n@A  Aj"6Ð @@ -  "\r A  "6Ð  E\r -  "E\r@ A G A Gq\r  \r A  Aj"6Ð A !@ 	E\r @ Aû G\r  Aý G\r A !	Aû !A!	 A(G\r A*G\rA(! -  A)G\rA !	A  Aj6Ð @ E\r  A\'G!A !	A!A !	@@@@@@ AYj  A;F\r@ Aû F\r  !A !Aû !A!	@ -  A*G\r A!	A !A  Aj6Ð A(!A  !A !	A !	A !A !A !	 E\rA! \r@@@@@@ \r  ! ! E\r @ -  "	\r A! 	!A!@@@ 	A F\r @@ 	Aå FÃ E\r A»¤ ú E\r 	Ã Aæ G\r Aì» ú \rA !	  (,E\r   A !A!@ E\r A!A !	A !A !A!A !A !A !A !A ! E\rA !	A (Ð "-  "\r A!@@ Aÿq"	AwjAI\r  	A F\r  !@ 	E\r @ !	@ Aÿq"á \r  A.F\r  Aß F\r  APjAÿqA	M\r  	! 	Aj! 	- "\r     k @@ E\r  \nAt"( Ù E\r  ( E\r    (    A Ù j"(60   (: 4  A  A !	A  6Ð A!A  Aj"	6Ð  - ! 	!  E\rA!A !	A !A !A !	A !A !A !@@@@@@@@ Ã "Aj	  Að F\rA !A !A  ú !A¨  ú !A³ ú !A !	A  \nAó§ ú "!\nA \n !\nA !A !A !A (Ð "\r     Aà j$ A !A (Ð !A !@  -  "E\r A !@@ ÀÃ   j-  Ã F\r A  Aj!  - !  Aj!  \r @  j" -  "á \r  A.F\r  Aß F\r A   6Ð A! :AÏª à " A¤ 6  A» 6  A6  AÀÙ 6  ¦\n# Aà k" $  !@@@ "\r  !A(Ø !A !A!@@@@ Aq\r  A¶ A³ A G!@ -  "A=G\r A ! , A rAjAK\r@@ Aj"A ¸ "E\r   k! ± !A ! Aj   µ " jA :  @@  At( » « ! A	K\r Aj! \r  E!   AèÂ « E\r AàÂ « E\r@ A#F\r @@@ Aÿq"AwjAI\r  A G\r - ! Aj! @@@@@ Aj  - Aõ G\r - Aâ G\r Aj!A! - Aó G\r  - Aå G\r @ - "AwjAI\r  A G\r Aj!@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  A° A³ \r Aj!A !@@ Aéº A³ \r @@ \r  !   Aj"!@@@ -  "AwjAI\r  A G\r Aj! @ Aÿq"AwjAI\r A F\r A;F\r@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj! @ Aµ A³ \r  Aj!A! !	@ Aß F\r  !	 A rAjAÿqAæI\r@ 	"Aj!	 -  "á ! Aß F\r  \r @@ Aÿq"AwjAI\r  A F\r  A:G\rA!A ! - A:F\r - ! Aj!  AÖÏ  A!A!@ -  "Awj"AK\r A tAq\r \r@@@ Aÿq"AwjAI\r  A G\r - ! Aj! @@@ Aÿq"A#F\r  \r "E\r@@ -  "AwjAI\r  A G\r Aj! @@ Aÿq"á !	@ Aß F\r  	\r @ AF\r  AG\r A=G\r ( \r A¢Ç   A:G\r@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj! @ ( "Aj (G\r    ( ! ( jA :  @ ( E\r @@ AG\r    ( A !	A !@@@@ -  "E\r @ !@@@@@@@@@ Aÿq"A9J\r @ AXj  A	F\r A G\r@ AFj  \r 	AF\rA !A!	 Aj! Aû F\r Aj! \rA (Ú AG\rA! E\r@ 	E\r @ Aß F\r  A rAjAÿqAæI\r@ "Aj! - "á ! Aß F\r  \r A !	 E\rA !	 Aj! - "\r  "\r A!   At"(ÄÙ : 4   (ÈÙ 60    As Er\r E\r ( E\r " (   (    (6,    AÀÙ  ß   AG A GqqAG\r E\r ( E\r " (   (  AÀÙ  ß     A ! As! "\r    E\r    Aà j$ /AùÇ à " A6   A¥ 6  AÐ» 6  þ   AÑê AéÐ Aû A î   Aë AÑ Aè A î   Aê AÑ AÁ A î   AËë AéÐ Aü A î   AÎ AûÐ Aª A î   AÆ AéÐ Aª A î   A°ì AûÐ A A î   Aåì AæÐ A A î   Aåì AéÐ A A î :Aé¨ à " A¦ 6  Aà» 6  A6  A Ú 6  ®# Að k" $  ! ! !AA !  A 6@ "E\r A !@ !@ "Aj! -  "ÀArj!	 A F\r  	AzK\r @ E\r   (!\n@ A#G\r  \nE\r@ \r         ("!@  ( jAj-  AÜ G\r    AÙò  A!@ "Aj! ,  "	Arj! 	A F\r  AzK\r   k!@ ("	AH\r  (! ( !A !@@   Alj"\r("(« E\r Aj" 	F\r   \r( J\r   @ \nE\r    Aj A !@   Aj "E\r  Aj  Aj A !@ -  E\r @@@  "-  Aä G\r  - Aå G\r  - Aæ F\r AÇ A³ E\r AÊ° A³ E\r A®° A³ E\r@ "Aj! -  "	Àá ! 	Aß F\r  \r  	\r   A 6@@@@@ Aéð A³ \r  Aj!@ "Aj! ,  "	Arj! 	A F\r  A{O\r @ Að A³ \r  Aj!@ "Aj! ,  "	Arj! 	A F\r  AzK\r   A6    !@ Aèð A³ \r  Aj!@ "Aj! ,  "	Arj! 	A F\r  A{O\r    Aj "\r Aáð A³ \r Aj!@ "Aj! ,  "	Arj! 	A F\r  AzK\r    Aj "E\r  (!    ! E\r "    !@ "	Aj! 	-  "	ÀArj! 	A F\r  AzK\r @ 	A(G\r @@@ -  "	E\r  	A)F\r@ ( "Aj (G\r    ( ! -  !	 ( j 	:  @ -  E\r   ( Aj"	6  ( 	jA :   Aj! "E\r@ ( "	Aj (G\r    ( !	 ( 	jA :    ( Aj"	6  ( 	jA :   @ ( "Aj (G\r    ( ! ( jA :    Aj (   Aã : D  AÇ 6@@ ( E\r   AÇ Aé§  6X   (6\\   (6T  Aj   A !@   "E\r  A(© "E\r A! Aj!@@@@@@ -  "	AXj  	\r Aj! Aj! Aj! A J\r  A :   ® !  Aj (   Aæ : D  Aé§ 6@@ ( E\r @@ \r Aé§ !  Aí : D  A¢ 6@AÇ !   6X   (6\\@@ ("-  Aß G\r  - Aß G\r  AÉÂ « E\r   A6,  AÊ± 6H  AøÀ 6H  Aj  E\r     (!@@@@@ ("	AN\r A !A ! ( !A !@   Alj"( L\r Aj" 	G\r   	G\r ( !@@ 	 ("N\r   	Alj(! 	!  Aj"6   Al 6  ! ( " ("Alj 6  Aj6  (   AljA 6 (  	Alj!  Aj6 ( (   6   E6 A=© "!@ E\r @@ Aj!@ - "	A\'J\r  	E\r ! 	A#G\r 	A=F\r ! 	A(G\r @@ Aj" I\r ,  "A F\r  ArjAzK\r @ ,  "á !	@ Aß F\r  	E\r Aj" O\r @ , "Aß F\r  A rAjAfI\r !@  I\r @@ ,  "	A F\r  	ArjA{I\r Aj" O\r  Aj G\r    Aj"-  "Àá !	@@ Aß F\r  	E\r@@ ( "	Aj (G\r    ( !	 -  ! ( 	j :  @ -  E\r   ( Aj"6  ( jA :   - "Àá !	 Aj"! Aß F\r  ! 	\r @ ( "Aj (G\r    ( ! ( jA :  @    \r A ! ( \r  Aj (   Aö : D  Añ¸ 6@@ ( E\r   AÇ 6X   (6\\  Aj A !  A£ ¼ "E\r @ , "A F\r  ArjA{I\r Aj!@ "Aj! ,  "	Arj! 	A F\r  AzK\r  !	 !@  "-  E\r @  	  "  @@ ("-  Aá G\r  - Aó G\r  - E\r@ 	("-  Aá G\r  - Aó G\r  - E\r 	A Ú Aß  -  \r  	    "\r       @ (AH\r A !@ (  Alj(  Aj" (H\r @ ( "E\r       Að j$ G @   ( ¼ " E\r @ A 6   Aj  " E\r  Aj ( ¼ " \r ô@@@@@@@  -  "A"F\r  A\'F\r \r  - A"G\r  - A"G\rAð !  - A\'G\r   - A\'G\r Aýí !A !  - "E\r  Aj!@@  ! ! ! A !@ \r A! Aÿq"AÜ F\r A !  F\r  Aj!  - "E\r  - E\r Aj!   Aj!    6   A É@@@  -  "A^j"AK\r A tA#qE\r   Aj!A !  - "E\r@@  ! ! ! A !@ \r A! Aÿq"AÜ F\r A !  F\r  Aj!  - "\r  Aj!  - !  ! E\r@ Aß F\r  A rÀAjAeK\r   Aj!      A!@  (AN\r A A !@   ( "( L\r @@ Aq\r  Aå    ((  (!@ Aj"  (N\r A !   (  Alj"( J\r E!   !@ "Aj! -  "ÀArj! A F\r  AzK\r @A»¤  A³ \r  Aj!@ "Aj! -  "ÀArj! A F\r  AzK\r Aà©  A³ \r A @@@AÇ  A³ E\r A ! E\rA ! A6  Aj!@ "Aj! ,  "Arj! A F\r  A{O\r @A ! AF\r Aj! !@ Aÿq"E\r@ A(G\r    A=F"\r@ A F\r  ÀArjAzK\r  - ! Aj! E\r \r@ "Aj! -  "ÀArj!  A F\r   AzK\r  !@ " Aj!  -  A*F\r  \r  ô    -  "Àá !@@ Aß F\r  \r   !@@ ( "Aj (G\r    ( !  -  ! ( j :  @  -  E\r   ( Aj"6  ( jA :    - "Àá !  Aj"!  Aß F\r  !  \r @ ( " Aj (G\r    ( !  (  jA :   @A (Ø " E\r    @A (Ü " E\r    @A ( " E\r    @A ( " E\r    @A (à " E\r    ç# A k"$ @A (è "E\r  ­ A A 6è A   A¬Á Ã "6è @@ \r    6 AAï   A !    !@A (Ø "E\r   A    6Ø @A (Ü "E\r   @@   G\r A A 6Ü A  "6Ü       Asj A (è A¨ ¸ A (è Að ¸ A  6 A B7 A A 6ä A A 6ì @A (à "E\r       A A 6  á !   6  6 Aîð A A ( 6Aåù  Aj¬ A!  A j$   Þ@A ( "E\r   A   6 @A ( "E\r   @@@A(Ø E\r   (§ E\r  ( !  (A(°ê ª !A  6 @  ( "A(°ê M\r A 6°ê A   (» 6 A   (ã 6  q@A (è " E\r @A(Ø E\r A (Ø (  ! A A (ì Aj  (ø A (è !   ­ A A 6è \r A   6 ª@A ( " \r A (ä ! @@@@  E\r A   Aj"6ä A  A   -  "" 6ä @@ " E\r A   (" 6ä A (ä ! A !  \r A! E\r  A A 6   û# Aà k" $ @A (à "\r A  "6à   A (Ø !A(Ø !@@@@@A (è Ø "AF\r A ( E\r @A A )° 7ø A A )¨ 7ð A A (ì Aj6ì A A ( Aj6 A A 6  A#G\r E\r@A (è Ø "A	F\r  A F\r @@@ APjA	K\r  A (è É  Aì G\rA (è Ø Aé G\rA (è Ø Aî G\rA (è Ø Aå G\rA (è Ø "A F\r  A	G\r@A (è Ø "A	F\r  A F\r A !@ APj"A	K\r @ A\nl j!A (è Ø "APj"A\nI\r  A (è É @ A F\r  A	G\r E\r  !@A (è Ø "A	F\r  A F\r @ A"G"\r A (è Ø !@@ AF\r@ A\nF\r @@ \r  A"G\r A	F\r A F\r@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :  A (è Ø !A\nA (è É @ ( "Aj (G\r    ( ! ( jA :  @@ ( E\r  (ã A~F\r@@@ (§ \r A (Ü "\r  ! ( (¨ !  A  Aj6 @ E\r  AG\r  ( E\r    (    AÆ : 4  A¸ 60  B7   A6      A (è Ø "AF\rA ( \rA (è A¨ Ò A (è Ø !@@@@ Avj A A6 A (è A¨ ¸ A\n!@A (è Ø "A\nF\r  A (è É A\r!A A6 A (è A¨ ¸ A\n! AF\r@A (à "( "Aj (G\r   A (à "( ! ( j :   E\r A (à " ( Aj"6  ( jA :   A\nG\r A (à "( !A !A A6 A (à "( "E\r@ Aj (G\r   A (à "( ! ( jA :  A (à !  Aà j$   @@ "AF\r   G\r  %@ " \r A   (!    °# Ak"$    @@@@ E\r   (!  (!  ¸ A !  jA~j"A :    (  ( » "E\rA !AAÂ¡ A  @@@@@ -  "Avj  E\r@   E\r   Ò   (!  (!  ¸   jA~j"A :    (  ( » "E\rAAß A     @  (  ( j"Aj"-  "A\rG\r  A\n:   A\nG\r  A~j"-  AÿqA\rG\r  A\n:   A :      ( Aj6  ! ® \r A !AA¸ A   Aj$  ³# A k"$ A (è  Aj¸ A (è  Ò @ E\r  A (è Õ 6 @  A (è  "\r  A (Ø (6 AAÏ   A (è  AjÒ  A j$  /AÇ à " A6   A§ 6  A¼ 6     AÙÏ AÑ A A î @A (¸ " E\r   þ \n   þ ,A   6¼ A   A/º "Aj   6À   A/º "Aj    A (À Ì# A k"$   6 A´ò A   Aq6 A (À 6A (ü "AÈ  AjÄ    (Ô @  AqE\r   ( ° 6  Aê  Ä A  Î @  AqE\r A   A j$ # @  ü " \r AAó A    % @    "\r AAó A   9 @  \r   @   ÿ " \r A ! AAó A    L@@  ,  "Ä ! ,  "Ä ! E\r E\r Aj!  Aj!   F\r   k   ± Aj   ­ q@A (¸ " \r A A " 6¸ @  AÞ \r A  A (¸ ! @    ± j" Aj-  A/F\r   A/;  Á# Aà k"$ @@A (Ä "E\r    « E\r þ A A 6Ä A    " 6Ä @   õ E\r A A 6È A  ("Aàq" AÀF6Ì @@  AÀG\r A (Ä  ¤ \r ("Aàq! A A6È A  )>à A   AF6Ô A   AF6Ð A  AvAq6Ü A  AÉ qA G6Ø A A 6È  Aà j$ AÄ  @  ( "E\r  þ   A 6      A (È Å    A !@A (Ì E\r   ¤ !@  ± jAj"-  A/G\r @ A :    ± jAj"-  A/F\r A !@@ ± AI\r A/º "E\r@@  G\r  A :  A :     ¥ E\r A! þ  Ý@@  -  A/G\r    !A (¸ "± !  ± !    j"Aj  ­ "j  ­ jA :    jA :  @ A/© "E\r @ -  E\r Aj!  Aj!@@@@ -  A.G\r @@  -  "ARj @ - " A/F\r   \r Aj! ! @@@  Aj"  O\r  !   -  A/G\r    ­ ! E\r A/© !   ­ -  \r  \r @ -  \r A³Ñ  ! 3  ¤ "  ¤ "« !  þ  þ  E.  A/º "Aj   A.º " AjA   \n   -  A/F¿ !    ± jAj-  !    @ A/F\r @ ( " Aj (G\r    ( !  (  jA/:    ( Aj" 6  (  jA :  @ ( " Aj (G\r    ( !  (  jA :      F@  A/º "\r A (¸   - ! A :   ¤ !   :   ß  ¤ "!@ " Aj! "Aj! -    -  F\r @@ " G\r    Aj!  Aj"-  A/G\r A !@ "Aj!  AjA/© " \r  Al ± jAj " A :  @ E\r @    ± jA®Ü¼6   AJ! Aj! \r    ¨ !  þ   # Ak"$ A (¼   A !@A (Ü \r AòÇ à ! Aõ¢  "± A\rj ! AÇ 6 A/6  6  Aî  ¢  û !@A (Ä "E\r  þ A A 6Ä @ AG\r AAÁ¶ A  @    "\r AAÁ¶ A    6  Aj$  :Aù à " A¨ 6  A¼ 6  A6  AðÚ 6  # Ak" $ A !A Ö 6ä @ "E\r @ !   6A!@  AjA÷¨ ® \r A !  AjAº¼ ® \r   (!@@@ -  "AwjAI\r  A G\r Aj!    6@@  AjAØ² ® \r   AjA¨¡ ® \r   AjA£° ® \r   AjA« ® \r   AjAûµ ® E\rA (ä A  × @@@  AjAäµ ® E\r A!@  AjAÇ ® E\r A !  AjAØ° ® E\rA!  Aj ¯ @@  ("-  "E\r@@ \r  Aÿq"AwjAI\r  A`j    Aj6@@  AjAø¨ ® \r   AjA¤ ® E\rA (ä A  × @  AjAÅ¼ ® E\r A (ä Þ E\r A (ä à  A (ä Ø   ("-  "E\r @ A"G\r @@ Aj! - "E\r ! A"G\r    6@ "Aj! - "á ! Aß F\r  \r    6  ! "\r A (ä Ú   Aj$ eA !@  ( "  ± "³ \r @@  j"-  Aÿq"Awj"AK\r A tAxq\r \r   6 A! Ä# Aà k"$ @@  ( -  "AwjAI\r  A G\r !@@  ( !@@@ -  "AwjAI\r  A G\r   Aj"6  @@@@@@   A ! A<G\rA<! - A<G\r@@@   At( ¼ "® \r Aj"AF\r      ( -  ! AÿqE\rAÉÎ AÃ  AF!@@ Aÿq"á \r   À© E\r@ ( "Aj (G\r    ( ! ( j :    ( Aj"6  ( jA :      ( Aj"6 @ AG\r @ A.G\r @ ( "Aj (G\r    ( ! ( jA :    A!AËÎ  ÀA÷ \r -  "\r  ( "E\r @ Aj (G\r    ( !A ! ( jA :  A (ä ! !@ Þ "E\r A !@@  ß " ( E\r  Aå A      (  Aj! Aj" G\r   ( @ ( E\r  AÇ 6H  (6L  At"(øÚ 60  (ôÚ : 4  A (ä   ×        Aà j$ :Aì´ à " A© 6  A ½ 6  A6  A°Û 6  ã ! @ "E\r @@ -  A(G\r @ - "A rAä G\r @ - A rAå G\r  - A rAæ G\r A(!@@@ AÿqAwj"AK\r A tAq\r - ! Aj! @@@ Aÿq"AwjAI\r  A(F\r  A G\r - ! Aj!    ²   A°Û A ß  -  A(G\r - ! A rAÿqAó G\r  - A rAå G\r  - A rAô G\r  - A!G\r @ - "AwjAI\r  A G\rA(!@@@ Aÿq"Awj"AK\r A tAq\r E\r - ! Aj! @@@ Aÿq"AwjAI\r  A G\r - ! Aj!    ²   A°Û Aß  "\r    ß   @@  ( "Aj!  (!@ -  "A\rK\r A tAü q\r@ A`j"A	K\r A tAq\r@  G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   Aj! @  G\r      ( !  ( jA :  :AÞ® à " Aª 6  AÀ½ 6  A6  AÐÛ 6  ù ! @ "E\r A (Ø !@@ -  "A#F\r @@@ Aÿq"AwjAI\r  A G\r - ! Aj! A!@ Aé§ A³ \r @ - "AwjAI\r  A G\r Aj!@@@ Aÿq"AwjAI\r  A G\r - ! Aj!  -  !A ! Aÿq"á !@ Aß F\r  E\r@@  ( "Aj  (G\r      ( ! -  !  ( j :  @ -  E\r     ( Aj"6   ( jA :   - "á ! Aj"! Aß F\r  ! \r @  ( "Aj  (G\r      ( !  ( jA :  @@ -  "AwjAI\r  A F\r @@@ A(G\r @ "Aj! - "AwjAI\r  A F\r  A)G\r  ( A³ « \r   (A© « EqE\r \r  AÐÛ A ß     Aj!  "\r    /A²¯ à " A6   A« 6  AÜ½ 6  >   A©î AÑ Aü Aç­ î   AØÎ AÑ AÑ A î :AÑÈ à " A¬ 6  Aä½ 6  A6  AàÛ 6  ¯	# Aà k" $  !@ "E\r A!@@@ -  "AwjAI\r  A G\r Aj!@@@A (è "E\r  Aªì ¼ "E\rA  Aj6è  Aj!  "¹ ! (!A !@A!@  At"(ð½ « \r  Að½ j(!@ AK\r  Aj! AF\r  @ AF\r @@@ -  "AwjAI\r  A G\r Aj!   ¹ !@ A~G\r    (    At"AèÛ j( 60   AäÛ j( : 4      (    At"AèÛ j( 60   AäÛ j( : 4    !@ Aæ ¼ E\r  AjAªì ¼ "\r A A (è Aj6è  -  \r  "\r     Aà j$ Ô  @  -  "E\r A !@ Aÿq"º !@ \r  E\r   !@@ ( " Aj (G\r    ( !  -  ! (  j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj" ! º \r @ ( "Aj (G\r    ( ! ( jA :      - !@ A(G\r  \r  AÿqA*G\r A A (è Aj6è   Aj  Aj!  A G AÜ G Aÿq"A"Fqr! \r   0 @  á E\r A@  \r A AõÂ   A÷ A G`@  A»¢ Ã "E\r @ Ø " AF\r @    Ø " AG\r A ( ¯  ­ ¬	# A0k"$ AØ (Ø ! !@A(°ê A(°ê j"Atü "\r  A¦· 6$ Aó 6 AAÈ  A j  AF!@ÿ A»¢ Ã "\r  A¦· 6AAí  Aj A­ A®  !A !@ E\r @ ® \r@   "\r  ® \r A ¿ @ -  "	E\r @ 	A\nG\r  - E\r  Atj ± Ajü "	6 @ 	\r  Aó ¿  	 ­  Aj!  I\r  ­     A  @@  E\r A ( !ÿ A Ã "\r  A¦· 6 AAí   A !@ E\r Aà (Ø !A !@  Atj"	( !@@ E\r  \r   	A|j( « E\r  Î AG\r  A ¿  Aj" G\r @@  E\r  ¯  ­ @ E\r A !@  Atj( þ  Aj" G\r  þ  A0j$    (  (     (  ( « }# A k"$ @  E\r   ­ @@ \r  A¦· 6 AAí    A¦· 6  6AAÈ  Aj  A j$ EAÈÈ à " A¯ 6  AÀ¾ 6  A6  AÐÜ 6  A° 6  ¡# Ak" $ A A 6ð· A±  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r Að A  Aj A !@@ \r @A A 6ð· A²   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( AG\r A A 6ð· A³   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A´   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· Aµ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     IA   6 A ! @  At"(Ð¾ A (  (Ô¾ å   Aj" AÉ G\r eA( " Bp7    6 !  AÀ (Ø 6  A 6   6  A)Ø 7  A )Ø 7   ¡\n~  Bp7   (   Aj!AÀ (Ø !A )Ø !A)Ø !@@ !   6  7  7 @@@ AJ\r  AwjAI\r AG\rAð A  @@@@@@@@@@@@@@@@@@ A`j\r\r @ A¥j\n  Aj  A\n6   A6   A6   A6   A6   A6   A6   A6   A6   A6   A6   A6   A\r6   (! ! ( "Aj (F!	@ AF\r   F\r @@ 	AqE\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :   ! ( "Aj (F!	 AF\r  G\r @ 	E\r    ( ! ( jA :     6 A )Ø 7 A)Ø 7  "A-F\r@@ Awj"AK\r A tAq\r    A6 @ " G\r @ A<G\r   A6   A6     A 6 @@@ "AJ\r  AwjAO\r@ A`j  A\'F\r AÜ F\r     6  A6  A )Ø 7 A)Ø 7 @ "A*F\r  A/F\r  A6   @A*  "A/F\r   AjA~O\r @ A rAjAeK\r  AÀ F\r  Aß F\r   A 6   (!@@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :   "A rAj! APjA\nI\r  AI\r  A]jAI\r  AÀ F\r  Aß F\r @ ( "Aj (G\r    ( ! ( jA :  @ AwjAI\r  A F\r      6  7  7     (A ( é "6@ AF\r  AG\r  A6   ( A\n    A	6 )   Ä @  ( AG\r   AÈ   Ä Õ@@@@@@@@@@@@@@@@@@@@@@@@@  (AjE \r\r					\n\n\n\n\n  A É @  Ä   (\r   Ä @  ( AG\r @  Ä   ( AG\r   AÊ   A Ë   A É   Ì   A Ê Ã "Ä   Ä @  ( AG\r  Ä @  (AÄ F\r @  ( AF\r  Ä   (AÄ G\r  AÈ @  (AÄ G\r   Ä @  (AG\r   AÉ   AÊ  Ç   A Í Ã !Ã ! Ä   Ä @  ( AG\r  Ä   Ä @  (A-G\r @ ( "A\rF\r  AG\r Ä   Ä @  ( AG\r  Ä   Ä   (Î  A\rÈ   A Ê  Ç  Ç   Ï   Ð Ã !Ã !Ã !  Ä @  ( A\nG\r  Ä @@  Ä   ( A|j    Ä @@  Ä   ( A|j    Ä @ ( A\rG\r  ( A\rG\r  ( A\rG\r   (Î   (Î  AÈ   ( AF\r @  Ä   ( AG\r   AÊ  Ç  Ç  Ç Ã "Ä @ (AG\r  Ä @  (E\r @  Ä @  ( AG\r  Ä   (\r @@ ( "A\rF\r  AG\r AÈ   A É   A Ê  Ç   Ñ Ã "Ä   Ä @  ( "AG\r  Ä   Ä   ( !@ A\nG\r @ ( "A\rF\r  AG\r AÈ   A Ê  Ç Ã "Ä   Ä @  (AG\r @ ( "A\rF\r  AG\r AÈ   A Ê  Ç   A	Ë Ã "Ä   Ä @@ ( "A\rF\r  AG\r  (AG\r  AÈ   AÊ  Ç Ã "Ä @ ( AG\r  Ä   Ä   Ä @  ( "AG\r  Ä @ ( "AG\r  Ä   Ä  ( !@ AG\r  Ä  ( AG\r  Ä   Ä   Ä   ( "AG\r  Ä @ ( AG\r  Ä   Ä   Ä   ( !@@ A\nG\r @ ( "A\rF\r  AG\r A\nÈ   ( ((   Ò   (   (A,G\r  ( AG\r  A\nÈ   A Ê  Ç Ã !Ã ! Ä   Ä @  ( AG\r  Ä   Ä A !@@  ("A-F\r @@@  ( "AK\r A tAÀà qE\r  !@ AÇ G\r A!  Ä A-!  ("A-G\r  AÇ F!  ( !@ AK\r A tAÀà q\r \r Ä   Ä @  ( AG\r  Ä   Ä @@@  ("AF\r  AF\r @@  ( "AK\r A tAÀà q\r AF\r AÇ F\r  Ä  AG\r  (Î  AÈ    (Î @  (AG\r   AÉ   (    (Î   AÓ   (  Ã "Ä   Ä @  ( "AG\r  Ä   Ä   ( !@ A\nG\r   Ô @@  (\r A!@  ( "AG! AF\r  Ä   (\r @@ ( "A\rF\r  AG\r E\r  AÈ   AÊ  Ç Ã "Ä   Ä @@ ( "A\rF\r  AG\r  ( AF\r  AÈ   AÊ  Ç   Õ   AÊ  Ç  Ç     (   (    # Aà k"$ @ At"(ÐÜ E\r  AÐÜ j!@  (( E\r  "  ((  Aå     (( @ ( "Aj (G\r    ( ! ( jA :    ( (    ( E\r   ((    (6   )7   ) 7  (60  (: 4   Aà j$ Ó@  ( AG\r   Å   Ä @@  (AF\r   Ä    Ó   (AG\r  Ä Ã !@  (AG\r AA !@  Ä  Ä A !@@@ ("AF\r @ AÀ G\r   (A?G\r   Ä   (AG\r  Ä A\n!  ( "AF\r A\rF\r !  ( "A\rF\r  ! AG\r   È   ( !@ AF\r @  Ä   ( AG\r   Ä   (AF\r  Ç     ("Aj6@  (AF\r @  A Í @@@  ( "AK\r A tAÀà q\r  ("AÇ G\r  Ä   (! AG\r   (Aj!   6  Ä   (!@@ E\r @  ( "AK\r A tAÀà q\r  (AÇ F\r AH!@  Ä @  ( "AK\r A tAÀà q\r  ("AÇ F\r \r  AG\r   ( G\r /  Ä @@  ( "A\rF\r  AG\r   È aÃ "Ä @ (\r  Ä   Ä @@ ( "A\rF\r  AG\r AÈ   A Ê  Ç ©@@@@@@@@  ( AG\r   Å @@@@@@@@@@@  ("Aj\n  AXj@@@ AF\r A)F\r  Ä   (! A !  A É @  ( "AK\r A tAÀà q\r  (AÇ G\r	@@  Ä @@  ("AF\r A\nF\r@ A~qAG\r   Ä   AÍ @  ( "AK\r A tAÀà q\r  (AÇ F\r   Ä   (Ayj 		 	  Ä A !@  ( "AK\r A tAÀà q\r  (AÇ G\r\n  Ä   Ä   (\r@  Ä   (AG\r   Ä @  (AF\r @  A Í @@@  ( "AK\r A tAÀà q\r  ("AÇ G\r  Ä   (! AG\r   Ä @  ("AK\r A tAÐqE\r   Ä A !@  ( "AK\r A tAÀà q\r	  (AÇ G\r  AÉ  AÆ F\r  Ä @  Ä   (A)G\r   Ä A!  Ä   Æ A!  ("AF\r@@  ( "AK\r A tAÀà q\r@ AÇ G\r A!@ E\r  A\nF\r@ AG\r   Ä   ("AK\r A tA°q\r  Ä @@@  ( "Aqj  A\nG\r  Ô   ( !A !@@ AF\r @@  ("Ayj  AF\r A+F\rA!   Í   ("AG\r A!  ( !@ AK\r A !A tAÀà q\r   ("AÇ Gq!  (! AF\r E A\nGr q\r r@  ("( E\r  Aå    (!  ( @  ("( "Aj (G\r     ("( ! ( jA :  Ã !Ã !Ã !  Ä @  ( A\nG\r  Ä @@  Ä   ( A|j    Ä @@  Ä   ( A|j    Ä @ ( A\rG\r  ( A\rG\r  ( A\rG\r   (Î   (Î  AÈ   ( AF\r @  Ä   ( AG\r   AÊ  Ç  Ç  Ç ½Ã !Ã !  Ä @  ( A\nG\r  Ä @@  Ä   ( A|j    Ä @ ( A\rG\r  ( A\rG\r   (Î  AÈ   ( AF\r @  Ä   ( AG\r   AÊ  Ç  Ç ÓÃ !  (! Ä   Ä @  ( "AG\r  Ä   Ä   ( !@ A\nG\r   Ô @@ AG\r   (A~qAG\r   Ä   Ä   ( "A\nG\r  Ô   ( !@@@ AK\r A tAÀà q\r  ("AÇ F\r AA AF!@@@@@ A[j"AK\r A tAq\r AI\r@@  ( "AK\r A tAÀàq\r@@ A$F\r  AÇ F\r  Ä   Ä   ( A\nG\r   Ô   (! A,G\r   (Î @@ ( "AF\r  A\rF\r   (AF\r  È   (   ( !@ AG\r   Ä @  ("AG\r   A Ó   (! AK\r   (Î @@ ( "AF\r  A\rF\r   (AF\r  È   AÉ   (  AÈ  Ç ªA\n!@  ( A\nF\r   Ä   ( !@@@ Ayj    Ä @  (ARjAI\r @  ( "A\rF\r  AG\r  AÈ @@@  ( "A|j       Ä   ( A\nG\r   Ô  ö@  (AG\r   Ä @@@@@@@@@@@  ("Afj @ Aj   A Ë   A	Ë   AË   Õ  AF\r  ( "AG\r@ E\r   AÈ   AÈ   Ñ   ( !@ AF\r @  Ä   ( AG\r   Ä  y@@@@@  ( "Aqj A! A\nF\rA!A!A!@  Ä    ( " Fj"  F A Jqk!  G\r  \r   Ä îÃ ! "  ((    (Î  Ä @ ( AG\r   Ä   (\r   Ä    (Î @@@@  (Alj   AÈ   Ò  A\nÈ   Ä   (AG\r  A È   (   ( (  Ç   A " A 6  B 7   v@@@  ("\r   B\n7 A( !  ("  ( G\r   A\nj"6   At !   6    ("Aj6  Atj 6 #    (Aj"6  ( AtjA 6 X@ (E\r  (!A !@    At"j( ×  (" jA 6  Aj" (I\r  Ú > @  E\r @  (E\r   Û   (   A 6  B 7    U@  (E\r   (!A !@  At"j(    (" jA 6  Aj"  (I\r   A 6NA "A 6 B 7 @  ( "E\r @   ×   (!  Aj!  \r  @  A»¢ Ã "\r A A "A 6 B 7 @ ® \r @ "      @@  ( E\r    ×     ® E\r     (   ( Atj(    (  (AtjA|j( E  (!A !@@ " F\r Aj!   ( Atj( (« \r   IKA !@@   (I\r A  At! Aj!   (j( (   "E\r    (!A !A !@@  "F\r Aj!   ( Atj"( (« \r @  kAt"E\r   Aj ü\n    (  ("AtjA|jA 6    Aj6A!     á EA !@@   (I\r A  At! Aj!   (j( ( A ¼ \r Az# Ak"$ @  (E\r A !@   ( Atj( (6 AÐò A  6 Aé    Aj"  (I\r  Aj$ :AÅ« à " A¶ 6  A Ã 6  A6  AÀß 6  À ! @ "E\r @ !@@@@ -  "  ! A`j  Aj!@@@@ Aÿq"  A F\r - ! Aj! @@@ Aÿq"AwjAI\r  A G\r - ! Aj! @ AÁÀ A³ \r    Aé @@ AÇ A³ E\r  AÁ A³ \r   A é @ AøÀ A³ E\r  A¾ A	³ E\r  AÊ± A³ \r A¼ A³ \r  Aj!@@@ -  "AwjAI\r  A G\r Aj!    Aé  "\r    à  @@ ( "Aj! (!@  -  "Awj"AK\r A tAq\r E\r@  G\r    ( !  -  ! ( j :  @  -  E\r   ( Aj"6  ( jA :    Aj!  @  G\r    ( ! ( jA :   AÀß  ß EAæ à " A· 6  A6  Aðß 6  A´Ã 6  A¸ 6  ½\n# Ak" $ A A 6ð· A¹  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r A A  Aj A !@@ \r  Aj!@A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( AG\r  ("AK\r A A 6ð· A¹  !A (ð· !A A 6ð·  At(Ä !A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A»   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( "	AG\r   (6  ) 7  )7   ( 6   (6 (! ((!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r (! ((!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( !	 	!@ 	A\nG\r @A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( "AF\r  AG\r@ ( "Aj (G\r A A 6ð· A¥   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( ! ( jA :   (! (!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A¼    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( !@ ( E\r A A 6ð· A¦  AÙò  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ((!A A 6ð· A¦    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r @ A\rG\r A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( !@ AG\r A A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r@ ( A	F\r @@ 	A\nF\r @ ( E\r A A 6ð· A¦  AÙò  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\r ((!A A 6ð· A¦    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· Aº   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( A	G\r  	A\nF\r @ ( "Aj (G\r A A 6ð· A¥   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r ( ! ( jA :   (! (!A A 6ð· A    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A¼    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A½   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· A½   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     HA   6¬ A ! @  At"(ÀÃ A (¬  (ÄÃ å   Aj" AG\r ^A( " Bp7    6 !  AÀ (Ø 6   6  A)Ø 7  A )Ø 7   ¦~  Bp7   (   Aj!AÀ (Ø !A )Ø !A)Ø !@@ !   6  7  7 @ AJ\r  AwjAI\r AG\rA A  @@@@@@@@@@@@ A`j\r\r	\r\r\r	\r @ A¥j\n  Aj  A6   A6   A6   A6   A	6   A\n6   A6   A\r6   A6   (!@@@@ "AÜ F\r  AF\r  F\r@ ( "Aj (G\r    ( ! ( j :   E\r !@ ( "Aj (G\r    ( ! ( j :   E\r  ( Aj"6  ( jA :   @ ( "Aj (G\r    ( ! ( jA :     6 A )Ø 7 A)Ø 7 @ "A rAjAI\r     ( ñ    6 A )Ø 7 A)Ø 7     (A (¬ é "6@ AG\r   A6   A6 A\n  @ ò \r   A 6   ( ñ    6 A )Ø 7 A)Ø 7   A6 # Aà k"$ @ At"(ðß E\r  Aðß j!@  (( E\r  "  ((  Aå     (( @ ( "Aj (G\r    ( ! ( jA :    ( (    ( E\r   ((    (6   )7   ) 7  (60  (: 4   Aà j$     (   (    »@@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :   "ò \r @  ( "Aj  (G\r      ( !  ( jA :  @ AwjAI\r  A F\r   I@  APjA\nI\r   A rAjAI\r @  A]j"A\nK\r A tAq\r  Aß F\r   A.FAEAç® à " A¾ 6  A Ä 6  A6  Aðà 6  A¿ 6  !\n# Ak" $ A A 6ð· A  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r   A6A !  A 6A° A  Aj @@ \r   (AF\r @A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r  A! ! AF\r   6@@@  ("Awj  A F\r A;F\r @  (E\r A A 6ð· AÁ    ( !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r E\r  (!A A 6ð· AÂ  A (Ð   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA !@@@ Aj  (-  Aà G\r @A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\r AwjAI\r  A F\r A A 6ð· AÁ    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\rA A 6ð· AÃ  Aðà A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\r@A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\rA\n! A\nG\r @A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\r AwjAI\r  A F\r @ A(G\r A A 6ð· AÄ A­ì  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\r@@ AwjAI\r  A F\r @ AÛ G\r A A 6ð· AÄ AáÅ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	@@@@ AwjAI\r  A`j A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	 A(G\r A A 6ð· AÄ A­ì  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r	@@@ AwjAI\r  A G\rA A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\n A A 6ð· AÅ   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\r@ Aj"A}K\r  E\rA A 6ð· A  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\rA A 6ð· AÅ   !	A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\r@@ A}K\r  	E\r@A A 6ð· AÁ    A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\nA A 6ð· AÃ  Aðà   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\n@A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r AwjAI\r  A F\r @ AÛ G\r A A 6ð· AÄ AáÅ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r@@@@ AwjAI\r  A F\r  A=G\r@A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r AwjAI\r  A F\r  Aû G\rA A 6ð· AÄ A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r  Aû ! ! AF\rA A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\r @A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A;F\r A,G\r  A,G\r@A A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\r   ! AF\r AwjAI\r  A F\r A A 6ð· AÅ   !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r\n AjA}K\r  \r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r\n   ! AF\rA A 6ð· AÀ  !A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r	   ! AF\r A !A  6Ì  A !   6  (AG\r A A 6ð· A   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     AA !A   6Ð  @ At"(°Ä    (´Ä å  Aj"AG\r Ù@@A (Ì  " \r  ! A A 6Ì  @@  A"G\r @AÀ !  "AF\r A"G\r @@  A/G\r @ " A*F\r @  A/G\r @ " AF\r  A\nG\r   AG\rA° A  Ê !   AG\rA° A     A/!   é    á !@@ AjA}K\r  E\r@@  ( "Aj  (G\r      ( !  ( j :  @ E\r     ( Aj"6   ( jA :  ö "á ! AjA}K\r  \r A  6Ì  @  ( "Aj  (G\r      ( !  ( jA :    ( A G>  , !  ,  !A! @AAA ö " F  F  j" \r ö EAÕÈ à " AÆ 6  AÆ 6  A6  Aðá 6  AÇ 6  ¢# Ak" $ A A 6ð· AÈ  !A (ð· !A A 6ð· A!@@ E\r A (ô· "E\r    Aj "E\r   !@ AF\r Aà  A  Aj A !@@ \r @A A 6ð· AÉ   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\rA A 6ð· AÊ  A  A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r A A 6ð· AË   A (ð· !A A 6ð· A!@ E\r A (ô· "E\r    Aj "E\r   ! AF\r   Aj$     BA !A   6ü¡ @ At"(Æ    (Æ å  Aj"Aß G\r ^A( " Bp7    6 !  AÀ (Ø 6   6  A)Ø 7  A )Ø 7   ¹~  Bp7   (   Aj!AÀ (Ø !A )Ø !A)Ø !@@ !   6  7  7 @@@@ AJ\r  AwjAI\r AG\rAà  A  @@@@@@@ A`j\n   A6   A6   A6   A6   A	6   (!@@@@ "AÜ F\r  AF\r A"F\r@ ( "Aj (G\r    ( ! ( j :   E\r !@ ( "Aj (G\r    ( ! ( j :   E\r  ( Aj"6  ( jA :   @ ( "Aj (G\r    ( ! ( jA :     6 A )Ø 7 A)Ø 7  "A-F\r@@ Awj"AK\r A tAq\r    A6  A;F\r@ Aß F\r  A rAjAeK\r   A 6   (!@@ ( "Aj (G\r    ( ! ( j :  @ E\r   ( Aj"6  ( jA :   "AFj! A r! Aß F\r  Aj! AuK\r  AeK\r @ ( "Aj (G\r    ( ! ( jA :  @ AwjAI\r  A F\r      6 A )Ø 7 A)Ø 7     (A (ü¡ é "6@ AG\r   A6   A6 A\n    A6 @@@@@@@@@  ("A9J\r  Apj	@ AFj  A±jA; ü " ý   A\nA   A;   ÿ        AG\r   ü !  ý @@@  (AG\r  ý  !   ( AG\r  A	  ÿ ( @  E\r   (   (    # Aà k"$ @ At"(ðá E\r  Aðá j!@  (( E\r  "  ((  Aå     (( @ ( "Aj (G\r    ( ! ( jA :    ( (    ( E\r   ((    (6   )7   ) 7  (60  (: 4   Aà j$ ±ü !  (! ý   ý @  (A&G\r   ý   (! AA AÓ F  AÁ G\r ü "ý @  ý A;  A  ý  (AG\r A;  ÿ  ÿ hü !  (! ý @@@ AF\r A!   ý   (A&G\rA!      A;  ÿ ü !  (! ý   ý A!@  ( AG\r @  ý    ( "AFj" AF A Jqk! AG\r  \r   ý @@@@ AG\r   (AÄ G\r   ý   (A&F\r @  ( AF\r  ý   (A&G\r   ( AG\r A   (A&G\r @ AG\r  A @  ý @  (AG\r   ý   A ( !A;  E\r  Aþ   A @  ý @  (AG\r   ý   A= ( !A;  E\r  Aþ   ÿ )ü ! @  ý   (AG\r   ÿ 6 @  ( G\r A@  ( AF\r A   (( (§ E:Aí© à " AÌ 6  AÌ 6  A6  A ã 6  	@ " E\r @A !@@  Aú¢ A³ E\r A !  AÊÀ A³ E\r A !  -  "Aã G\rA !  - Aï G\r   - Aí G\r    E!  -  !A !@@@@@ Aÿq"Aj   - Aá G\r  - Að G\rA!  - Aí F\r  A¤£ A³ E\r @@@ Aö G"\r   - Aí F\r  A£ A³ E\r  A£ A³ E\r Aï G\r   - Aí F\rA!A !  A£ A³ E\r @@@ Aé G"\r   - Aí F\r  A®£ A³ E\r  A®£ A³ E\r Aì G\r   - Aí F\rA!A !  A©£ A³ E\r @ Aã G"\r   - Aí F\r  Añ£ A³ E\r @ E\r   - Aï F\r  AÝ³ A³ E\r   Aª A³ E\r   A¼Â A³ E\r   Aé£ A³ E\r @ E\r   - Aî G\r   - Aï F\r  A¡ A³ E\r   A´³ A³ E\r   Aª A³ E\r   A£Â A³ E\r   AÍ£ A³ E\r @ \r   - Aî G\r   - Aï F\r  A¡ A³ E\r   A¨³ A³ E\r   Aö© A³ E\r   AÂ A³ E\r   A»£ A³ E\r @ E\r   - Aî G\r   - Aï F\r  A¡ A³ E\r   A®³ A³ E\r   Aý© A³ E\r   AÂ A³ E\r   AÄ£ A³ E\r @ \r   - Aî G\r   - Aï F\r  A¡ A³ E\r   AÀ³ A³ E\r   Aª A³ E\r   A³Â A³ E\r   Aß£ A³ E\r @ E\r   - Aî G\r   - Aï F\r  A¡ A³ E\r   Aº³ A³ E\r   Aª A³ E\r   A«Â A³ E\r   AÖ£ A³ E\r @ \r   - Aî G\r   - Aï F\r  A¡ A³ E\r   AÜ³ A³ E\r   Aª A³ E\r   A»Â A³ E\r   Aè£ A³ \r !  !@@  -  "\r A !  !@@@ Aÿqá \r  ! - ! Aj"! \r A ! AÿqA!F!  j!@@@@ -  "AwjAI\r  A G\r Aj! AªÌ A³ E\rA!@ A¡Ì A³ E\r A! AÌ A³ E\r A! AÌ A³ E\r A! A½Ì A³ E\r A! AÌ A³ E\r A	! A³Ì A	³ \r  j"-  \r A !@@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj! A rA G\r @ ( "Aj (G\r    ( ! ( jA :   A ã Aß       -  !@@ AÿqAæ G\r   - Aõ G\r !@@  - "Aî F\r   Aj!@  - "Aã F\r   Aj!@  - "Aô F\r   Aj!@  - "Aé F\r   Aj!@  - "Aï F\r   Aj!  Aj  Aj  - Aî F"!  AA j-  !@@  AÿqA!Fj"-  "AwjAI\r  A G\r@@ Aÿq"AwjAI\r  A F\r  E\r@@@ ± "AI\r A! - A:F\r AI\r A! AðÌ A² E\rA ! !A !@@@ Aÿq"A.F\r  A#G\rAá !Aä !  Aj"j-  "á \r  A#F\r  A.F\r  Aß F\r   j"-  !@ A¿jAÿqAI\r @ Aj  Aó F\r  A<G\r@@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj"! á \r  ! A#F\r  ! A.F\r  ! Aß F\r @ ( "Aj (G\r    ( ! ( jA :   A ã Aß    - ! Aj! @@ "E\r A¤ A³ E\r  AÜ° A³ \r     -  !@ AÿqAá G\r   - Aõ G\r  - Aç G\r !@@  - "Aò F\r   Aj!@  - "Aï F\r   Aj!@  - "Aõ F\r   Aj!  Aj  Aj  - Að F"!  AA j-  !@@ Aÿq"AwjAI\r  A G\r@@ Aÿq"AwjAI\r  A F\r  E\r AÅ¼ A² E\r@@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - "á ! Aj"! Aß F\r  ! \r @ ( "Aj (G\r    ( ! ( jA :   A ã A ß    - ! Aj!     -  ! AÿqAì G\r   - Aå G\r   - Aô G\r  !@@  - "AwjAI\r  A G\r  Aj!@@ Aÿq"AwjAI\r @@ A%J\r  A F\r \r@ AÚ J\r  A&F\r AÀ G\r AÛ F\r Aö G\r  - A:F\r@@ Aÿq"E\r A$F\r@ á \r  - ! Aj! E\r@@ AÿqE\r@ ( "Aj (G\r    ( ! -  ! ( j :  @ -  E\r   ( Aj"6  ( jA :   - ! Aj"! á \r @ A]j"AK\r  !A tAq\r ! Aß F\r @ ( "Aj (G\r    ( ! ( jA :   A ã Aß    - ! Aj!   @ \r  !   \r T@@ " E\r @@  -  "AwjAI\r @ A`j  " E\r  Aj!  A !   ½ !@@@  -  "AÜ G\r @  "Aj!  - "AwjAI\r  A F\r A !  Aú¢ A³ E\r  AÊÀ A³ E\r Aã G\r  - Aï G\r  - Aí G\r@@  - "Aí F\r   Aj!@  - "Aá F\r   Aj!@  - "Aî F\r   Aj!  Aj  Aj  - Aä F"!  AA j-  !  AÿqA!Fj! @@  -  "AwjAI\r  A G\r  Aj!  @@@@@@ Aÿq"AwjAI\r  A-F\r A G\r  - !  Aj!  AÿqE\r@@@ Aÿq"  A F\r  - !  Aj!    A! Aÿqá E\r @@ ( "Aj (G\r    ( !  -  ! ( j :  @  -  E\r   ( Aj"6  ( jA :    - "á !  Aj"!  Aß F\r  !  \r A!@ ( " Aj (G\r    ( !  (  jA :   A ã Aß      /AªÉ à " A6   AÍ 6  AÌ 6     A÷Ï AÑ A¥ A î 7@  ("AÿÿÿÿK\r     ( At" 6   6A   A 6   (A :  )@  E\r @  ("E\r      9A " B7 A  !  A 6    6 A :    @ ± "Aj"  ( "j  ("I\r @@ AÿÿÿÿK\r     ( At" 6   6  ( !  j O\r   ( j ­     (  j6 FA "B7 A  ! A 6   6 A :     (  CA "B7 A  ! A 6   6 A :       @ -  "E\r  E\r @  (!@  ( "Aj"  ("G\r  AÿÿÿÿK\r     At" "6   6  ( ! -  !  j :  @ -  E\r     ( Aj"6   ( jA :   - "E\r Aj! Aj"\r @@@  ( "Aj"  ("G\r  AI\r  (!    ( At" "6   6  ( !  jA :  3@  (  ( jAj"-  A\nG\r  A :      ( Aj6 £@@  (",  "A F\r  ArjA{I\r@A!A !@@  (  @  ( j"Aj -  :   Aj"  ( "I\r  Aj!  (!   6   jA :    (",  "A F\r  ArjAzK\r @  ( "E\r   (" jAj-  "AÿqA G ÀArjA{Iq\r @   Aj"6   jA :    ( "E\r  (" jAj-  "AÿqA G ÀArjA{IqE\r *@  ( "E\r    Aj"6   ( jA :     A 6   (A :         A 6   (A :       ~  (! (! ( !@  ( ("O\r      "6   6@ E\r A !@  j  j,  Ã :   Aj" G\r   jA :       (± 6  A¢ # A k"$ @@@@AÒÁ  ,  © \r  A6 A	ü "\rA ! A A© @ A+© \r  AA -  Aò F6 @@ -  Aá F\r  ( !@  AA  "Aq\r   Ar¬7  A Aj   ( Ar"6  A6P A60   6<  Aj6,@ Aq\r   Aj­7   A¨  \r  A\n6P AÎ 6( AÏ 6$ AÐ 6  AÑ 6@A - ¢ \r  A6L þ ! A j$        (<  õ ö# A k"$   6A !    (0"A Gk6  (,!  6  6A !@@@  (< AjA Aj õ \r  ("A J\rA A !    (  r6  !  ("M\r     (,"6     kj6@  (0E\r    Aj6  jAj -  :   ! A j$     (<  ó # A k"$    ("6  (!  6  6   k"6  j! Aj!A!@@@@@  (< AjA Aj õ E\r  !@  ("F\r@ AJ\r  ! AA   ("K"	j" (   A  	k"j6  AA 	j" (  k6   k! !  (<   	k" Aj õ E\r  AG\r    (,"6   6     (0j6 !A !  A 6  B 7    ( A r6  AF\r   (k! A j$  @  "Aj!  ,  "¤ \r A!@@@ AÿqAUj A !  ,  !  !A ! @ APj"A	K\r A ! @  A\nl k!  , ! Aj! APj"A\nI\r A   k      A F  AwjAIrm~# Ak" $ A!@A  ¦ \r   ) "BãU\r Bÿÿÿÿ BÀ=~"}  (Aèm"¬S\r   §j!  Aj$  # A k"$ @@  AI\r  A6 A!A!  B Aj õ \r  Aj )ö   )7  )7 A ! A j$    A     "   AFõ   (§ !  þ  ò~@ E\r    :     j"Aj :   AI\r    :    :  A}j :   A~j :   AI\r    :  A|j :   A	I\r   A   kAq"j" AÿqAl"6    kA|q"j"A|j 6  A	I\r   6  6 Axj 6  Atj 6  AI\r   6  6  6  6 Apj 6  Alj 6  Ahj 6  Adj 6   AqAr"k"A I\r  ­B~!  j!@  7  7  7  7  A j! A`j"AK\r    A  Ë@@  (LA N\r A!  ª E!  ¯ !    (  !@ \r   « @  -  Aq\r   ¬ ü !  (8!@  (4"E\r   68@ E\r   64@ (   G\r   6 ý   (`þ   þ   rC@@  (LAJ\r   ( !  ª !  ( ! E\r   «  AvAqû@  \r A !@A (°ç E\r A (°ç ¯ !@A (å E\r A (å ¯  r!@ü ( " E\r @@@  (LA N\r A!  ª E!@  (  (F\r   ¯  r!@ \r   «   (8" \r ý  @@  (LA N\r A!  ª E!@@@  (  (F\r   A A   ($    (\r A! E\r@  ("  ("F\r     k¬A  ((  A !  A 6  B 7  B 7 \r  «      (H"Aj r6H@  (  (F\r   A A   ($    A 6  B 7@  ( "AqE\r    A r6 A    (,  (0j"6   6 AtAuX# Ak"$ A!@  ° \r    AjA  (   AG\r  - ! Aj$  \n   ³ c@@  (L"A H\r  E\r Aÿÿÿÿq (G\r@  ("  (F\r    Aj6 -    ±   ´ r@  AÌ j"µ E\r   ª @@  ("  (F\r    Aj6 -  !   ± ! @ ¶ AqE\r  ·       ( "Aÿÿÿÿ 6    ( !  A 6  \r   Að "~@  Ô "B Y\r A  7 A   @    ü\n    @ AI\r     ¹    j!@@   sAq\r @@  Aq\r   !@ \r   !  !@  -  :   Aj! Aj"AqE\r  I\r  A|q!@ AÀ I\r   A@j"K\r @  ( 6   (6  (6  (6  (6  (6  (6  (6  ( 6   ($6$  ((6(  (,6,  (060  (464  (868  (<6< AÀ j! AÀ j" M\r   O\r@  ( 6  Aj! Aj" I\r @ AO\r   !@ AO\r   ! A|j!  !@  -  :    - :   - :   - :  Aj! Aj" M\r @  O\r @  -  :   Aj! Aj" G\r   ³@@@@@ (LA H\r  ª ! AH\r E!A! AJ\r  (H"Aj r6H  (H"Aj r6H E\r  « A ! AG\r  A :     Aj!  !@@@@@ (" ("F\r @@ A\n  k÷ "E\r   ("kAj! ( ("k!      I"º   ( j"6  j! \r  k"E\r  (F\r   Aj6 -  ! ± "AJ\r A !   F\r -  Aq\r  :   Aj! AÿqA\nF\r Aj"\r @  \r A ! A :    ! \r  «  Â# Ak"$  Aq!@@ AqE\r @ !@@ -  "A/F\r E\r Aj!   !@@ A Aj ½ "E\r A/F\r  (j! @  ,  "F\r  E ErE\r A!     k   k ¾ ! E\r \r  (j!  Aj! @ E\r  !@@@ -  "A/F\r  E\r  A   k ¾ \r A ! Aj!   A A ¾ ! Aj$  # Ak"$ @@@ E\r   -  \rA ! A 6 A! A6 @@@@@@@@@@@  -  "A¥j  A*G\rA{!\nAÜ ! Aq\r  - AÿqE\r A6   Aj" -  !A!@ AF\r AAA  - "A!F AÞ F!@  O\r     j-  AÝ Fj!  O\r@   "j-  "E\r AÝ F\r@ Aj" O\r  AÛ G\r    j-  "E\r @@ AFj  A.G\r@ Aj" O\r  Aj    j-  !@  O\r @   j"-  "E\r@ AÝ G\r  Aj-  Aÿq F\rA! Aj" G\r AÛ !\n  F\r   j-  E\r Aj!  I\r A ! A?F\r ÀAJ\r  Aj   ö ! (!  A   j A H"6 A~   ! Aÿq!A|! !  F\r  AjA   j-  "!A}AÛ  !AÛ !A!  6  Aj$  	# Ak"$ @@@ AqE\r  -  A.G\r   -  A.G\r Aq!@A!@@@@@@@    Aj ½ "Aj 	  Aj"	 Aj¶ "\n\rA !A!@   Aj¿ "A J\r  A G! (!\n !@ E\r  À !@ Aj   F\r  G\rA! \nAj!A !A!A!@@@@   j  k Aj ½ Aj \n Aj!A ! Aj!  (j" \nM\r   ¶ " I\r  j!\r A G!@@ \r  \r! \r! E\r  \r!@@ Aj",  AJ\r  (`( E\r @@ Aj",  A¿L\r  ! !  K\r  Aj"A G!  M\r ! \r A! \rA!   j" \n kAj Aj ½ ! (!  \r k Aj¿ " AH\r 	 \nj!  j! !@ (!  !\n@ E\r   À !\n@@@ Aj   (k   \nÁ E\r   F\r  \n G\r   k Aj ½ !  (j!  j" \r k Aj¿ " AN\r     Á \r \r@ AL\r @ 	"\n  \nk" Aj ½ ! \n (j!	@ A{F\r @ !@   k Aj¿ " E\r  !@ E\r   À !@@@@ Aj    F\r  G\r 	 (k   Á \r@@   k Aj¿ AN\r  !@ Aj"  k Aj¿ A H\r   (j! \n  Aj ½ ! \n (j!	 A{G\r  (j! 	  	k Aj ½ ! 	 (j!	 A{G\r  	 I\r A !  \nk!  \nj!  ("k!   j!  A! Aj$  # Ak"$ @@ \r A !  A 6 @  ,  AJ\r  Aj   ö !  (! A    A H"6 A  !  A6   ,  !  Aj$   "@  Ç "  G\r   Å ! Ã# A k"$ @@  - "AÞ F\r  A!F\r A!  Aj!A !  Aj!  - !A!A !@@@@ Aÿq" A-F\r   AÝ G\r AÝ F\r Aj! A-F\r Aj!  Aj,  6@ ! @@@@@@@ -  "A¥j	  A-G\r - AÝ F\rA !   AjAö "A H\r@ ( " (" H\r    k   k"M\r   k M\r  jAj! @@ - "AFj  A.G\r Aj! @@@  Aj"-   G\r   -  AÝ F\r  Aj!   A:G\r  Aj"k"AJ\r   º   jA :    è ç \r  è ç \r ÀA H\r  6A !  Aj Aö "A H\r  jAj! (!  F\r !   F\r  Aj!  !  A j$   }A!@  A+© \r   -  Aò G! Ar   Aø © "A r   Aå © " AÀ r  -  " Aò F"Ar   A÷ F"Ar   Aá F# Ak"$ @@@AÒÁ  ,  © \r  A6  Â ! B¶7 A !A   Ar  Â " A H\r    "\r   A ! Aj$  7# Ak"$   6    Ø ! Aj$  7# Ak"$   6    Ù ! Aj$  \\    (H"Aj r6H@  ( "AqE\r    A r6 A  B 7    (,"6   6     (0j6A ³# Ak"$   : @@  ("\r @  Æ E\r A!  (!@  (" F\r   (P Aÿq"F\r    Aj6  :  @   AjA  ($  AF\r A! - ! Aj$      É {@@ (L"A H\r  E\r Aÿÿÿÿq (G\r@  Aÿq" (PF\r  (" (F\r   Aj6   :     Ç    Ê @ AÌ j"Ë E\r  ª @@  Aÿq" (PF\r  (" (F\r   Aj6   :    Ç !@ Ì AqE\r  Í      ( "Aÿÿÿÿ 6    ( !  A 6  \r   Að $  ± !AA    A  × G±@@ AI\r  A6 @ AG\r   ("E\r     (k¬}!@  (  (F\r   A A   ($    (E\r  A 6  B 7      ((  B S\r   B 7    ( Aoq6 A AH@  (LAJ\r     Ï   ª !    Ï !@ E\r   «      ¬ Ð     ) A Ð ~  ((!A!@  -  AqE\r AA  (  (F!@  B     "B S\r @@  ("E\r A!  ("E\rA!    j(  k¬|! B~@  (LAJ\r   Ó   ª !  Ó !@ E\r   «  +~@  Ô "BS\r  A=6 A §æ@@ ("\r A ! Æ \r (!@   ("kM\r      ($  @@ (PA H\r  E\r  !@@   j"Aj-  A\nF\r Aj"E\r      ($  " I\r  k! (!  !A !   º   ( j6  j! g  l!@@ (LAJ\r     Ö !  ª !    Ö !  E\r  « @   G\r  A     n\n   Ù c@@  (L"A H\r  E\r Aÿÿÿÿq (G\r@  ("  (F\r    Aj6 -    ±   Ú r@  AÌ j"Û E\r   ª @@  ("  (F\r    Aj6 -  !   ± ! @ Ü AqE\r  Ý       ( "Aÿÿÿÿ 6    ( !  A 6  \r   Að ³# "!A ! AA   k"$  !@@  E\r  !  ! \r  A6 A ! A !    Â "A H\r @@ E\r  -  A/F\r A,6 @  F\r  !  ® !  $   # Ak" $ @  Aj  Aj \r A   (AtAjü "6¢  E\r @  (ü "E\r A (¢ "  (AtjA 6    E\rA A 6¢   Aj$ @  A=ª "  G\r A A !@     k"j-  \r A (¢ "E\r  ( "E\r @@@    ³ \r  (  j"-  A=F\r (! Aj! \r  Aj!    APjA\nI  A rAjAIr> @  AÿÿK\r   Av-  Ì At  AvAqr-  Ì   AqvAq  AþÿI$A!@  APjA\nI\r   â A G! \r   A F  A	Fr\n   ä \'   A~qA¨À F  A I  AjA!Irr  A|jAIr²A !@@@@@@@@@@@@@ Aj 	\n  ã   â   å   æ   APjA\nI  é   ê   ë   ì   í   î   ï ! YAàê !Aá !A!@@@  -   AÿqG\r    « E\r - ! Aj! Aj"A\rG\r A ! $A !@  í \r   ë A G! \r   Ç   Ge@  AþK\r   AjAÿ qA KA!@  AÀ|jAù?I\r   A¨À I\r   AÖ¿jAÖïI\r   A|jAÀ I  AþÿqAþÿGq! @A !@  AÿÿK\r   Av- °ë At  AvAqr- °ë   AqvAq!  @  \r A AÐ   ÷ A G\r   Å   G   APjA\nI  A rAjAIr A   K# Ak"$     Aÿq Aj õ ! )! Aj$ B  °@@@@  A H\r  A G\r  -  \r    ! @@  AF\r  -  !@ \r  AÿqA/F\r AG\r AÿqA/G\r AF\r \r   !       !    !   Â  A   Aô ×@ \r A @@ E\r @ -  "À"A H\r @  E\r    6  A G@ (`( \r A!  E\r   Aÿ¿q6 A A¾~j"A2K\r  At(° !@ AK\r   AlAzjtA H\r - "Av"Apj  AujrAK\r @ Aj Atr"A H\r A!  E\r   6 A - Aj"A?K\r   At"r!@ A H\r A!  E\r   6 A - Aj"A?K\r A!  E\r    Atr6 A A6 A! é A G!@@@  AqE\r  E\r  Aÿq!@  -   F\r Aj"A G!  Aj" AqE\r \r  E\r@  -   AÿqF\r  AI\r  AÿqAl!@A  (  s"k rAxqAxG\r  Aj!  A|j"AK\r  E\r Aÿq!@@  -   G\r     Aj!  Aj"\r A @@@ AI\r    rAq\r@  (  ( G\r Aj!  Aj!  A|j"AK\r  E\r@@  -  " -  "G\r Aj!  Aj!  Aj"E\r   kA £# Ak"$ A !A  ¦  (! ( ! (!A A (À¢ "Aj6À¢    j Aljj!@   j Aq AtA qrAÁ j:   Av! Aj"AG\r  Aj$   Ü# Ak"$ @@@@  ± "AI\r   AzjK\r    j kAzj"AÇ Aø E\r A6  A¼þÿ~qAÂr!Aä !@ ù  A6     ÿ "AJ\r@ Aj"E\r  ( AF\r AÇ Aº A! Aj$     A A ú  AÄ¢ ñ AÈ¢  AÄ¢ ò 4  ü "( "68@ E\r    64   6 ý   z~# Ak"$ @@ AÀ q\r B ! AqAG\r  Aj6 5 !  7 A   Ar  Â ! Aj$  KA !@  A$A ÿ " A H\r @AA "\r    A    6 ! ì ( ° !@@A (Ää A N\r A!Aøã ª E!A (Àä !A (å !@  E\r   -  E\r     ± AAøã × A:Aøã È A Aøã È   ± AAøã × A\nAøã È A  6å A  6Àä @ \r Aøã « ;# Ak"$   6A æ    Ø ! Aj$   A*   AÌ¢ ]A A¨¢ 6¬£  ! A A A k6£ A A 6£ A   6ä¢ A A (ðã 6£      {@@ (L"A H\r  E\r Aÿÿÿÿq (G\r@  Aÿq" (PF\r  (" (F\r   Aj6   :     Ç     @ AÌ j" E\r  ª @@  Aÿq" (PF\r  (" (F\r   Aj6   :    Ç !@  AqE\r        ( "Aÿÿÿÿ 6    ( !  A 6  \r   Að \n    @@A (ìæ "A H\r  E\r Aÿÿÿÿq (G\r@  Aÿq"A (ðæ F\r A (´æ "A (°æ F\r A  Aj6´æ    :   A æ  Ç    @ E\r A æ ª @@  Aÿq"A (ðæ F\r A (´æ "A (°æ F\r A  Aj6´æ    :  A æ  Ç !@ AqE\r   #A A (ìæ " Aÿÿÿÿ  6ìæ   A (ìæ ! A A 6ìæ    Aìæ Að ·@@A (ìæ A N\r A!A æ ª E!@@  A æ Î A N\r A! @A (ðæ A\nF\r A (´æ "A (°æ F\r A ! A  Aj6´æ  A\n:  A æ A\nÇ Au! @ \r A æ «   ¼# AÐk"$  B7@  l"E\r   6  6A!@ Aj Atj" Axj(  j A|j( j"6  Aj!  I\r @@  k"AN\r A !A!   j!A!A!@@@ AqAG\r        Aj  AjA  Aj!@@ Aj Aj"Atj(    kI\r       Aj A  Aj        Aj @ AG\r  AjA A ! Aj  A!  (Ar"6   j"  I\r  (A G!A  k!      Aj A  Aj @ AG\r  (AG\r  E\r@@@ AJ\r  Aj Aj "   j! AjA   (As6 AjA    j" Aj A~j"Atj( k    Aj AjA Aj  AjA   (Ar6     Aj A Aj  !   j!  (! (! AG\r  AG\r  \r  AÐj$ â# Aðk"$    6 A!@ AH\r A  k!A!  !	@@   	 j"	  A~j"\nAtj( k"    A H\r    	    AJ\r  Atj  	  	    AJ""	6  Aj! Aj \n "AJ\r      Aðj$ Q  (!@@ AK\r   ( ! ! A`j!A ! !    v6   A  kt  vr6 # Aðk"$   ( "	6è (!   6   6ìA  k!\n E!@@@@@ 	AF\r   !	A!  !	A! \r A!  !@@ 	  Atj"( k"      AN\r  	! As!\rA!@@ \r AHrAq\r  Axj( !\r 	 \nj"     AJ\r  \rk     AJ\r  Atj 6  Aèj Aèj "	  Aj! 	 j! (ì!\r !	 (èAG\r !	 \r\r 	! AqE\r            Aðj$ T@@ AK\r   Aj!  ( ! A`j!A !  ! ( !    t6    A  kv  tr62@  ( Aj "\r   ( " A rA   ! ¬# Ak"$ @ AH\r   Atj" 6   E\r @ (  (   A  AI"º A !@  Atj"(   Aj"Atj(  º   (  j6   G\r    k" \r  Aj$ \n    \n   hA        AÒ          @@  ("  (H\r A !@  (  AjA "A J\r  ATF\r E\r A  k6 A    6A !      j"A(j/ j6   A j) 7  Aj! -@A  A  "AaG\r    ! Â `@@  (LA H\r   ª !  B A Ï     ( A_q6  E\r  «   B A Ï     ( A_q6 7# Ak"$   6    Ý ! Aj$  7# Ak"$   6    ó ! Aj$   A   A ô  A  B @@  -  "\r A ! @@ -  "E\r@ Aÿq" F\r  Ã  -  Ã F\r   -  ! Aj!  - !  Aj!  \r A ! Aÿq!   Ã  -  Ã k     ± j ­       ª " A   -   AÿqFû@@@@ Aÿq"E\r @  AqE\r  Aÿq!@  -  "E\r  F\r  Aj" Aq\r A  ( "k rAxqAxG\r Al!@A  s"k rAxqAxG\r  (!  Aj"!  A krAxqAxF\r     ± j  !@ " -  "E\r  Aj!  AÿqG\r   Y -  !@  -  "E\r   AÿqG\r @ - !  - "E\r Aj!  Aj!   AÿqF\r   Aÿqkà@@@   sAqE\r  -  !@ AqE\r @   -  ":   E\r  Aj!  Aj"Aq\r A ( "k rAxqAxG\r @   6   Aj!  "Aj!A ("k rAxqAxF\r    :   AÿqE\r @   - ":   Aj!  Aj! \r       ¬   -@  ± Aj"ü "\r A     º EAñ  !@  AK\r @@  \r A !   At/ " E\r  AÄ j!      ¯   !@@  AqE\r @  -  \r     k  !@ Aj"AqE\r -  \r @ "Aj!A ( "k rAxqAxF\r @ "Aj! -  \r    k¥@ \r A @@  -  "\r A ! @@ -  "E\r Aj"E\r@ Aÿq" F\r  Ã  -  Ã F\r   -  ! Aj!  - !  Aj!  \r A ! Aÿq!   Ã  -  Ã ku@ \r A @@  -  "\r A ! @@ Aÿq -  "G\r E\r Aj"E\r Aj!  - !  Aj!  \r A ! Aÿq!    -  k@@@@   sAq\r  A G!@ AqE\r  E\r @   -  ":   E\r  Aj!  Aj"A G! Aj"AqE\r \r  E\r -  E\r AI\r @A ( "k rAxqAxG\r   6   Aj!  Aj! A|j"AK\r  E\r@   -  ":   E\r  Aj!  Aj! Aj"\r A !  A  ©        ´     A  ÷ "  k  à# A k"$ @@@ ,  "E\r  - \r   ª ! A A © @ -  "E\r @  AvAqj" ( A tr6  - ! Aj! \r   !  -  "E\r   !@@  AvAqj(  vAqE\r  ! - ! Aj"! \r  A j$    k      · j" A   -  / Aÿq!@@ \r A    Aj"j"-   G\r        ± Aj¹ â# A k"B 7 B 7 B 7 B 7 @ -  "\r A @ - \r   !@ "Aj! -   F\r    k@  AvAqj" ( A tr6  - ! Aj! \r   !@  -  "E\r   !@@  AvAqj(  vAq\r  ! - ! Aj"! \r    k@ ,  "\r   A !@   © " E\r @ - \r     - E\r @ - \r    ½   - E\r @ - \r    ¾   - E\r @ - \r    ¿    À ! w  - "A G!@ E\r   -  At r" -  At - r"F\r   Aj!@ " - "A G! E\r  Aj! AtAþq r" G\r   A    Aj!  - "A G!@@ E\r   - At  -  Atr Atr" - At -  Atr - Atr"F\r @ Aj! - " A G!  E\r !   rAt" G\r  ! A~jA     Aj!  - "A G!@@ E\r   - At  -  Atr  - Atr r" (  " AÿüqAx  AxAÿüqr"F\r @ Aj! - " A G!  E\r ! At  r" G\r  ! A}jA  # A k"$  B 7 B 7 B 7 B 7A !@@@@@@ -  "\r A!A!@   j-  E\r  AÿqAtj Aj"6  Aj AvAqj" ( A tr6   j-  "\r A!A! AK\rA!A!A ! A !	A!\nA!@@@  j j-  "  j-  "G\r @  \nG\r  \n 	j!	A! Aj!@  M\r   k!\nA! !	A! 	! 	Aj!	A!\n  	j" I\r A!A !A!	A!A!@@@  j j-  "  	j-  "G\r @  G\r   j!A! Aj!@  O\r  	 k!A! 	!A! ! Aj!A!  j"	 I\r  \n!@@     Aj AjK""\nj   "Aj"ø E\r    Asj"  KAj!\nA !\r  \nk!\r A?r!A !  !@ !@   "k O\r A !  A  ÷ "  j ! E\r   k I\rA ! Aj  j" Aj-  "	AvAqj(  	vAqE\r @   	Atj( "F\r    k"   Kj! A ! !@@     K" j-  "	E\r @ 	Aÿq   j-  G\r   Aj" j-  "	\r  !@@  K\r  !   Aj"j-    j-  F\r   \nj!  \r!    kj! A !  A j$   @@  \r A !A (ø³ " E\r@     » j"-  \r A A 6ø³ A @   · j" -  E\r A   Aj6ø³   A :   A A 6ø³  ! @  A`I\r  A   k6 A!      A r    A¿jAI   Aß q    AjAI   A Æ ©@  AÿÿK\r     Aÿq"An"AlkAÿqAt(°   Av"- © AÖ l j- © lAvApAt - ¾ Atj(À "Au!@ Aÿq"AK\r  A   skq  j Aÿq"E\r  Av!@@  Av" j"At"- ¦ "G\r @ A¦ j- At(À "Aÿq"AK\r  AuA   skq  jAA   j    I"!   k "\r      AÆ      Â ­A!@  AF\r @@ (LA N\r A! ª E!@@@ ("\r  °  ("E\r  (,AxjK\r \r « A  Aj"6   :    ( Aoq6 @ \r  «   Aÿq! ~@  ½"B4§Aÿq"AÿF\r @ \r @@  D        b\r A !  D      ðC¢ Ê !  ( A@j!  6     Axj6  BÿÿÿÿÿÿÿBð?¿!   # AÐk"$   6Ì A jA A(ü   (Ì6È@@A   AÈj AÐ j A j  Ì A N\r A!@@  (LA N\r A!  ª E!    ( "A_q6 @@@@  (0\r   AÐ 60  A 6  B 7  (,!   6,A !  (\rA!  Æ \r    AÈj AÐ j A j  Ì ! A q!@ E\r   A A   ($    A 60   6,  A 6  (!  B 7 A !    ( " r6 A  A q! \r   «  AÐj$  ~# AÀ k"$   6< A)j! A\'j!	 A(j!\nA !A !@@@@@A !\r@ ! \r AÿÿÿÿsJ\r \r j! !\r@@@@@@ -  "E\r @@@@ Aÿq"\r  \r! A%G\r \r!@@ - A%F\r  ! \rAj!\r - ! Aj"! A%F\r  \r k"\r Aÿÿÿÿs"J\r\n@  E\r     \rÍ  \r\r  6< Aj!\rA!@ , APj"A	K\r  - A$G\r  Aj!\rA! !  \r6<A !@@ \r,  "A`j"AM\r  \r!A ! \r!A t"AÑqE\r @  \rAj"6<  r! \r, "A`j"A O\r !\rA t"AÑq\r @@ A*G\r @@ , APj"\rA	K\r  - A$G\r @@  \r   \rAtjA\n6 A !  \rAtj( ! Aj!A! \r Aj!@  \r   6<A !A !  ( "\rAj6  \r( !A !  6< AJ\rA  k! AÀ r! A<jÎ "A H\r (<!A !\rA!@@ -  A.F\r A !@ - A*G\r @@ , APj"A	K\r  - A$G\r @@  \r   AtjA\n6 A !  Atj( ! Aj! \r Aj!@  \r A !  ( "Aj6  ( !  6< AJ!  Aj6<A! A<jÎ ! (<!@ \r!A! ",  "\rAjAFI\r Aj! A:l \rjA¿Á j-  "\rAjAÿqAI\r   6<@@ \rAF\r  \rE\r\r@ A H\r @  \r   Atj \r6 \r   Atj) 70  E\r	 A0j \r  Ï  AJ\rA !\r  E\r	  -  A q\r Aÿÿ{q"  AÀ q!A !Aê ! \n!@@@@@@@@@@@@@@@@@ -  "À"\rASq \r AqAF \r "\rA¨j!	\n  \n!@ \rA¿j  \rAÓ F\rA !Aê ! )0!A !\r@@@@@@@   (0 6  (0 6  (0 ¬7  (0 ;  (0 :   (0 6  (0 ¬7  A AK! Ar!Aø !\rA !Aê ! )0" \n \rA qÐ ! P\r AqE\r \rAvAê j!A!A !Aê ! )0" \nÑ ! AqE\r   k"\r  \rJ!@ )0"BU\r  B  }"70A!Aê !@ AqE\r A!Aë !Aì Aê  Aq"!  \nÒ !  A Hq\r Aÿÿ{q  !@ B R\r  \r  \n! \n!A !  \n k Pj"\r  \rJ!\r - 0!\r (0"\rAßç  \r!   Aÿÿÿÿ AÿÿÿÿI¶ "\rj!@ AL\r  ! \r!\r ! \r! -  \r )0"PE\rA !\r	@ E\r  (0!A !\r  A  A  Ó  A 6  >  Aj60 Aj!A!A !\r@@ ( "E\r Aj ú "A H\r   \rkK\r Aj!  \rj"\r I\r A=! \rA H\r\r  A   \r Ó @ \r\r A !\rA ! (0!@ ( "E\r Aj ú " j" \rK\r   Aj Í  Aj!  \rI\r   A   \r AÀ sÓ   \r  \rJ!\r	  A Hq\r\nA=!   +0    \r   "\rA N\r \r- ! \rAj!\r   \r\n E\rA!\r@@  \rAtj( "E\r  \rAtj   Ï A! \rAj"\rA\nG\r @ \rA\nI\r A!@  \rAtj( \rA! \rAj"\rA\nF\r A!  \r: \'A! 	! \n! ! \n!   k"  J" AÿÿÿÿsJ\rA=!   j"  J"\r K\r  A  \r  Ó     Í   A0 \r  AsÓ   A0  A Ó     Í   A  \r  AÀ sÓ  (<!A !A=!  6 A! AÀ j$   @  -  A q\r     Ö {A !@  ( ",  APj"A	M\r A @A!@ AÌ³æ K\r A  A\nl"j  AÿÿÿÿsK!   Aj"6  , ! ! ! APj"A\nI\r  ¾ @@@@@@@@@@@@@@@@@@@ Awj 	\n\r  ( "Aj6    ( 6   ( "Aj6    4 7   ( "Aj6    5 7   ( "Aj6    4 7   ( "Aj6    5 7   ( AjAxq"Aj6    ) 7   ( "Aj6    2 7   ( "Aj6    3 7   ( "Aj6    0  7   ( "Aj6    1  7   ( AjAxq"Aj6    ) 7   ( "Aj6    5 7   ( AjAxq"Aj6    ) 7   ( AjAxq"Aj6    ) 7   ( "Aj6    4 7   ( "Aj6    5 7   ( AjAxq"Aj6    + 9       5 @  P\r @ Aj"  §Aq- ÐÅ  r:    B" B R\r  . @  P\r @ Aj"  §AqA0r:    B" B R\r  {~@  BT\r @ Aj"  " B\n" B\n~}§A0r:   BÿÿÿÿV\r @  P\r   §!@ Aj"  A\nn"A\nlkA0r:   A	K! ! \r  # Ak"$ @  L\r  AÀq\r     k"A AI"© @ \r @   AÍ  A~j"AÿK\r     Í  Aj$      AÕ AÖ Ë Ã~~|# A°k"$ A ! A 6,@@ × "BU\r A!	Aô !\n "× !@ AqE\r A!	A÷ !\nAú Aõ  Aq"	!\n 	E!@@ Bøÿ Bøÿ R\r   A   	Aj" Aÿÿ{qÓ    \n 	Í   A¸© AÈ  A q"A° AéÈ    bAÍ   A    AÀ sÓ     J!\r Aj!@@@@  A,jÊ "  "D        a\r   (,"Aj6, A r"Aá G\r A r"Aá F\rA  A H! (,!  Acj"6,A  A H! D      °A¢! A0jA A  A Hj"!@  ü"6  Aj!  ¸¡D    eÍÍA¢"D        b\r @@ AN\r  ! ! ! ! !@ A AI!@ A|j" I\r  ­!B !@  5   |" BëÜ"BëÜ~}>  A|j" O\r  BëÜT\r  A|j" > @@ " M\r A|j"( E\r   (, k"6, ! A J\r @ AJ\r  AjA	nAj! Aæ F!@A  k"A	 A	I!\r@@  I\r A A ( !AëÜ \rv!A \rtAs!A ! !@  ( " \rv j6   q l! Aj" I\r A A ( ! E\r   6  Aj!  (, \rj"6,   j" " Atj   kAu J! A H\r A !@  O\r   kAuA	l!A\n! ( "A\nI\r @ Aj!  A\nl"O\r @ A   Aæ Fk A G Aç Fqk"  kAuA	lAwjN\r  A0jA`A¤b A Hj AÈ j"A	m"Atj!\rA\n!@  A	lk"AJ\r @ A\nl! Aj"AG\r  \rAj!@@ \r( "  n" lk"\r   F\r@@ Aq\r D      @C! AëÜG\r \r M\r \rA|j-  AqE\rD     @C!D      à?D      ð?D      ø?  FD      ø?  Av"F  I!@ \r  \n-  A-G\r  ! ! \r  k"6     a\r  \r  j"6 @ AëÜI\r @ \rA 6 @ \rA|j"\r O\r  A|j"A 6  \r \r( Aj"6  AÿëÜK\r   kAuA	l!A\n! ( "A\nI\r @ Aj!  A\nl"O\r  \rAj"   K!@@ " M"\r A|j"( E\r @@ Aç F\r  Aq! AsA A " J A{Jq"\r j!AA~ \r j! Aq"\r Aw!@ \r  A|j( "\rE\r A\n!A ! \rA\np\r @ "Aj! \r A\nl"pE\r  As!  kAuA	l!@ A_qAÆ G\r A !   jAwj"A  A J"  H!A !   j jAwj"A  A J"  H!A!\r AýÿÿÿAþÿÿÿ  r"J\r  A GjAj!@@ A_q"AÆ G\r   AÿÿÿÿsJ\r A  A J!@   Au"s k­ Ò "kAJ\r @ Aj"A0:    kAH\r  A~j" :  A!\r AjA-A+ A H:    k" AÿÿÿÿsJ\rA!\r  j" 	AÿÿÿÿsJ\r  A    	j" Ó    \n 	Í   A0   AsÓ @@@@ AÆ G\r  AjA	r!    K"!@ 5  Ò !@@  F\r   AjM\r@ Aj"A0:    AjK\r   G\r  Aj"A0:       kÍ  Aj" M\r @ E\r   Aå AÍ   O\r AH\r@@ 5  Ò " AjM\r @ Aj"A0:    AjK\r     A	 A	HÍ  Awj! Aj" O\r A	J! ! \r @ A H\r   Aj  K!\r AjA	r! !@@ 5  Ò " G\r  Aj"A0:  @@  F\r   AjM\r@ Aj"A0:    AjK\r    AÍ  Aj!  rE\r   Aå AÍ      k"   JÍ   k! Aj" \rO\r AJ\r   A0 AjAA Ó      kÍ  !  A0 A	jA	A Ó   A    AÀ sÓ     J!\r \n AtAuA	qj!@ AK\r A k!D      0@!@ D      0@¢! Aj"\r @ -  A-G\r    ¡ !    ¡!@ (," Au"s k­ Ò " G\r  Aj"A0:   (,! 	Ar! A q! A~j" Aj:   AjA-A+ A H:   AH AqEq! Aj!@ " ü"AÐÅ j-   r:    ·¡D      0@¢!@ Aj" AjkAG\r  D        a q\r  A.:  Aj! D        b\r A!\r Aýÿÿÿ   k"j"kJ\r   A    Aj  Ajk" A~j H  "j" Ó     Í   A0   AsÓ    Aj Í   A0  kA A Ó     Í   A    AÀ sÓ     J!\r A°j$  \r.  ( AjAxq"Aj6    )  ) 9    ½     A A Ë      AÕ A Ë  A æ    Ô ¶  (T"( !@ ("  (  ("k"  I"E\r    º   (  j"6   ( k"6@    I"E\r    º   (  j"6   ( k6 A :      (,"6   6 Ë# A k"$  AjAàÅ Aü\n  @@@ A J\r  \r Aj! A!   64   6  A~  k"  I"68    j"6$  6 Aj  Ø !  A~F\r ("    (FkA :   A=6 A! A j$     Aÿÿÿÿ  Ü G   7p    (,  ("k¬7x  (!@ P\r    k¬Y\r   §j!   6hâ~  )x  ("  (,"k¬|!@@@  )p"P\r   Y\r  ± "AJ\r  (!  (,!  B7p   6h     k¬|7xA B|!  (!  (!@  )p"B Q\r   }"  k¬Y\r   §j!   6h     (," k¬|7x@  K\r  Aj :   ® @@ AH\r   D      à¢! @ AÿO\r  Axj!  D      à¢!  Aý AýIApj! AxJ\r   D      `¢! @ A¸pM\r  AÉj!  D      `¢!  Aðh AðhKAj!   Aÿj­B4¿¢<    7    B0§Aq BÀÿÿ B0§r­B0 Bÿÿÿÿÿÿ?7æ# AÐ k"$ @@ AH\r  A j  B Bÿÿ   )(! ) !@ AÿÿO\r  Aj! Aj  B Bÿÿ   Aýÿ AýÿIA~j! )! )! AJ\r  AÀ j  B B9  )H! )@!@ Aô~M\r  Aÿ j! A0j  B B9  Aè} Aè}KAþj! )8! )0!   B  Aÿÿ j­B0    )7   ) 7  AÐ j$ K~ Bÿÿÿÿÿÿ?!@@ B0§Aÿÿq"AÿÿF\r A! \rAA   P   P! ç~~# Ak"$ @@@  B B  E\r   ã E\r  B0§"Aÿÿq"AÿÿG\r Aj       )" )"    )! ) !@  Bÿÿÿÿÿÿÿÿÿ "  Bÿÿÿÿÿÿÿÿÿ "	 A J\r @    	 E\r  ! Að j  B B   )x! )p! B0§Aÿÿq!\n@@ E\r  ! Aà j  B BÀ»À   )h"B0§Aj! )`!@ \n\r  AÐ j  	B BÀ»À   )X"	B0§Aj!\n )P! 	Bÿÿÿÿÿÿ?BÀ ! Bÿÿÿÿÿÿ?BÀ !@  \nL\r @@@  }  T­}"	B S\r @ 	  }"B R\r  A j  B B   )(! ) ! 	B B?! B B?! B! Aj" \nJ\r  \n!@@  }  T­}"	B Y\r  !	 	  }"B R\r  A0j  B B   )8! )0!@ 	Bÿÿÿÿÿÿ?V\r @ B?! Aj! B!  	B"	BÀ T\r  Aq!\n@ A J\r  AÀ j  	Bÿÿÿÿÿÿ? Aø j \nr­B0B BÀÃ?  )H! )@! 	Bÿÿÿÿÿÿ?  \nr­B0!   7    7 Aj$     Bÿÿÿÿÿÿÿÿÿ 7   7 Ù	~~# A0k"$ B !@@ AK\r  At"(¬Ç ! ( Ç !@@@ (" (hF\r   Aj6 -  ! ß ! ç \r A!@@ AUj  AA A-F!@ (" (hF\r   Aj6 -  ! ß !A !	@@@@ A_qAÉ F\r A !\n@ 	AF\r@@ (" (hF\r   Aj6 -  ! ß ! 	, » ! 	Aj"\n!	  A rF\r @ \nAF\r  \nAF\r E\r \nAI\r \nAF\r@ )p"B S\r   (Aj6 E\r  \nAI\r  B S!@@ \r   (Aj6 \nAj"\nAK\r   ²C    )! ) !@@@@@@ \n\r A !	@ A_qAÎ F\r A !\n@ 	AF\r@@ (" (hF\r   Aj6 -  ! ß ! 	, ¹© ! 	Aj"\n!	  A rF\r  \n @@ (" (hF\r   Aj6 -  ! ß !@@ A(G\r A!	B !Bàÿÿ ! )pB S\r  (Aj6@@@ (" (hF\r   Aj6 -  ! ß ! A¿j!\n@@ APjA\nI\r  \nAI\r  Aj!\n Aß F\r  \nAO\r 	Aj!	Bàÿÿ ! A)F\r@ )p"B S\r   (Aj6@@ E\r  	\r A6 B !@@ B S\r   (Aj6 	Aj"	E\r B !@ )pB S\r   (Aj6 A6   Þ @ A0G\r @@ ("	 (hF\r   	Aj6 	-  !	 ß !	@ 	A_qAØ G\r  Aj     è  )! )! )pB S\r   (Aj6 A j      é  )(! ) !B !B !   7    7 A0j$    A F  AwjAIrÍ\n~~~~~# A°k"$ @@ (" (hF\r   Aj6 -  ! ß !A !B !	A !\n@@@@@ A0F\r  A.G\r (" (hF\r  Aj6 -  !@ (" (hF\r A!\n  Aj6 -  !A!\n ß !  ß !B !	@ A0F\r A!@@@ (" (hF\r   Aj6 -  ! ß ! 	B|!	 A0F\r A!A!\nBÀÿ?!A !B !\rB !B !A !B !@@ !@@ APj"A\nI\r  A r!@ A.F\r  AjAK\r A.G\r  \rA! !	 A©j  A9J!@@ BU\r   Atj!@ BV\r  A0j   A j  B BÀý?  Aj )0 )8 ) " )("   ) ) \r   )! ) !\r E\r  \r  AÐ j  B Bÿ?  AÀ j )P )X \r  A! )H! )@!\r B|!A!\n@ (" (hF\r   Aj6 -  ! ß ! @@ \n\r @@@ )pB S\r   ("Aj6 E\r  A~j6 E\r  A}j6 \r B Þ  Aà jD         ·¦  )h! )`!\r@ BU\r  !@ At! B|"BR\r @@@@ A_qAÐ G\r   ê "BR\r@ E\r  )pBU\rB !\r B Þ B !B ! )pB S\r  (Aj6B !@ \r  Að jD         ·¦  )x! )p!\r@ 	  B |B`|"A  k­W\r  AÄ 6  A j   Aj )  )¨BBÿÿÿÿÿÿ¿ÿÿ   Aj ) )BBÿÿÿÿÿÿ¿ÿÿ   )! )!\r@  A~j¬S\r @ AL\r @ A j \r B BÀÿ¿  \r B Bÿ? ! Aj \r  )  \r AJ" )¨    At" r! B|! )! )!\r AJ\r @@ A  k­|"	§"A  A J  	 ­S"Añ I\r  Aj  B !	 )! )!B ! AàjD      ð?A kà   AÐj   Aðj )à )è )Ð" )Ø"á  )ø! )ð!	 AÀj  AqE A I \r B B  A Gqq"r  A°j   )À )È  Aj )° )¸ 	   A j  B  \r B     Aj )  )¨ ) )  Aðj ) ) 	  @ )ð"\r )ø"B B  \r  AÄ 6  Aàj \r  §â  )è! )à!\r AÄ 6  AÐj   AÀj )Ð )ØB BÀ   A°j )À )ÈB BÀ   )¸! )°!\r   \r7    7 A°j$ ­	~~~~|# AÆ k"$ A !A  k"	 k!\nB !A !@@@@@ A0F\r  A.G\r (" (hF\r  Aj6 -  !@ (" (hF\r A!  Aj6 -  !A! ß !  ß !B !@ A0G\r @@@ (" (hF\r   Aj6 -  ! ß ! B|! A0F\r A!A!A !\r A 6 APj!@@@@@@@ A.F"\r B ! A	M\r A !A !B !A !A !\rA !@@@ AqE\r @ \r  !A! E! B|!@ \rAüJ\r  §! Aj \rAtj!@ E\r   ( A\nljAPj!   A0F!  6 A!A  Aj" A	F"! \r j!\r A0F\r   (FAr6FAÜ!@@ (" (hF\r   Aj6 -  ! ß ! APj! A.F"\r  A\nI\r    !@ E\r  A_qAÅ G\r @  ê "BR\r  E\rB ! )pB S\r   (Aj6  |! E! A H\r )pB S\r   (Aj6 E\r A6 B ! B Þ B !@ ("\r  D         ·¦  )! ) !@ B	U\r   R\r @ AK\r   v\r A0j   A j   Aj )0 )8 )  )(  )! )!@  	Av­W\r  AÄ 6  Aà j   AÐ j )` )hBBÿÿÿÿÿÿ¿ÿÿ   AÀ j )P )XBBÿÿÿÿÿÿ¿ÿÿ   )H! )@!@  A~j¬Y\r  AÄ 6  Aj   Aj ) )B BÀ   Að j ) )B BÀ   )x! )p!@ E\r @ AJ\r  Aj \rAtj"( !@ A\nl! Aj"A	G\r   6  \rAj!\r §!@ A	N\r  BU\r   J\r @ B	R\r  AÀj   A°j (  A j )À )È )° )¸  )¨! ) !@ BU\r  Aj   Aj (  Aðj ) ) ) )  AàjA kAt(Ç   AÐj )ð )ø )à )è  )Ø! )Ð! (!@  A}ljAj"AJ\r   v\r Aàj   AÐj   AÀj )à )è )Ð )Ø  A°j AtAØÆ j(   A j )À )È )° )¸  )¨! ) !@ \r"Aj!\r Aj Atj"A|j( E\r A !@@ A	o"\r A ! A	j  B S!@@ \r A !A !AëÜA kAtAÇ j( "\rm!	A !A !A !@ Aj Atj" ( " \rn" j"6  AjAÿq   F Eq"! Awj  ! 	   \rlkl! Aj" G\r  E\r   6  Aj!  kA	j!@ Aj Atj!	 A$H!@@@ \r  A$G\r 	( AÑéùO\r Aÿj!\rA !@ !@@ Aj \rAÿq"Atj"5 B ­|"BëÜZ\r A !  BëÜ"BëÜ~}! §!  >      P  F  AjAÿq"G! Aj!\r  G\r  Acj! ! E\r @@ AjAÿq" F\r  ! Aj AþjAÿqAtj" (  Aj Atj( r6  ! A	j! Aj Atj 6 @@ AjAÿq! Aj AjAÿqAtj!	@A	A A-J!\r@@ !A !@@@  jAÿq" F\r Aj Atj( " At(ðÆ "I\r  K\r Aj"AG\r  A$G\r B !A !B !@@  jAÿq" G\r  Aj AjAÿq"AtjA|jA 6  Aj Aj Atj(   Aðj  B Bå·À   Aàj )ð )ø ) )  )è! )à! Aj"AG\r  AÐj   AÀj   )Ð )Ø B ! )È! )À! Añ j" k"A  A J   J""Að M\rB !B !B ! \r j! !  F\r AëÜ \rv!A \rtAs!A ! !@ Aj Atj" ( " \rv j"6  AjAÿq   F Eq"! Awj  !  q l! AjAÿq" G\r  E\r@  F\r  Aj Atj 6  ! 	 	( Ar6  AjD      ð?Aá kà   A°j ) )  á  )¸! )°! AjD      ð?Añ  kà   A j   ) )ä  Aðj   ) " )¨"  Aàj   )ð )ø  )è! )à!@ AjAÿq"\r F\r @@ Aj \rAtj( "\rAÿÉµîK\r @ \r\r  AjAÿq F\r Aðj ·D      Ð?¢  Aàj   )ð )ø  )è! )à!@ \rAÊµîF\r  AÐj ·D      è?¢  AÀj   )Ð )Ø  )È! )À! ·!@ AjAÿq G\r  Aj D      à?¢  Aj   ) )  )! )! A°j D      è?¢  A j   )° )¸  )¨! ) ! Aï K\r  AÐj  B BÀÿ?ä  )Ð )ØB B  \r  AÀj  B BÀÿ?  )È! )À! A°j      A j )° )¸    )¨! ) !@ Aÿÿÿÿq \nA~jL\r  Aj  å  Aj  B Bÿ?  ) )B B¸À  ! )  AJ"! )  !  B B  !@  j"Aî j \nJ\r    G A Hrq A GqE\r AÄ 6  Aðj   â  )ø! )ð!   7   7  AÆ j$ Ó~@@  ("  (hF\r    Aj6 -  !  ß !@@@@@ AUj  @@  ("  (hF\r    Aj6 -  !  ß ! A-F! AFj! E\r AuK\r  )pB S\r    (Aj6 AFj!A ! ! AvI\r B !@ APjA\nO\r A !@  A\nlj!@@  ("  (hF\r    Aj6 -  !  ß ! APj!@ APj"A	K\r  AÌ³æ H\r ¬! A\nO\r @ ­ B\n~|!@@  ("  (hF\r    Aj6 -  !  ß ! BP|!@ APj"A	K\r  B®×ÇÂë£S\r A\nO\r @@@  ("  (hF\r    Aj6 -  !  ß ! APjA\nI\r @  )pB S\r     (Aj6B  }  !B!  )pB S\r     (Aj6B Â~~# Ak"$ @@@ A$K\r  AG\r A6 B !@@@  ("  (hF\r    Aj6 -  !  ß ! ì \r A !@@ AUj  AA  A-F!@  ("  (hF\r    Aj6 -  !  ß !@@@@@ A G AGq\r  A0G\r @@  ("  (hF\r    Aj6 -  !  ß !@ A_qAØ G\r @@  ("  (hF\r    Aj6 -  !  ß !A! AÁÇ j-  AI\rB !@@  )pB S\r     ("Aj6 E\r   A~j6 \rB !  B Þ  \rA! A\n " AÁÇ j-  K\r B !@  )pB S\r     (Aj6  B Þ  A6  A\nG\r B !@ APj"A	K\r A !@@@  ("  (hF\r    Aj6 -  !  ß ! A\nl j!@ APj"A	K\r  A³æÌI\r ­! A	K\r B\n~! ­!	@@@  ("  (hF\r    Aj6 -  !  ß !  	|!@@@ APj"A	K\r  B³æÌ³æÌT\r A	M\r B\n~" ­"	BX\rA\n!@@@  AjqE\r   AÁÇ j-  "\nK\r  AÁÇ j-  "M\r AlAvAq, ÁÉ !A !\n@@@  ("  (hF\r    Aj6 -  !  ß !  \n t"r!\n@  AÁÇ j-  "M"\r\r  AÀ I\r \n­! \r\rB ­"	" T\r@ ­Bÿ!@@  ("  (hF\r    Aj6 -  !  ß !  	 !  AÁÇ j-  "M\r  X\r A !@@@  ("  (hF\r    Aj6 -  !  ß ! \n  lj!@  AÁÇ j-  "\nM"\r  AÇãñ8I\r ­! \r ­!@  ~"	 \n­Bÿ"BV\r@@  ("  (hF\r    Aj6 -  !  ß ! 	 |!  AÁÇ j-  "\nM\r  B  B   )B R\r B !  AÁÇ j-  M\r @@@  ("  (hF\r    Aj6 -  !  ß !  AÁÇ j-  K\r  AÄ 6  A  BP! !@  )pB S\r     (Aj6@  T\r @ §Aq\r  \r  AÄ 6  B|!  X\r  AÄ 6   ¬" }! Aj$     A F  AwjAIrØ Aü³  "( !@@@@ \r  \rA A~! E\r@@ E\r  !@ -  "À"A H\r @  E\r    6  A G@ (`( \r A!  E\r   Aÿ¿q6 A A¾~j"A2K\r At(° ! Aj"E\r Aj! -  "Av"Apj Au jrAK\r @ Aj!@ AÿqAj Atr"A H\r  A 6 @  E\r    6   k E\r Aj",  "A@H\r  A 6  A6 A!   6 A~ @  \r A  ( EÒ~	~# A°k"$ @@  (LA N\r A!  ª E!@@@  (\r   °   (E\r@ -  "\r A !B !A !@@@@@@ Aÿq"ð E\r @ "Aj! - ð \r   B Þ @@@  ("  (hF\r    Aj6 -  !  ß ! ð \r   (!@  )pB S\r    Aj"6  )x |   (,k¬|!@@@@ A%G\r  - "A*F\r A%G\r  B Þ @@ -  A%G\r @@@  ("  (hF\r    Aj6 -  !  ß ! ð \r  Aj!@  ("  (hF\r    Aj6 -  !  ß !@  -  F\r @  )pB S\r     (Aj6 AJ\r\n \r\n	  )x |  (  (,k¬|! ! Aj!A !@ APj"	A	K\r  - A$G\r  Aj!  	ñ ! Aj! ( ! Aj!A !\nA !	@ -  "APjAÿqA	K\r @ 	A\nl AÿqjAPj!	 - ! Aj! APjAÿqA\nI\r @@ AÿqAí F\r  ! Aj!A ! A G!\n - !A !\r Aj!A!@@@@@@ AÿqA¿j:																								 								 Aj  - Aè F"!A~A ! Aj  - Aì F"!AA !A!A!A ! !A  -  "A/qAF"!@ A r  "AÛ F\r @@ Aî F\r  Aã G\r 	A 	AJ!	   ò   B Þ @@@  ("  (hF\r    Aj6 -  !  ß ! ð \r   (!@  )pB S\r    Aj"6  )x |   (,k¬|!   	¬"Þ @@  ("  (hF\r    Aj6  ß A H\r@  )pB S\r     (Aj6A!@@@@@@@@@@@@ A¨j!  A¿j"AK\r\nA tAñ qE\r\n Aj   A æ   )xB   (  (,k¬}Q\r E\r	 )! )! 	@ ArAó G\r  A jAA©  A :   Aó G\r A : A A : . A 6* A j - "AÞ F"A©  A :   Aj Aj !@@@@ AA j-  "A-F\r  AÝ F\r AÞ G! !  AÞ G": N  AÞ G": ~ Aj!@@@ -  "A-F\r  E\r AÝ F\r\nA-! - "E\r  AÝ F\r  Aj!@@ Aj-  " I\r  !@ A j Aj"j :    -  "I\r  ! A j j :  Aj! A!A\n!A !   A Bë !  )xB   (  (,k¬}Q\r	@ Að G\r  E\r   >    ò     8     9   7   7A 	Aj Aã G"!@@ AG\r  !	@ \nE\r  Atü "	E\r B 7¨A !@@@ 	!@@@  ("	  (hF\r    	Aj6 	-  !	  ß !	 A j 	jAj-  E\r  	:  Aj AjA A¨jí "	A~F\r @ 	AG\r A !@ E\r   Atj (6  Aj! \nE\r   G\r   AtAr"Atÿ "	\r A ! !\rA!\nA ! !\r A¨jî \r !\r@ \nE\r A ! ü "	E\r@ 	!@@@  ("	  (hF\r    	Aj6 	-  !	  ß !	@ A j 	jAj-  \r A !\r !  j 	:   Aj" G\r   AtAr"ÿ "	\r A !\r !A!\nA !@ E\r @@@  ("	  (hF\r    	Aj6 	-  !	  ß !	@ A j 	jAj-  \r A !\r ! !  j 	:   Aj! @@@  ("  (hF\r    Aj6 -  !  ß ! A j jAj-  \r A !A !A !\rA !  (!	@  )pB S\r    	Aj"	6  )x 	  (,k¬|"P\r   QrE\r@ \nE\r   6  Aã F\r @ \rE\r  \r AtjA 6 @ \r A !  jA :    )x |  (  (,k¬|!  A Gj! Aj! - "\r A!\nA !A !\r A ! \nE\r þ  \rþ A!@ \r   «  A°j$     A F  AwjAIr6# Ak"  6    AtjA|j   AK" Aj6  ( C @  E\r @@@@ Aj    <     =    >    7 \\# Ak"$  A Aü  A6L   6, AØ 6    6T   ï !  Aj$   ]  (T!   A  Aj"÷ " k  "   I"º     j"6T   6    j6  @  \r A    6 A,~  A 6   BëÜ"7     BëÜ~}>B@ E\r @@  "( "E\r Aj!   G\r  A      ø Atj#  !@ "Aj! ( \r    kAu¬A!@@  E\r  Aÿ M\r@@ (`( \r  AqA¿F\r A6 @ AÿK\r    A?qAr:    AvAÀr:  A@@ A°I\r  A@qAÀG\r   A?qAr:    AvAàr:     AvA?qAr: A@ A|jAÿÿ?K\r    A?qAr:    AvAðr:     AvA?qAr:    AvA?qAr: A A6 A!    :  A @  \r A    A ù 	   ø&# Ak"$ @@@@@  AôK\r @A (´ "A  AjAøq  AI"Av"v" AqE\r @@  AsAq j"At"A¨´ j" (°´ "(" G\r A  A~ wq6´   A (´ I\r  ( G\r   6   6 Aj!   Ar6  j" (Ar6 A (´ "M\r@  E\r @@   tA t" A   krqh"At"A¨´ j" (°´ " ("G\r A  A~ wq"6´  A (´ I\r (  G\r  6  6   Ar6   j"  k"Ar6   j 6 @ E\r  AxqA¨´ j!A (´ !@@ A Avt"q\r A   r6´  ! ("A (´ I\r  6  6  6  6  Aj! A  6´ A  6´ A (´ "	E\r 	hAt(°¶ "(Axq k! !@@@ (" \r  (" E\r  (Axq k"   I"!    !  !  A (´ "\nI\r (!@@ ("  F\r  (" \nI\r ( G\r  ( G\r   6   6@@@ ("E\r  Aj! ("E\r Aj!@ ! " Aj!  ("\r   Aj!  ("\r   \nI\r A 6 A ! @ E\r @@  ("At"(°¶ G\r  A°¶ j  6   \rA  	A~ wq6´   \nI\r@@ ( G\r    6   6  E\r   \nI\r   6@ ("E\r   \nI\r   6   6 ("E\r   \nI\r   6   6@@ AK\r    j" Ar6   j"   (Ar6  Ar6  j" Ar6  j 6 @ E\r  AxqA¨´ j!A (´ ! @@A Avt" q\r A   r6´  ! (" \nI\r   6   6   6   6A  6´ A  6´  Aj! A!  A¿K\r   Aj"Axq!A (´ "E\r A!@  AôÿÿK\r  A& Avg" kvAq  AtkA>j!A  k!@@@@ At(°¶ "\r A ! A !A !  A A Avk AFt!A !@@ (Axq k" O\r  ! ! \r A ! ! !    ("   AvAqj("F   !  At! ! \r @   r\r A !A t" A   kr q" E\r  hAt(°¶ !   E\r@  (Axq k" I!@  ("\r   (!   !    ! !  \r  E\r  A (´  kO\r  A (´ "I\r (!@@ ("  F\r  (" I\r ( G\r  ( G\r   6   6@@@ ("E\r  Aj! ("E\r Aj!@ ! " Aj!  ("\r   Aj!  ("\r   I\r A 6 A ! @ E\r @@  ("At"(°¶ G\r  A°¶ j  6   \rA  A~ wq"6´   I\r@@ ( G\r    6   6  E\r   I\r   6@ ("E\r   I\r   6   6 ("E\r   I\r   6   6@@ AK\r    j" Ar6   j"   (Ar6  Ar6  j" Ar6  j 6 @ AÿK\r  AøqA¨´ j! @@A (´ "A Avt"q\r A   r6´   !  (" I\r   6  6   6  6A! @ AÿÿÿK\r  A& Avg" kvAq  AtrA>s!    6 B 7  AtA°¶ j!@@@ A  t"q\r A   r6´   6   6 A A  Avk  AFt!  ( !@ "(Axq F\r  Av!  At!   Aqj"("\r  Aj"  I\r   6   6  6  6  I\r ("  I\r   6  6 A 6  6   6 Aj! @A (´ "  I\r A (´ !@@   k"AI\r   j" Ar6   j 6   Ar6   Ar6   j"   (Ar6A !A !A  6´ A  6´  Aj! @A (´ " M\r A   k"6´ A A (´ "  j"6´   Ar6   Ar6  Aj! @@A (Ø· E\r A (à· !A B7ä· A B 7Ü· A  AjApqAØªÕªs6Ø· A A 6ì· A A 6¼· A !A !   A/j"j"A  k"q" M\rA ! @A (¸· "E\r A (°· " j" M\r  K\r@@@A - ¼· Aq\r @@@@@A (´ "E\r AÀ· ! @@   ( "I\r     (jI\r  (" \r A  "AF\r !@A (Ü· " Aj" qE\r   k  jA   kqj!  M\r@A (¸· " E\r A (°· " j" M\r   K\r  "  G\r  k q" "  (   (jF\r !   AF\r@  A0jI\r   !  kA (à· "jA  kq" AF\r  j!  ! AG\rA A (¼· Ar6¼·   !A  !  AF\r  AF\r   O\r   k" A(jM\rA A (°·  j" 6°· @  A (´· M\r A   6´· @@@@A (´ "E\r AÀ· ! @   ( "  ("jF\r  (" \r @@A (´ " E\r    O\rA  6´ A ! A  6Ä· A  6À· A A6 ´ A A (Ø· 6¤´ A A 6Ì· @  At" A¨´ j"6°´   6´´   Aj" A G\r A  AXj" Ax kAq"k"6´ A   j"6´   Ar6   jA(6A A (è· 6´   O\r   I\r   (Aq\r     j6A  Ax kAq" j"6´ A A (´  j"  k" 6´    Ar6  jA(6A A (è· 6´ @ A (´ O\r A  6´   j!AÀ· ! @@@  ( " F\r  (" \r   - AqE\rAÀ· ! @@@   ( "I\r     (j"I\r  (!  A  AXj" Ax kAq"k"6´ A   j"6´   Ar6   jA(6A A (è· 6´   A\' kAqjAQj"    AjI"A6 A )È· 7 A )À· 7A  Aj6È· A  6Ä· A  6À· A A 6Ì·  Aj! @  A6  Aj!  Aj!   I\r   F\r   (A~q6   k"Ar6  6 @@ AÿK\r  AøqA¨´ j! @@A (´ "A Avt"q\r A   r6´   !  ("A (´ I\r   6  6A!A!A! @ AÿÿÿK\r  A& Avg" kvAq  AtrA>s!    6 B 7  AtA°¶ j!@@@A (´ "A  t"q\r A   r6´   6   6 A A  Avk  AFt!  ( !@ "(Axq F\r  Av!  At!   Aqj"("\r  Aj" A (´ I\r   6   6A!A! ! !  A (´ "I\r ("  I\r   6  6   6A ! A!A!  j 6   j  6 A (´ "  M\r A    k"6´ A A (´ "  j"6´   Ar6   Ar6  Aj!  A06 A ! û     6     ( j6   ý !  Aj$   \n  Ax  kAqj" Ar6 Ax kAqj"  j"k! @@@ A (´ G\r A  6´ A A (´   j"6´   Ar6@ A (´ G\r A  6´ A A (´   j"6´   Ar6  j 6 @ ("AqAG\r  (!@@ AÿK\r @ (" AøqA¨´ j"F\r  A (´ I\r ( G\r@  G\r A A (´ A~ Avwq6´ @  F\r  A (´ I\r ( G\r  6  6 (!@@  F\r  ("A (´ I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ !	 "Aj! ("\r  Aj! ("\r  	A (´ I\r 	A 6 A ! E\r @@  ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´  A (´ I\r@@ ( G\r   6  6 E\r A (´ "I\r  6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6 Axq"  j!   j"(!  A~q6   Ar6   j  6 @  AÿK\r   AøqA¨´ j!@@A (´ "A  Avt" q\r A    r6´  !  (" A (´ I\r  6   6  6   6A!@  AÿÿÿK\r   A&  Avg"kvAq AtrA>s!  6 B 7 AtA°¶ j!@@@A (´ "A t"q\r A   r6´   6   6  A A Avk AFt! ( !@ "(Axq  F\r Av! At!  Aqj"("\r  Aj"A (´ I\r  6   6  6  6 A (´ " I\r ("  I\r  6  6 A 6  6  6 Ajû  Ä\n@@  E\r   Axj"A (´ "I\r  A|j( "AqAF\r  Axq" j!@ Aq\r  AqE\r  ( "k" I\r   j! @ A (´ F\r  (!@ AÿK\r @ (" AøqA¨´ j"F\r   I\r ( G\r@  G\r A A (´ A~ Avwq6´ @  F\r   I\r ( G\r  6  6 (!@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! E\r@@  ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´   I\r@@ ( G\r   6  6 E\r  I\r  6@ ("E\r   I\r  6  6 ("E\r  I\r  6  6 ("AqAG\r A   6´   A~q6   Ar6   6   O\r ("AqE\r@@ Aq\r @ A (´ G\r A  6´ A A (´   j" 6´    Ar6 A (´ G\rA A 6´ A A 6´ @ A (´ "	G\r A  6´ A A (´   j" 6´    Ar6   j  6  (!@@ AÿK\r @ (" AøqA¨´ j"F\r   I\r ( G\r@  G\r A A (´ A~ Avwq6´ @  F\r   I\r ( G\r  6  6 (!\n@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! \nE\r @@  ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´  \n I\r@@ \n( G\r  \n 6 \n 6 E\r  I\r  \n6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6  Axq  j" Ar6   j  6   	G\rA   6´   A~q6   Ar6   j  6 @  AÿK\r   AøqA¨´ j!@@A (´ "A  Avt" q\r A    r6´  !  ("  I\r  6   6  6   6A!@  AÿÿÿK\r   A&  Avg"kvAq AtrA>s!  6 B 7 AtA°¶ j!@@@@A (´ "A t"q\r A   r6´   6 A! A!  A A Avk AFt! ( !@ "(Axq  F\r Av! At!  Aqj"("\r  Aj"  I\r   6 A! A! ! ! !  I\r (" I\r  6  6A !A! A!  j 6   6   j 6 A A ( ´ Aj"A 6 ´ û  @  \r  ü @ A@I\r  A06 A @  AxjA AjAxq AI "E\r  Aj@ ü "\r A    A|Ax  A|j( "Aq Axqj"   Iº   þ  		@@  A (´ "I\r   ("Aq"AF\r  Axq"E\r    j"("AqE\r @ \r A ! AI\r@  AjI\r   !  kA (à· AtM\rA !@  I\r @  k"AI\r     AqrAr6   j" Ar6  (Ar6     A !@ A (´ G\r A (´  j" M\r    AqrAr6   j"  k"Ar6A  6´ A  6´   @ A (´ G\r A !A (´  j" I\r@@  k"AI\r     AqrAr6   j" Ar6   j" 6   (A~q6   Aq rAr6   j" (Ar6A !A !A  6´ A  6´   A ! Aq\r Axq j" I\r (!@@ AÿK\r @ (" AøqA¨´ j"	F\r   I\r ( G\r@  G\r A A (´ A~ Avwq6´ @  	F\r   I\r ( G\r  6  6 (!\n@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ !	 "Aj! ("\r  Aj! ("\r  	 I\r 	A 6 A ! \nE\r @@  ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´  \n I\r@@ \n( G\r  \n 6 \n 6 E\r  I\r  \n6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6@  k"AK\r    Aq rAr6   j" (Ar6      AqrAr6   j" Ar6   j" (Ar6     û   ø	   j!@@@@  ("AqE\r A (´ ! AqE\r    ( "k" A (´ "I\r  j!@  A (´ F\r   (!@ AÿK\r @  (" AøqA¨´ j"F\r   I\r (  G\r@  G\r A A (´ A~ Avwq6´ @  F\r   I\r (  G\r  6  6  (!@@   F\r   (" I\r (  G\r (  G\r  6  6@@@  ("E\r   Aj!  ("E\r  Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! E\r@@    ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´   I\r@@ (  G\r   6  6 E\r  I\r  6@  ("E\r   I\r  6  6  ("E\r  I\r  6  6 ("AqAG\r A  6´   A~q6   Ar6  6   I\r@@ ("Aq\r @ A (´ G\r A   6´ A A (´  j"6´    Ar6  A (´ G\rA A 6´ A A 6´ @ A (´ "	G\r A   6´ A A (´  j"6´    Ar6   j 6  (!@@ AÿK\r @ (" AøqA¨´ j"F\r   I\r ( G\r@  G\r A A (´ A~ Avwq6´ @  F\r   I\r ( G\r  6  6 (!\n@@  F\r  (" I\r ( G\r ( G\r  6  6@@@ ("E\r  Aj! ("E\r Aj!@ ! "Aj! ("\r  Aj! ("\r   I\r A 6 A ! \nE\r @@  ("At"(°¶ G\r  A°¶ j 6  \rA A (´ A~ wq6´  \n I\r@@ \n( G\r  \n 6 \n 6 E\r  I\r  \n6@ ("E\r   I\r  6  6 ("E\r   I\r  6  6   Axq j"Ar6   j 6    	G\rA  6´   A~q6   Ar6   j 6 @ AÿK\r  AøqA¨´ j!@@A (´ "A Avt"q\r A   r6´  ! (" I\r   6   6   6   6A!@ AÿÿÿK\r  A& Avg"kvAq AtrA>s!   6  B 7 AtA°¶ j!@@@A (´ "A t"q\r A   r6´    6    6 A A Avk AFt! ( !@ "(Axq F\r Av! At!  Aqj"("\r  Aj" I\r   6    6    6    6  I\r (" I\r   6   6  A 6   6   6û  k~@@  \r A !  ­ ­~"§!   rAI\r A  B §A G!@ ü " E\r   A|j-  AqE\r   A  ©    ? Atd~@@  ­B|BøÿÿÿA (´ç " ­|"BÿÿÿÿV\r   §"O\r  \r A06 AA  6´ç   ~~~# Að k"$  Bÿÿÿÿÿÿÿÿÿ !@@@ P" Bÿÿÿÿÿÿÿÿÿ "BÀ|BÀT P\r  B R BÀ|"	BÀV 	BÀQ\r@  BÀÿÿ T BÀÿÿ Q\r  B ! !@ P BÀÿÿ T BÀÿÿ Q\r  B !@  BÀÿÿ B R\r Bàÿÿ      BP"!B   !  BÀÿÿ P\r@  B R\r   B R\r  !  !  PE\r  ! !    V  V  Q"\n!   \n"	Bÿÿÿÿÿÿ?!   \n"B0§Aÿÿq!@ 	B0§Aÿÿq"\r  Aà j     P"yBÀ B  |§"Aqj A k! )h! )`!   \n! Bÿÿÿÿÿÿ?!@ \r  AÐ j     P"\nyBÀ B  \n|§"\nAqj A \nk! )X! )P! B B=B! B B=! B!  !@  F\r @  k"\nAÿ M\r B !B! AÀ j  A \nk  A0j   \n  )0 )@ )HB R­! )8! B! B!@@ BU\r B !B !    P\r  }!  }  T­}"BÿÿÿÿÿÿÿV\r A j     P"\nyBÀ B  \n§Atj"\n   \nk! )(! ) !  |  |" T­|"BP\r  B B? B! Aj! B! 	B!@ AÿÿH\r  BÀÿÿ !B !A !\n@@ A L\r  !\n Aj   Aÿ j    A k  )  ) )B R­! )! B B=! \n­B0 BBÿÿÿÿÿÿ? ! §Aq!@@@@@  @ AF\r    AK­|" T­|! !   B|" T­|! !   B R A Gq­|" T­|! !   P A Gq­|" T­|! ! E\r    7    7 Að j$ S~@@ AÀ qE\r   A@j­!B ! E\r  AÀ  k­  ­"!  !   7    7æ~A!@  B R Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ V BÀÿÿ Q\r  B R Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ V BÀÿÿ Q\r @     PE\r A @  B S\r @   T  S  QE\r A     B R@   V  U  QE\r A     B R! Ø~A!@  B R Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ V BÀÿÿ Q\r  B R Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ V BÀÿÿ Q\r @     PE\r A @  B S\r    T  S  Q\r     B R   V  U  Q\r      B R! ~~~# AÐk"$  Bÿÿÿÿÿÿ?! Bÿÿÿÿÿÿ?!  B! B0§Aÿÿq!	@@@ B0§Aÿÿq"\nA~jA~I\r A ! 	A~jA~K\r@ P Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ T BÀÿÿ Q\r  B !@ P Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ T BÀÿÿ Q\r  B ! !@  BÀÿÿ B R\r @  BÀÿÿ PE\r B !Bàÿÿ ! BÀÿÿ !B !@  BÀÿÿ B R\r B !@  B R\r Bàÿÿ    P!B !@  B R\r  BÀÿÿ !B !A !@ Bÿÿÿÿÿÿ?V\r  AÀj     P"yBÀ B  |§"Aqj A k! )È! )À! Bÿÿÿÿÿÿ?V\r  A°j     P"\ryBÀ B  \r|§"\rAqj  \r jApj! )¸! )°! A j B1 BÀ "B"B B°æ¼õ  }"B   AjB  )¨}B  B   Aj )B? )B"B  B   Aðj B B  )}B   Aàj )ðB? )øB"B  B   AÐj B B  )è}B   AÀj )ÐB? )ØB"B  B   A°j B B  )È}B   A j B  )°B? )¸BB|"B   Aj BB  B   Að j B B  )¨ ) " )|" T­| BV­|}B   AjB }B  B    \n 	kj"\nAÿÿ j!	@@ )p"B" )B? )"B|"B|"B " BÀ "B"B "~" B"B " )xB B? B?|  T­|  T­|B|"B "~|" T­  Bÿÿÿÿ" B?" BBÿÿÿÿ"~|" T­|  ~|  ~"  ~|" T­B  B |  B |" T­|  Bÿÿÿÿ" ~"  ~|" T­   Bþÿÿÿ"~|" T­||" T­|   ~"  ~|"  ~|"  ~|"B   T­  T­|  T­|B |" T­|    ~"  ~|"B   T­B |" T­  B |" T­||" T­| A   B "  ~| T­B"V  Q­|" T­|"Bÿÿÿÿÿÿÿ V\r   ! AÐ j  BÀ T"­""   B A?s­"    \nAþÿ j 	 Aj!	 B1 )X} )P"B R­}!B  }! Aà j B B?" B"    B0 )h} )`"B R­}!B  }! !@ 	AÿÿH\r  BÀÿÿ !B !@@ 	AH\r  B B?! 	­B0 Bÿÿÿÿÿÿ?! B!@ 	AJ\r B ! AÀ j  A 	k  A0j   	Að j  A j   )@" )H"  )8 )(B ) "B?} )0" B"T­}!  }! Aj  BB     BB     B" |" V   T­|" V  Q­|" T­|"  BÀÿÿ T  )V  )"V  Qq­|" T­|"  BÀÿÿ T  ) V  )"V  Qq­|" T­| !   7    7 AÐj$ & @A (ð· \r A  6ô· A   6ð·     6   6 A !@  (  G\r   (!     A AK  \n   $  # ô~# Ak"$  ½"Bÿÿÿÿÿÿÿ!@@ B4Bÿ"P\r @ BÿQ\r  B! B<! Bø |! B! B<!Bÿÿ!@ PE\r B !B !B !  B  y§"A1j  )BÀ !Aø  k­! ) !   7    B0 B 7 Aj$ ê~# Ak"$  ¼"Aÿÿÿq!@@ Av"Aÿq"E\r @ AÿF\r  ­B! AÿqAÿ j!B ! ­B!B !Aÿÿ!@ \r B !A !B !  ­B  g"AÑ j Aÿ  k! )BÀ ! ) !   7    ­B0 Av­B? 7 Aj$ ¡~# Ak"$ @@ \r B !B !   Au"s k"­B  g"AÑ j  )BÀ A k­B0|BB  A H! ) !   7    7 Aj$ ~# Ak"$ @@ \r B !B !  ­B Að  g"Ask  )BÀ A k­B0|! ) !   7    7 Aj$  A  A S~@@ AÀ qE\r   A@j­!B ! E\r  AÀ  k­  ­"!  !   7    7µ~~~# Aà k"$  Bÿÿÿÿÿÿ?!  B! Bÿÿÿÿÿÿ?"B !	 B0§Aÿÿq!\n@@@ B0§Aÿÿq"A~jA~I\r A ! \nA~jA~K\r@ P Bÿÿÿÿÿÿÿÿÿ "\rBÀÿÿ T \rBÀÿÿ Q\r  B !@ P Bÿÿÿÿÿÿÿÿÿ "BÀÿÿ T BÀÿÿ Q\r  B ! !@  \rBÀÿÿ B R\r @  PE\r Bàÿÿ !B ! BÀÿÿ !B !@  BÀÿÿ B R\r   \r!B !@ PE\r Bàÿÿ ! BÀÿÿ !@  \rB R\r B !@  B R\r B !A !@ \rBÿÿÿÿÿÿ?V\r  AÐ j     P"yBÀ B  |§"Aqj A k! )X"B !	 )P! Bÿÿÿÿÿÿ?V\r  AÀ j     P"yBÀ B  |§"Aqj   kAj! )H! )@!  \nj jAj!\n@@ B"B B" B "~" B"B " 	B"	~|"\r T­ \r B1 Bÿÿÿÿ" Bÿÿÿÿ"~|" \rT­|  	~|  Bþÿ"\r ~"  ~|" T­   Bÿÿÿÿ"~|" T­||" T­|  	~"  ~|" T­B  B |  B |" T­|  \r 	~"  ~|"	  ~|"  ~|"B  	 T­  	T­|  T­|B |" T­|   \r ~"	  ~|"B   	T­B |" T­  B |" T­||" T­|   B " \r ~|" T­|" T­|" T­|"BÀ P\r  \nAj!\n B?! B B?! B B?! B!  B!@ \nAÿÿH\r  BÀÿÿ !B !@@ \nA J\r @A \nk"Aÿ K\r  A0j   \nAÿ j"\n  A j   \n  Aj          )  ) )0 )8B R­! )( )! )! ) !B ! \n­B0 Bÿÿÿÿÿÿ?!  !@ P BU BQ\r   B|"P­|!@  BB Q\r  !   B|" T­|!   7    7 Aà j$ u~    ~  ~| B " B "~| Bÿÿÿÿ" Bÿÿÿÿ"~"B   ~|"B | Bÿÿÿÿ  ~|"B |7   B  Bÿÿÿÿ7   A $ A AjApq$  # # k #  # T# Ak"$      B  ) !   )7   7  Aj$ ©~# A k"$  Bÿÿÿÿÿÿ?!@@ B0Bÿÿ"§"AÿjAýK\r   B< B! Aj­!@@  Bÿÿÿÿÿÿÿÿ" BT\r  B|!  BR\r  B |!B   BÿÿÿÿÿÿÿV"!  ­ |!@   P\r  BÿÿR\r   B< BB! Bÿ!@ AþM\r Bÿ!B ! @Aø Aø  P"" k"Að L\r B ! B !  BÀ  !A !@  F\r  Aj   A k  ) )B R!       ) "B< )B! @@ Bÿÿÿÿÿÿÿÿ ­"BT\r   B|!  BR\r   B  |!   B    BÿÿÿÿÿÿÿV"!  ­! A j$  B4 B  ¿~# A k"$  Bÿÿÿÿÿÿ?!@@ B0Bÿÿ"§"AÿjAýK\r  B§!@@  P Bÿÿÿ"BT BQ\r  Aj!   BB R\r  Aq j!A   AÿÿÿK"!AA  j!@   P\r  BÿÿR\r  B§Ar!Aÿ!@ AþM\r Aÿ!A !@Aÿ Aÿ  P"" k"Að L\r A !A !  BÀ  !A !@  F\r  Aj   A k  ) )B R!       )"B§!@@ )  ­" P Bÿÿÿ"BT BQ\r  Aj!   BB R\r  Aq j! As  AÿÿÿK"! A j$  At B §Axqr r¾\n   $ #   kApq"$   # Äç AÊÉj     =~ !~ {} {arch} | ml_add_property entity severity infinity entry retry .arch-inventory input line too big; out of memory temporary library primary py        specified in the comma-separated \'list\'. The list can contain any finally body ruby Ruby array pyx hxx rexx cxx rx mx plx   --excmd=number|pattern|mix infix prefix tex complex Flex regex index Tex -+   0X0x -0X+0X 0X-0x+0x 0x throw shadow new view newcov env equ %lu %u next xref output input inout /dev/stdout        Write tags to specified file. Value of "-" writes tags to stdout %s tags to stdout =cut const newlist namelist   --languages=[+|-]list -%c: Invalid list internal-sort dll_export transport dll_import ushort convert static_assert Darren Hiebert part ml_add_dnet_connection_script ml_add_lang_connection_script ml_add_connection_script ml_add_java_connection_script ml_add_dnet_table_script ml_add_lang_table_script ml_add_table_script ml_add_java_table_script JavaScript noexcept not slot uint constraint event intent current component Development assignment comment fragment transient enum constant invariant Ant result default exit inherit .git explicit implicit bit wait set dhiebert@users.sourceforge.net http://ctags.sourceforge.net let target bet struct inspect disconnect select reject object Object abstract float original ctags format unknown format bat wchar_t throws views anonymous bus namelists imports parts MobiLink Conn Scripts MobiLink Table Scripts entry points events type and structure components implements enum constants units sets t,target,targets p,project,projects formats unless process access itcl::class interface contents, generic names, and operators cursors a,anchor,named anchors chapters others triggers class members class, struct, and union members autocommand groups .deps list-maps macros returns all patterns options fragment definitions d,define,constant definitions functor definitions macro definitions function definitions local definitions subtype definitions variable definitions package definitions record definitions f,function,functions j,jsfunction,javascript functions f,function,JavaScript functions subsubsections s,section,sections enumerations entity declarations component declarations constant declarations exception declarations structure declarations signature declarations subroutine declarations external variable declarations external and forward variable declarations function prototypes and declarations procedure prototypes and declarations publications scons contains domains m_trans m_bad_trans synonyms g,group,group items d,data,data items programs l,label,labels %s disables totals tasks links common blocks js this subparagraphs p,paragraph,paragraphs value bindings mxtags etags .ctags Exuberant Ctags file-tags %s disables file name tags        Should tags scoped only for a single file (e.g. "static" tags   --fields=[+|-]flags   --extra=[+|-]flags typedefs yes indexes line-directives c,class,classes derived types and structures features procedures function prototypes subtypes enum types net data types register data types s,subroutine,subroutines extended format; --format=1 will not append ;" to lines defines enumeration names union names structure names record names modules tables v,variable,variables local, common block, and namelist variables local variables global variables program (global) and module variables properties local entities implies        Restrict files scanned for tags to those mapped to langauges   --list-languages packages includes references services n,namespace,namespaces i,interface,interfaces records wildcards singleton methods  in %.02f seconds  in %.01f seconds   --<LANG>-kinds=[+|-]kinds list-kinds extends user-defined commands record fields .arch-ids P,program,program ids _darcs abs pas alias bas dim as %-8s %s%s%s %s	%s%s %s%c%s %s	inherits:%s %s	access:%s %s	typeref:%s:%s %s	%s:%s %s	implementation:%s %s	signature:%s %s	returntype:%s %s	language:%s %s.%s  *.%s  .%s Unknown option: --%s Unknown option: -%s %s+%s ignoring null tag in %s %s: %s Unexpected end of file: %s  : %s .bzr vr asr constexpr xor wor A constructor Constructor estructor Module or functor operator enumerator filter-terminator cursor Unknown error xnor vnor onor nnor lnor inor cnor trior for over register chapter NULL file pointer filter after parameter character BitKeeper handler trigger integer buffer member externvar bind_var char augroup lsp clisp Lisp asp Asp hpp cpp mlprop drop loop /tmp comp   --help strip php endp cp vmap omap nmap lmap imap langmap vnoremap onoremap nnoremap lnoremap inoremap cnoremap cmap auto goto downto endmacro no go endfo do unknown .svn fun ftn return extern   --exclude=pattern common regex support not available; required for --%s option Unsupported parameter \'%c\' for --%s option Missing parameter for "%s" option Invalid value for "%s" option Unsupported value for "%s" option Unsupported parameter \'%c\' for "%s" option Unknown language "%s" in "%s" option Etags must be enabled to use "%s" option An exception Exception transition f,function private function public function A function Function subsubsection configuration subroutine declaration creation publication   --version dimension precision union Python mlconn =begin domain assign align foreign frozen open when then Fortran nan boolean synonym enum htm asm Asm pm from vim dim Vim item vnorem onorem nnorem lnorem inorem cnorem endm scm program specparam sl url srl hrl perl Perl sql pl rol Cobol mxml build.xml phtml sml OCaml null stdcall until   --format=level Eiffel block label vhdl itcl Tcl cbl val pure virtual elemental literal pexternal cexternal internal optional final signal inertial real pascal Pascal local logical pglobal cglobal mawk gawk Awk tk task mk ml_add_lang_conn_script_chk ml_add_lang_table_script_chk coverage_block check back mak weak pxi vri tri sli mli bi append mode is not compatible with zsh ksh wish bsh bash vrh subparagraph hh switch match catch DosBatch sch foreach Sh debug Verilog ulong kind-long indexing using   --filter-terminator=string Erlang SLang sig .hg trireg mxtag Failed to update \'sorted\' pseudo-tag of /usr/local/etc/ctags.conf inf elsif elseif endif off ref cpdef endef langdef typedef cdef coverage_def endf native tag-relative recursive save true unique value rescue byte attribute official site obsolete delete private m_state m_bad_state generate separate template delegate create use recurse verbose   --license else false 0=unsorted, 1=sorted, 2=foldcase structure architecture signature feature ensure impure configure procedure vnore onore nnore lnore inore .cvsignore .bzrignore cnore wire require where declare abstype prototype subtype datatype file-scope done subroutine inline undefine redefine `define realtime scheme Scheme rename typename   --langdef=name Type name %s ignores output tag file name -%s option may not follow a file name module Module volatile while GNUmakefile [Mm]akefile   --options=file   --etags-include=file cannot open temporary file        Specify string to print to stdout following the tags for each file cannot sort tag file %lu tag%s added to tag file cannot open tag file Cannot analyze tag file Failure on attempt to read file double mutable mltable allocatable Ignoring non-option in %s variable Global variable detachable like Make        A list of tokens to be specially handled is read from either the autom4te.cache range   --language-force=language Badly formed language map for %s language Unterminated file name pattern for %s language linkage package exclude etags-include filter mode override language-force once sequence equivalence service namespace interface pxd record forward pod mod Object\'s method singleton method not found bind append friend =end begin/end wand nand command triand        Behave as a filter, reading file names from standard input and excmd fold Record field A \'structure\' field %s	line:%ld void vhd synchronized %lu tag%s sorted protected unaffected -%s option specified more than once, last value used deferred already considered shared postponed %ld file%s, %ld line%s (%ld kB) scanned unsigned packed attached OCaml Maximum depth reached guarded expanded overload "--%s" option is obsolete; use "--language-force" instead *Cc!#$Dd __anon%d proc inc comc static automatic intrinsic Basic generic public rec cc %15s%c %s	%s%c private sub public sub rb pb cob bb MatLab fohiILpDb w+b a+b rwa java Java lua Lua cdata block data asa extra sra Vera pragma vnorema onorema nnorema lnorema inorema cnorema sla ` __init__ __attribute__ __END__ __DATA__ .-_ !%&$#+-<>=/?@\\~\'^|*_ !_ %c^   --totals=[yes|no]   --links=[yes|no]   --line-directives=[yes|no]   --filter=[yes|no]   --tag-relative=[yes|no]   --recurse=[yes|no]   --verbose=[yes|no]   --file-scope=[yes|no]   --append=[yes|no]   --if0=[yes|no]   --list-maps=[language|all]   --list-kinds=[language|all]  [off]   --sort=[yes|no|foldcase]  [disabled] +-*/%^&|~!=<>,[] *.[68][68][kKsSxX] *.29[kK] ^[ 	]*((var|public|protected|private|static)[ 	]+)+\\$([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*)[ 	]*[=;] *.[xX][68][68] %[^;\n] %[^	]%[	]%[^	]%[	]%[^\r\n] @./\\ tags.XXXXXX REXX STDOUT SLOT BIT TAG_FILE_FORMAT CVS ETAGS CTAGS RCS SCCS TAG_PROGRAM_AUTHOR FOR TMPDIR PHP FTN TAG_PROGRAM_VERSION EIFGEN NAN ASM SCM PROGRAM TAG_PROGRAM_URL HRL ERL SQL HTML SML VHDL CBL SH PENDING INF NONE HOME TAG_PROGRAM_NAME %sTAG_FILE TAG_FILE_SORTED RESYNC YACC DHOB COB LIB BETA -@ +@ ;*@        be included in the output [yes]?        Should tags should be appended to existing tag file [no]?        Should #line directives be processed [no]?        Should C code within #if 0 conditional branches be parsed [no]?        Should paths be relative to location of tag file [no; yes when -e]? _$?   -h <list> <script> <silent> <expr> <buffer> <Leader> <special> <unique>   -f <name>   -I <list|@file>   -L <file> <SID> >> <=> */+=<> -> <a([ 	]+[a-z]+="?[^>"]*"?)*[ 	]+name="?([^>"]+)"?([ 	]+[a-z]+="?[^>"]*"?)*[ 	]*> []= >= === <= := {;,= set[ 	]+([A-Za-z_0-9]+)[ 	]*= ^[ 	]*(\\$|::\\$|\\$this->)([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*)[ 	]*= _.?!= << {; ,; ^[ 	]*implements[ 	]+\\([ 	]*"([^"]*)"[ 	]*\\)[ 	]*;     Adding to %s language map:     Setting %s language map: %s	file: kind: :: ^([A-Za-z0-9@#$\\.!?_]+)[ 	]*: ^([A-Za-z][A-Za-z_0-9]+)[ 	]*: 0123456789 Copyright (C) 1996-2009 f77 F77 Oct 23 2026 f95 F95 head4 php3 head3 \\2.\\3 21:56:53 head2 \\2 supply1 tri1 head1 \\1 *.A51 supply0 tri0 if0 f90 F90 /        Print this option summary.        Print version identifier to standard output.   -x   Print a tabular cross reference file to standard output. "%s" doesn\'t look like a tag file; I refuse to overwrite it.        Define a new language to be parsed with regular expressions.        Output list of language mappings.        Specify list of file extensions to be treated as include files.        Output list of supported languages.   -e   Output tag file for use with Emacs.   -n   Equivalent to --excmd=number.   -u   Equivalent to --sort=no.   -N   Equivalent to --excmd=pattern.        Override default mapping of language to source file extension.        Output a list of all tag kinds for specified language or all.   -o   Alternative for -f.   -R   Equivalent to --recurse.   -V   Equivalent to --verbose.        Print details of software license.   -a   Append the tags to an existing tag file.        Enable verbose messages describing actions on each source file.        command line or the specified file.        A list of source file names are read from the specified file.        Force all files to be interpreted using specified language.        parsed when --filter is enabled.        If specified as "-", then standard input is read.        Specify file from which command line options should be read.        Uses the specified type of EX command to locate tags [mix].       Include selected extension fields (flags: "afmikKlnsStTz") [fks].        Indicate whether symbolic links should be followed [yes].        writing tags to standard output [no].        Print statistics about source and tag files [no].        Recurse into directories supplied on command line [no].        built-in or user-defined language [all].        ["tags"; or "TAGS" when -e supplied].        Force output of specified tag file format [2].        [".h.H.hh.hpp.hxx.h++"]. ^[ 	]*([A-Z0-9][A-Z0-9-]*)[ 	]+SECTION\\. ^[ 	]*[FSR]D[ 	]+([A-Z0-9][A-Z0-9-]*)\\. ^[ 	]*PROGRAM-ID\\.[ 	]+([A-Z0-9][A-Z0-9-]*)\\. ^[ 	]*[0-9]+[ 	]+([A-Z0-9][A-Z0-9-]*)\\. ^[ 	]*([A-Z0-9][A-Z0-9-]*)\\.        Should tags be sorted (optionally ignoring case) [yes]?.        Enable/disable tag kinds for language <LANG>. reading...   -F   Use forward searching patterns (/.../) (default).       Include reference to \'file\' in Emacs-style tag file (requires -e).   -B   Use backward searching patterns (?...?).       Include extra tag entries for selected information (flags: "fq").       Exclude files and directories matching \'pattern\'. No files specified. Try "%s --help". - r+ a+ :?+ h++ c++ C++ ^[ 	]*<[ 	]*target[^>]+name="([^"]+)".* ^[ 	]*<[ 	]*project[^>]+name="([^"]+)".* ** (*  (now %lu tags) slots (fragment uses) types (structs and records)  (%lu kB/s)   --langmap=map(s) %s(%s)  (%s)  (removed from %s) enumerators (values inside an enumeration) constants (define, parameter, specparam) (null) patterns (virtual or rebound) ^[ 	]*[0-9]+[ 	]+([A-Z0-9][A-Z0-9-]*)[ 	]+(BLANK|OCCURS|IS|JUST|PIC|REDEFINES|RENAMES|SIGN|SYNC|USAGE|VALUE) (NONE) f,file,file descriptions (FD, SD, RD) ^function[ 	]*\\[.*\\][ 	]*=[ 	]*([a-zA-Z0-9_]+) ^function[ 	]*[a-zA-Z0-9_]+[ 	]*=[ 	]*([a-zA-Z0-9_]+) ^:([A-Za-z_0-9]+) ^[ 	]*define[ 	]*\\([ 	]*[\'"]?([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*) ^[ 	]*((final|abstract)[ 	]+)*class[ 	]+([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*) ^[ 	]*interface[ 	]+([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*) ^[ 	]*((static|public|protected|private)[ 	]+)*function[ 	]+&?[ 	]*([A-Za-z-ÿ_][0-9A-Za-z-ÿ_]*) () (^|[ 	])([A-Za-z0-9_]+)[ 	]*[=:][ 	]*function[ 	]*\\( (^|[ 	])([A-Za-z0-9_.]+)\\.([A-Za-z0-9_]+)[ 	]*=[ 	]*function[ 	]*\\( ^[ 	]*function[ 	]*([A-Za-z0-9_]+)[ 	]*\\( output file name may not begin with a \'-\' \'\'\' & % ^function[ 	]*([a-zA-Z0-9_]+)[^=]*$ ^.*define[ 	]+([A-Z_][A-Z0-9_]*)[^;]*$ C# cannot recurse into directory "%s" no option file supplied for "%s" cannot open "%s" cannot open list file "%s" cannot open option file "%s" cannot open source file "%s" ;" """ ! class  MobiLink Properties  %-16s %4lu %-16s  %-16s %-10s %4lu %-16s  lsr  lxor  lor  lsl  cpdef  cdef  include  mod  land  \n      now:  Installing parsers:      Setting default header extensions:    Optional compiled features:      Enabled languages:      %s:      Restoring default %s language map:  Warning:        adding:  -  ,  +       %s: unterminated character string at line %lu\n %s: confusing argument declarations beginning at line %lu\n %s: unexpected closing brace at line %lu\n %s: failed to find match for \'%c\' at line %lu\n Reading filter input\n     clearing list\n No options will be read from files or environment\n Reading command line arguments\n Setting option defaults\n %s%c  %s%s\n   Option: --%s=%s\n   Option: --%s\n   Option: -%s\n   Option: -%s %s\n %s %s, %s %s\n Ignoring non-option in %s\n     adding exclude patterns from %s\n Considering option file %s: %s\n     adding exclude pattern: %s\n     ignore token: %s\n   Compiled: %s, %s\n   Addresses: <%s>, %s\n %s: not fixed source form; retry as free source form\n %s: retrying file with fallback brace matching algorithm\n       clearing\n %s parser definition must define one and only one parsing routine\n Reading initial options from command line\n parser definition must contain name\n OPENING %s as %s language %sfile\n Reading list file\n sorting tag file\n \n%s,include\n Running in etags mode\n %s%s%lu,%ld\n \n%s,%ld\n Cannot shorten tag file: errno = %d\n Usage: %s [options] [file(s)]\n Reading options from $CTAGS\n     Restoring default language maps:\n   Installing default exclude patterns:\n     Header Extensions:\n   Installing default language mappings:\n %s%lu,0\n %s%s	%s	/%s/\n This program is distributed in the hope that it will be useful,\nbut WITHOUT ANY WARRANTY; without even the implied warranty of\nMERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the\nGNU General Public License for more details.\n\nYou should have received a copy of the GNU General Public License\nalong with this program; if not, write to the Free Software\nFoundation, Inc., 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.\n ignoring "%s" (directory)\n ignoring "%s" (recursive link)\n ignoring "%s" (symbolic link)\n ignoring "%s" (special file)\n ignoring %s (unknown language)\n ignoring %s (language disabled)\n RECURSING into directory "%s"\n excluding "%s"\n This program is free software; you can redistribute it and/or\nmodify it under the terms of the GNU General Public License\nas published by the Free Software Foundation; either version 2\nof the License, or (at your option) any later version.\n\n , 	\n %s	%s	  	           Õ  $ î Ù#                 ( ÷" ä" ]#                     ÿÿÿÿ          ÿÿÿÿ   ÿÿÿÿ   ÿÿÿÿ   ÿÿÿÿ   ÿÿÿÿ              	      \n                  \r   ÿÿÿÿ                           E        q    ¨    µ 	   \n \n   æ&    M\'    A     å    l \r       Ò    T ù          c b ]     ;         V        é        é                                    A        V        é                ×        ]                                ;         Ó       é        V        é        ¨                  ¡         Æ        ×                Ì                    Î                                                                                                                                                                                                                                «2    `  _ §2 3  \\  ­$ _$     ¾     Ö              õ Ö "     ú%  Ö Ñ ú% ? Ê  x  N         R!                            Ü               ã	               \'               /               z               ¼                              X 	           C \n             8            G            ; \r           ü               Ï               ¯               O                           N                           Ã               $            1            Ì           Ú              h              n              ;                                       ¨            V                3 !              é "              û #           # $           Ú %              £ &              ; \'              Ê )              Ä *              Ö (            +              × ,             -              ? .              z /           Ú 0              á	 1              Ò 2              Ù	 3              + 4              Í 5             a 8               6             7              ¸ 9              D :             ½ ;              ì <               =              i @              ¯ >              ¥ ?              Ê A            ) B               C           x  D           ± E             4 F            G              « I           ¨ J             à H              O  K          ¹ L              ¤ M             Ò N            6 O           é P              n Q              ø R              d\n S             T            H U              ç	 W              ° X              ! V              K  Y             B Z           z [              Ê \\              o ]              c ^             ¦ _            ª `               a             Ö b            à c          ò d           @ e            û f                                                                                       \r                            ÿÿÿÿ      ÿÿÿÿ   	   ÿÿÿÿÿÿÿÿ\n   ÿÿÿÿ   ÿÿÿÿ             ÿÿÿÿ   ÿÿÿÿ      ÿÿÿÿ   ÿÿÿÿ             ÿÿÿÿÿÿÿÿ   ÿÿÿÿ      ÿÿÿÿÿÿÿÿÿÿÿÿ   ÿÿÿÿ   ÿÿÿÿ	   \n   ÿÿÿÿ                ÿÿÿÿÿÿÿÿ   ÿÿÿÿ      ÿÿÿÿ   ÿÿÿÿÿÿÿÿÿÿÿÿ   	   ÿÿÿÿ\n         \r               É ²  Z$ ´$     < ª     ß             É         ¤    ×        ¶    ¾    G    ±    \n 	   . \n   ç    a    Q \r   z        1        E        ã        û    6    ~    à        #    L\r        <    [    Ù     9 !   f\n "    #   ? $   p %   Á &   º \'   ¯ (   « )   © *   B +   K ,   s -   ç .    /   G 0   I  1   ì 2   ï 3    4   « 5    6   B 7    8    9   ; :   ¦ ;    <           P D$ F @$     × e     é     ò    ú            4        d\n    ¨    û 	    \n   #    1    6 \r   K     C    ç     x     Ê    O     G    â    ¦    è             _ ¨ 0 9( «( M( k$ î# ý# =( ¯( Q(                 ;         V     ¸        ú    U    ë    V    M 	   È	 \n   ô     O     \r           $    Þ    E    C     ¹    û    5    é    #    q        ;        à    ×    `     E     ò !   ä "   I #   D $   \r %   á &   1 \'   ð (   M )   Ì *   Y +   Ê ,   ) -   x  .    /   , 0   å 1   u 2    3   ì 4   ° 5   O  6    7   ] 8   0 9   Ç :   « ;    <   c =    >    ?   Ö @   ò A   ï B   û C   Ñ u     a\n                 é     ò    ú            4        d\n    ¨    û 	    \n   #    1    6 \r   K     C    ç             Æ I ¸ [ J E     à      \r      É s     9      â     ¤     x    G        +    1    E        ¨    , \n   é \n   < 	       Ã \r   =        ä    +    ú    ò         ¸    Ò    «    K         Í     \r   Ö    û        © )   w8 )   |8 )   W8 )   Q8 )   \\8 )   L8 )   ø )   & ,    (   6 (    ë G  é  ? Í Í Í Í Í Í ÿÿÿÿ   ÿÿÿÿ   ÿÿÿÿ       , D¬      ¬     Á\n  ¬     Ô ¬    §( x¬     u |¬    k ¬     M\n ¬      T¬     h ¬    @\n ¬     \\¬     y g       q h       ¨ i       ý  j        k       X l      5 m       n      ­ o       X o        o       ¡\r p       : q       ³ r       ) s      c t      þ u      \r v      $ w        x      G y             \r,     Æ1     g*    F&    Ü    }/     D1    ü%    õ)    à/    R&        ,    d&    ¯,    _-     *     ×*    +    £+     ·*    Ã+    )    E"    ó$    *    }1    B    >2          Ü-    A    ö1    +    .    -"    æ\n    Ë$    Õ!    b    ¨.        \\    7-          ª/        µ(    Y"    f%    G    1        )    X3    ý*    ì    ô,    R    T\r         M/    %    ã+     ¸!     4%    ¥!    g.    "    C+    \r    <*    j"    Ì)        -    "    /     ¬"     Ä0     é!     ­%    !    Õ.    "    =,    C    ×(         |                 _ _$ 3 \\  §2 F  X                 z   {   |   }   ~                                                                                                          ¡   ¢   ô Å     X Ý  J                 ( u( `( U( ¬ ñ Ä ô x E ¨      [( t        á Ò Â	             ª       ¬  ô          á" Ø& 3 8   Ä$ Á$ 3 ³( 7 ±2 2 v& O\' 7 !   ã& P\' Ö& Ü& y& à& ß& L\'     G!                 $$ !$ R e % Ú          ^$         ;     z ¸     ý    ¤ þÿÿÿ         <    ,    t    ]        Í    T             ×     f\n     x    ï     j    õ    E    é    #    1     	     \n   p    û    X \r   ¨            i    !        å    ú    *        4            A            `    Ú    7     Å !   ~ "    #   G $   > %    &   û \'   ¦ (   « )   q *    +   = ,   m -     .   ½\r /    0   ¾ 1   Ï 2    3    4   g 5   N 6    7    8    9   ù :   Û ;   0 <   v =     >   ? ?     @   k A    B   Ä C   ÿ D    E   \n F    G           Á k  À     I         º         þ    û    Ö    )    &                                 ¦             T     Ú    é    Ê    Ä        ä    ½    á     ,    \\    Ã    1     (    ~(    n    `    ¢(    (    [    Ú    ¢    À    I    â    \n    » å         Á     :    Û    É        ¤    g    þ     À    ¢ 	   x \n   ¸    ï      \r   _    X    ï    	    0    á         1        E    *     V        ¨    é    æ    p     ?    Û     # !    "    #   # $   Ê %   f\n &   µ \'     (   a )   è *   p +   ò ,   ø -   N .    /   ³ 0    1   Á 2    3   ò 4   m 5   ¡ 6   © 7   ¦ 8   2 9   i :   ¥ ;   t <    =   2 >    ?   æ @   å A   ± B   ó C   4 D   [ E   { F   ì G   1  H    I   m J   C! K   Þ L   ! M   B N    O   « P    Q    R    S    T   ô U    V    W   q X   ~ Y   ¦ Z   û [    \\    ]    ^   å                   !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxy                                ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ        þÿÿþÿÿ      ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÃÿ P                ß¼@×ÿÿûÿÿÿÿÿÿÿÿÿ¿ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿüÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿþÿÿÿÿÿÿÿÿ    ÿ¿¶ ÿÿÿ   ÿÿÿÿÿÿÿÿþÿÃÿÿÿÿÿÿÿÿÿÿÿÿïþáÿ  ÿÿÿÿÿÿ àÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿ0ÿÿÿüÿ  ÿÿÿÿ      ÿÿß?  ðÿøÿÿÿÿÿÿÿÿÿïÿßáÿÏÿþÿïùÿÿýÅãY°ÏÿîùÿÿýmÃ^Àÿ? î¿ûÿÿýíã¿ Ïÿ îùÿÿýíãÀ°Ïÿ ìÇ=ÖÇÿÃÇ Àÿ  ïßýÿÿýÿãß`Ïÿ  ïßýÿÿýïãß`@Ïÿ ïßýÿÿÿÿçß]ðÏÿ üìÿüÿÿû/_ÿÀÿ þÿÿÿÿÿ? ÿ    Ö÷ÿÿ¯ÿÿ;_ ÿó       ÿ  ÿþÿÿÿþÿÿÿþÿÿÿ        ÿÿÿÿÿÿùÿÿÿÿÿÿÿÿÿÿ?ÿÿÿÿ¿ ÿÿÿÿÿ÷ÿÿÿÿÿÿÿÿÿ==ÿÿÿÿÿ=ÿÿÿÿ==ÿÿÿÿÿÿÿÿ=ÿÿÿÿÿÿÿÿ    ÿÿ  ÿÿÿÿÿÿÿÿÿÿ??þÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿþÿÿÿÿÿÿÿÿÿÿÿÇÿÿß ÿÿ ÿÿ ÿß\r ÿÿÿÿÿÿÏÿÿÿ    ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ? ÿÿÿÿÿÀÿÿÿÿ? ÿÿÿÿÿÿÿÿÿ    ÿÿÿÿÿÿÿÿÿÿþÿ ÿÿ           ÿÿÿÿÿÿïÿïÿ    ÿÿÿÿÿóÿÿÿÿÿÿ¿ÿ ÿÿÿÿÿÿ ÿãÿÿÿÿÿ?ÿÿÿÿÿÿç     Þoÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ    ÿ ÿÿ??ÿÿÿÿ??ÿªÿÿÿ?ÿÿÿÿÿÿß_ÜÏÿÜ                ÿ            ü/>P½ÿóàC  ÿÿÿÿÿ                                    Àÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿx ÿÿÿÿ¿ ÿÿÿÿÿÿÿ  ÿÿ ÿÿÿÿ                               à   þ>þÿÿÿÿÿÿÿÿÿàþÿÿÿÿÿÿÿÿÿÿ÷àÿÿÿÿÿþÿÿÿÿÿÿÿÿÿÿ  ÿÿÿ      ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ?         ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ        ÿÿÿÿÿ?ÿÿÿÿ  ÿÿÿÿÿðÿÿÿÿÿÿÿÿÿÿÿÿÿÿ    ÿüÿÿÿÿÿÿÿÿÿÿÿÿùÿÿÿÿÿÿ|     ÿ¿ÿÿÿÿ   ÿÿÿÿÿÿ ÿÿÿÿÿÿÿÿ/ ÿ  üèÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿÿÿÿ÷ÿ ÿÿÿÿÿÿÿÿÿÿ ÿ?ÿÿÿüÿÿÿÿÿÿÿ  8ÿÿ< ~~~ ÿÿÿÿÿ÷ÿ ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿøÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ?ÿÿÿÿÿÿÿÿÿÿÿÿÿ     øàÿý_Ûÿÿÿÿÿÿÿÿÿÿÿÿÿ   øÿÿÿÿÿÿÿÿÿÿÿÿ?  ÿÿÿÿÿÿÿÿüÿÿÿÿÿÿ     ÿ              ßÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ  ÿþÿÿþÿÿÀÿÿÿÿÿÿÿÿÿÿüüü    ÿïÿÿÿÿ·ÿ?ÿ?    ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ        ÿÿÿÿÿÿ                                 ÿÿÿÿÿÿÿÿÿ     ÿÿÿÿ àÿÿÿÿÿÿÿÿÿÿÿ?ÿÿÿÿÿ>     ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ?ÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿ                   ÿÿÿÿÿÿ ÿÿ? ÿ                   ?ýÿÿÿÿ¿ÿÿ? ÿÿ ÿÿÿ        ÿÿ7 ÿÿ? ÿÿÿ        ÿÿÿÿÿÿÿÀ        oðïþÿÿ?     ÿÿÿÿÿÿ    ÿþÿÿ   ÿÿÿÿÿÿ? ÿÿ? ÿÿ ÿÿ             ÿÿÿÿÿÿÿÿÿ      ÿÿÿÿÿÿ ÿÿÿÿÿÿ ÿÿÿÿÿ ÿ                        ÿÿÿ ÿÿ?                   ÿÿ ÿÿÿÿÿÿÿÿ?   Àÿ  üÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿÿÿÇÿp ÿÿÿÿG ÿÿÿÿÿÿÿÿ ÿ    ÿÿûÿÿÿ@        ½ÿ¿ÿÿÿÿÿÿÿÿÿïùÿÿýíãà                   ÿÿÿÿÿÿÿÿ»ÿ    ÿÿÿÿÿÿÿÿ³ ÿ                    ÿÿÿÿÿÿ?   ?    ÿÿÿÿÿÿÿ ÿ    ÿÿÿÿÿÿ?ÿ      ÿÿÿçÿÿ                        ÿÿÿÿÿÿÿ            ÿÿÿÿÿÿÿÿÿ                     ÿüÿÿÿÿÿü   ÿÿÿÿÿÿç  ÿÿÿÿÿÿÿÿÿ     ÿÿÿÿÿÿÿÿýÿÿÿÿ ÿ  üÿÿÿüÿÿþ         ûÿÿÿÿ´Ë ÿ¿ýÿÿÿ{ÿ                                      ÿÿ ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ            ÿÿÿÿÿÿÿÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ                       ÿÿÿÿÿ                          ÿÿÿÿÿÿÿÿ                       ÿÿÿÿÿÿÿÿÿÿÿ            ÿÿÿ?  ÿÿÿÿÿÿ   ÿøÿÿàÿÿ                      ÿÿÿÿÿÿÿÿ                ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ           ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿÿ       ð ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿC            ÿÿÿÿÿÿÿÿÿÿßÿÿÿÿÿÿÿÿßdÞÿëïÿÿÿÿÿÿÿ¿çßßÿÿÿ{_üýÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ?ÿÿÿýÿÿ÷ÿÿÿ÷ÿÿßÿÿÿßÿÿÿÿÿÿÿÿýÿÿÿýÿÿ÷ÏÿÿÿÿÿÿÿÿùÛ                          ÿÿÿÿÿ?ÿC                                              ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ       ÿÿÿÿÿÿÿÿÿ                    ïÿÿÿþ÷\nêª÷÷^ÿûÿîûÿ              ÿÿÿÿÿÿÿÿÿ              alnum alpha blank cntrl digit graph lower print punct space upper xdigit         !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|                                ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ    þÿ ü  ø  x    ÿûßû                              < üÿà¯ÿÿÿÿÿÿÿÿÿÿßÿÿÿÿÿ @°             @                 ü                         ü     æþÿÿÿ @I      ÿÿ Ø        <            à `ÿ¿      ÿ                   øÏã     ÿ   N               ü            0               üo             @              à             ý               ÿ             ÿ                          ÿ                    Àß                   þÿÿÿ üÿÿ        ü      Àÿßÿ           ü         À                      àÿÿÿ  ÿ                                                        `             8       p               0  þ/  ÿÿ                                     1                  Äÿÿÿÿ   À         à    ?ÿ                 üÿÿÿ           @ ð      ø       À        ÿ ÿÿÿ!                        ÿÿÿÿ àû                        à à à `øÿÿÿüÿÿÿÿÿßÿñÿ  ÿÿÿÿ  ÿÿÿÿ {ÐÁ¯B ¼ÿÿ     ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ   ÿ  ÿÿÿÿÿÿÿÿÿÿ?      üÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÏÿÿÿ?ÿÿÿÿÿÿÿÿÿÿÿÿÿ                            àþ                              ÿÿÿÿÿÿÿÿÿ      ÿÿÿûÿÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ?   ÿÿÿÿüÁà                                       ÿÿ    ÿÿÿÿ   ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ                        ÿÿÿÿÿÿÿÿ                  ÿÿÿÿÿÿ      À à           p              ÿ ÿÿ                           @    ÿ      ð         À  ÿÿ     ø               ÿ? À               ð           À  C                             8                                                                                     üÿ              À                       0ÿÿÿÿÿÿÿÿÿ÷ÿ                 þÿ ü  ø  ø?                0ÿÿÿÿÿÿ      àÿÿÿ     ÿÿÿÿÿ?                            ÿÿÿ                                                                      ÿ  ÿ    ÿ         ø  À                  0ÿÿüÿÿÿÿÿ       ÿÿ   à   à       `ø        þ   ÿ   ÿ    þ                                         ü            ÿÿÿ                   à   Àÿÿ                            À?üÿ?        þ                   8         á? èþÿ       `?                                 À                         Dø h            L                              ÿÿÿ               ÿ        À               ü                                                    ü                                      ÿ          ß                  >  üÿ                         4                                                                            ÿÿÿÿÿÿ                                     ÿ                                     À                ?       ÿÿ0  ø                                   ÿÿÿ                                                              °           ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ? ÿÿÿÿþÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿ?                   ÿÿ ÿÿÿÿÿÿÿÿÿÿ ÿÿÿ                                                                        ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ øþÿ                                                                     ð                         ÿ             p À                                  þÿÿÿÿÿÿÿ         þÿÿÿÿÿÿ?                                                       ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿþÿþÿþÿÿÿ? ÿÿÿÿÿ   ü      üÿÿÿ      Àÿÿÿ ÿÿÿÿÿÿ ?                   ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ? ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿÿÿÿÿÿÿ  ÿÿÿÿÿÿÿÿ ÿÿÿÿÿÿ ÿÿÿ?          ÿïÿÿÿÿÿÿÿÿÿÿÿÿ{üÿÿÿÿçÇÿÿÿçÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ ÿ? ?                 	   \n   \r                                     	   \n   (   )   _    0                À  À  À  À  À  À  À	  À\n  À  À  À\r  À  À  À  À  À  À  À  À  À  À  À  À  À  À  À  À  À  À  À   ³  Ã  Ã  Ã  Ã  Ã  Ã  Ã  Ã	  Ã\n  Ã  Ã  Ã\r  Ó  Ã  Ã  » Ã Ã Ã Ûø± ²  ³            N ë§~ uú ¹,ý·z¼ Ì¢ =I×  *_·úXÙýÊ½áÍÜ@x }gaì å\nÔ Ì>Ov¯  D ® ®` úw!ë+ `A ©£nN                                                        *                    \'9H                                  8R`S  Ê        »Ûë+;PSuccess Illegal byte sequence Domain error Result not representable Not a tty Permission denied Operation not permitted No such file or directory No such process File exists Value too large for defined data type No space left on device Out of memory Resource busy Interrupted system call Resource temporarily unavailable Invalid seek Cross-device link Read-only file system Directory not empty Connection reset by peer Operation timed out Connection refused Host is down Host is unreachable Address in use Broken pipe I/O error No such device or address Block device required No such device Not a directory Is a directory Text file busy Exec format error Invalid argument Argument list too long Symbolic link loop Filename too long Too many open files in system No file descriptors available Bad file descriptor No child process Bad address File too large Too many links No locks available Resource deadlock would occur State not recoverable Owner died Operation canceled Function not implemented No message of desired type Identifier removed Device not a stream No data available Device timeout Out of streams resources Link has been severed Protocol error Bad message File descriptor in bad state Not a socket Destination address required Message too large Protocol wrong type for socket Protocol not available Protocol not supported Socket type not supported Not supported Protocol family not supported Address family not supported by protocol Address not available Network is down Network unreachable Connection reset by network Connection aborted No buffer space available Socket is connected Socket not connected Cannot send after socket shutdown Operation already in progress Operation in progress Stale file handle Remote I/O error Quota exceeded No medium found Wrong medium type Multihop attempted Required key not available Key has expired Key has been revoked Key was rejected by service    V  9               àÿÿ ¿  ç  y  $     ÿÿÿ       þÿÿ9ÿÿ ÿÿÿÿ Ôþÿ Ã  Ò  Î  Í  O  Ê  Ë  Ï   a  Ó  Ñ   £  Õ     Ö  Ú  Ù  Û   8      ±ÿÿÿÿÈÿÿ($        ÿÿÿ 3ÿÿ &ÿÿ~ÿÿ+* ]ÿÿ(*  ?* =ÿÿE  G   *  *  *  .ÿÿ 2ÿÿ 6ÿÿ 5ÿÿ O¥  K¥  1ÿÿ (¥  D¥  /ÿÿ -ÿÿ ÷)  A¥  ý)  +ÿÿ *ÿÿ ç)  C¥  *¥  »ÿÿ \'ÿÿ ¹ÿÿ %ÿÿ ¥  ¥ $L         àÿÿ   ÿÿÿ T  t  &  %  @  ?   Úÿÿ Ûÿÿ áÿÿ Àÿÿ Áÿÿ   Âÿÿ Çÿÿ Ñÿÿ Êÿÿ øÿÿ ªÿÿ °ÿÿ    ÿÿÄÿÿ  ÿÿùÿÿp    ÿÿÿ    àÿÿP     ñÿÿ    0   Ðÿÿ   ÿÿÿ     À `     Ð    øÿÿ     @ôÿ çÿ Â  Ûçÿ çÿ çÿ çÿ çÿ ¤çÿ     8    æ    ÿÿÿ     ÅÿÿAâÿ    øÿÿ     V  ªÿÿ J   d      p   ~   	  ¶ÿÿ÷ÿÿ Ûãÿÿÿÿÿÿÿÿÿ¬        ðÿÿ    £âÿAßÿºßÿ äÿÿ±    ÿÿÿ0   Ðÿÿ    	ÖÿñÿÖÿ ÕÕÿ ØÕÿäÕÿÖÿáÕÿâÕÿÁÕÿ      ãÿ       ÿÿÿ¼        ÿÿÿ¼Zÿ  üuÿØZÿ 0  ±ZÿµZÿ¿ZÿîZÿÖZÿëZÿÐÿÿ½ZÿÈuÿ     0hÿ `üÿ        àÿÿ    (   Øÿÿ    @   Àÿÿ        àÿÿ        àÿÿ    "   Þÿÿ01\rx¦©®± ² ·!¿"Å#È#Ë#Ý$ò#ö%÷& -:.=/>0?1@1C2D3E4P5Q6R7S8T9Y:[;\\<a=c>e?f@hAiBj@kClDoBqErFuG}HIJKLLMNOPEW{|}XYZZZ[\\\\¬]­^®^¯^Â_Ì`ÍaÎaÏbÐcÑdÕeÖf×gðhñiòjókôlõmùný-þ-ÿ-PiQiRiSiTiUiViWiXiYiZi[i\\i]i^i_i        ÀuÏvpqvwxyz { |¡}¡³¢º£»£¼¤¾¥Ã¢Ì¤Ú¦Û¦åjê§ë§ìnó¢ø¨ù¨ú©û©ü¤&°*±+²N³bºc»d¼e½f¾m¿nÀoÁpÂ~ÃÃ}ÏÐÑ«Ò¬Ó­Ô°Õ±Ö²×ÄØÅÙÆÚ	\n\r                                                                                                               $++++++++ TVVVVVVVV                      +++++++++[VVVVVVVJVV1P1P1P1P1P1P1P1P$Py1P1P18P1P1P1P1P1P1P1PN1N\r\rNN $n N1&nQN$PN9S1P1P\r1P1P1PS$P1\\{\\{\\{\\{\\{y\\{\\{\\-+IHx\\{ \n+( ***+»µ+ +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++*+++++++++++++ÍFÍ+ %+UVVVVVUVV$  + ²Ñ²Ñ²Ñ²Ñ  ÍÌ ×××××¬¬¬¬¬¬¬¬¬¬     1P1P1P1P1P1  1P1P1P1P1P1P1P1P1PN1P1PN1P1P1P1P1P1P1P1¦¦¦¦¦¦¦¦*++++++++++++   TVVVVVVVVVVVV                                                                                              TVVVVVVVVVVVV *+++++++++++++*                                                     *++++++++++++++++++++++++++VVl ++++++++++++++++++++++++++++++++++++++++++lA++VVVVVVVVVVVVVV,V+++++++++++++++++++++                                        l                                           %%%%%%%%%%%%%%%%%%%%%%%%%Vz&%%%%%%%%%%%%%%%++OVV,+VV9++UVV++OVV,+VV7u[{\\++OVV¬  9++UVV++OVV,++VV2W o~É×~-~9oW ~ ~+++++++++++++$++++++++++*+++++VVVVV9»*++++++++++++++++++++++++++++++++++++++++É¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬Ð\r N1´ÁÁ××$P1P1P1P1P1P1P1P1P1P1P1P1P1P1P1P1P××SÁGÔ×××++++++++++++                                                                                            N1P1P1P1P1P1P1P\r     $P1P1P1P1P                                  +++++++++++y\\{\\{O{\\{\\{\\{\\{\\{\\{\\{\\{\\{\\-++y\\{\\-y*\\\'\\{\\{\\{¤ \n´\\{\\{O*++++++++++++++++++                           H         *++++++++++++++++++++++++++                                 ++++++++ HVVVVVVVV                                                       +++++++++++++UVVVVVVVVVVVV                               $+++++++++++ VVVVVVVVVVVV                                            $++++++++++++++++    VVVVVVVVVVVVVVVVV                                                          *++++++++++VVVVVVVVVV                                *++++++++++VVVVVVVVVV                                           +++++++++++UVVVVVVVVVV                                                                      \'Qow          |           ª          ´Ä                                                                                                                        ÆÉ   Û                                                                                   Þ    á       ä           ç                                                                                     ê                                                                                                                          í                                  	             \n\n\n  	  	                               \r \r   	   	                                               	                                                  	                                                   	                                              	                                                      	                                                   	         0123456789ABCDEF                                    ×                                       ÿÿÿÿÿÿÿÿ                                                            Ñt W½*pRÿÿ>\'\n   d   è  \'    @B   áõ   5   q   kÿÿÿÎûÿÿ¿ÿÿ        ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ 	ÿÿÿÿÿÿÿ\n\r !"#ÿÿÿÿÿÿ\n\r !"#ÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿÿ   AÐÉè   d   U X    l   µ -\n    m   \n     t    03    d   0 ê    c   G     f   é I    s   0     v   q (\r    f   é I Ï æ ¶  ¯                     c   0 ê    f   é I    l   µ -\n    t        v   q (\r    g   Ì u    f    ,     p   N     s   Å 3    v   Ö æ3    c   G     d   \n s    e   M 3    f   é     g   Ì `     l   ? ë    m    Ä    n   Í Ý\r     p    ¼    s   Ò ~    t   B V    u   c r    v   q À     x   % ?	    c   G     d   \n s    e   M 3    E   Ú µ    f   Î     g   Ì `    i   × ô\r     l   ? ë    m        n   Í Ý\r    p   !  2\r    s   Ò ~    t   B V    c   G     e   + å    f   Î     g   Ì Ù    i   × ô\r     l   ? ë    m        p   i «\r    c   G     d   \n s    e   M 3    f   é     g   Ì `     l   ? ë    m    Ä    p   ) \n     P    ¼    t   n G\n    T   B V    v   q À     x   %  	    c   G     f   ~ ¨     l   ? =\r    d   \n s    f   é I    m   ä     r   å é    f   é I    c   G     m        p   !  2\r    v   q û    x   Ç \n    b   î  î     c   V S\n    e   C  ¨    f   é I     i   × M    k   ï ¼    l   µ -\n     L   ? ¿    m   ä     n   I c    p   ) \n    s   0     t        v   q \r                   f   é I    c   G     m        p   !  2\r    v   q û    f   é I    f   é I    m   \n     c   G     m    ü    M   ä 2    v   4 j    t        f   é ç    C        r   ³ À    e   ¦                                                                                                                           ÿÿÿÿ                              f   é I    p    ±    c   0 ê    f   5 #    l   µ -\n    p   i «\r    s   0      d    	    c   G     f   é I    m    ¶    v   q (\r    i   Í m    c   G     f        m   ä     F        f   é I    s    ú    f   é I    e    Ã    f   é     c   < _    s   t ñ    r   ] Ú    t    ¯    v    \n    c   j ~     d    Å    f   é I    F   Î      l   ? ë    L   µ ¯    P   i «\r    p    ±     r   å ÿ\r    s    Ð    t   A £    T    ­    v   q (\r    i   ` c    e   Ú µ    U   7 µ	    R   Å È\r    D   ~ Ñ	    V    O    n   Ä í	    x   3     y   p {    z   d \r8    c   G     m        p    ±    c   º     s    l    u   þ V    b   û S    p   Ö u    P   ) \n    G   & i\n    i    ´\r    c   0 ¶3    e   Ú µ    f   é I    m   ä     n   ¿ ä    p   ¥ o    r   ± ó    t   n G\n    c   0 ­    t    ¯    T    ¬    r   å     e   *       C   ï      d    Å    f   é j	    p    	    P   i Õ     l   ?     a   = å    c   S v    f   é     m   ò     v   q À                    Ñ                       Ï   Î   ØÑ                            ÿÿÿÿÿÿÿÿ                                                            ø±     	           Ñ                   Ð       Î   èÑ                            ÿÿÿÿ                                                                           Ó                       Ï   Ô   øÕ                           ÿÿÿÿ\n                                                                ³  Ü  target_features+bulk-memory+bulk-memory-opt+call-indirect-overlong+\nmultivalue+mutable-globals+nontrapping-fptoint+reference-types+sign-ext');
}

function getBinarySync(file) {
  return file;
}

async function getWasmBinary(binaryFile) {

  // Otherwise, getBinarySync should be able to get it synchronously
  return getBinarySync(binaryFile);
}

async function instantiateArrayBuffer(binaryFile, imports) {
  try {
    var binary = await getWasmBinary(binaryFile);
    var instance = await WebAssembly.instantiate(binary, imports);
    return instance;
  } catch (reason) {
    err(`failed to asynchronously prepare wasm: ${reason}`);

    // Warn on some common problems.
    if (isFileURI(binaryFile)) {
      err(`warning: Loading from a file URI (${binaryFile}) is not supported in most browsers. See https://emscripten.org/docs/getting_started/FAQ.html#how-do-i-run-a-local-webserver-for-testing-why-does-my-program-stall-in-downloading-or-preparing`);
    }
    abort(reason);
  }
}

async function instantiateAsync(binary, binaryFile, imports) {
  return instantiateArrayBuffer(binaryFile, imports);
}

function getWasmImports() {
  // prepare imports
  var imports = {
    'env': wasmImports,
    'wasi_snapshot_preview1': wasmImports,
  };
  return imports;
}

// Create the wasm instance.
// Receives the wasm imports, returns the exports.
async function createWasm() {
  // Load the wasm module and create an instance of using native support in the JS engine.
  // handle a generated wasm instance, receiving its exports and
  // performing other necessary setup
  /** @param {WebAssembly.Module=} module*/
  function receiveInstance(instance, module) {
    wasmExports = instance.exports;

    assignWasmExports(wasmExports);

    updateMemoryViews();

    return wasmExports;
  }

  // Prefer streaming instantiation if available.
  // Async compilation can be confusing when an error on the page overwrites Module
  // (for example, if the order of elements is wrong, and the one defining Module is
  // later), so we save Module and check it later.
  var trueModule = Module;
  function receiveInstantiationResult(result) {
    // 'result' is a ResultObject object which has both the module and instance.
    // receiveInstance() will swap in the exports (to Module.asm) so they can be called
    assert(Module === trueModule, 'the Module object should not be replaced during async compilation - perhaps the order of HTML elements is wrong?');
    trueModule = null;
    // TODO: Due to Closure regression https://github.com/google/closure-compiler/issues/3193, the above line no longer optimizes out down to the following line.
    // When the regression is fixed, can restore the above PTHREADS-enabled path.
    return receiveInstance(result['instance']);
  }

  var info = getWasmImports();

  // User shell pages can write their own Module.instantiateWasm = function(imports, successCallback) callback
  // to manually instantiate the Wasm module themselves. This allows pages to
  // run the instantiation parallel to any other async startup actions they are
  // performing.
  // Also pthreads and wasm workers initialize the wasm instance through this
  // path.
  if (Module['instantiateWasm']) {
    return new Promise((resolve, reject) => {
      try {
        Module['instantiateWasm'](info, (inst, mod) => {
          resolve(receiveInstance(inst, mod));
        });
      } catch(e) {
        err(`Module.instantiateWasm callback failed with error: ${e}`);
        reject(e);
      }
    });
  }

  wasmBinaryFile ??= findWasmBinary();
  var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
  var exports = receiveInstantiationResult(result);
  return exports;
}

// end include: preamble.js

// Begin JS library code


  class ExitStatus {
      name = 'ExitStatus';
      constructor(status) {
        this.message = `Program terminated with exit(${status})`;
        this.status = status;
      }
    }

  var callRuntimeCallbacks = (callbacks) => {
      while (callbacks.length > 0) {
        // Pass the module as the first argument.
        callbacks.shift()(Module);
      }
    };
  var onPostRuns = [];
  var addOnPostRun = (cb) => onPostRuns.push(cb);

  var onPreRuns = [];
  var addOnPreRun = (cb) => onPreRuns.push(cb);

  /** @noinline */
  var base64Decode = (b64) => {
      if (ENVIRONMENT_IS_NODE) {
        var buf = Buffer.from(b64, 'base64');
        return new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
      }
  
      assert(b64.length % 4 == 0);
      var b1, b2, i = 0, j = 0, bLength = b64.length;
      var output = new Uint8Array((bLength*3>>2) - (b64[bLength-2] == '=') - (b64[bLength-1] == '='));
      for (; i < bLength; i += 4, j += 3) {
        b1 = base64ReverseLookup[b64.charCodeAt(i+1)];
        b2 = base64ReverseLookup[b64.charCodeAt(i+2)];
        output[j] = base64ReverseLookup[b64.charCodeAt(i)] << 2 | b1 >> 4;
        output[j+1] = b1 << 4 | b2 >> 2;
        output[j+2] = b2 << 6 | base64ReverseLookup[b64.charCodeAt(i+3)];
      }
      return output;
    };


  
    /**
     * @param {number} ptr
     * @param {string} type
     */
  function getValue(ptr, type = 'i8') {
    if (type.endsWith('*')) type = '*';
    switch (type) {
      case 'i1': return HEAP8[ptr];
      case 'i8': return HEAP8[ptr];
      case 'i16': return HEAP16[((ptr)>>1)];
      case 'i32': return HEAP32[((ptr)>>2)];
      case 'i64': return HEAP64[((ptr)>>3)];
      case 'float': return HEAPF32[((ptr)>>2)];
      case 'double': return HEAPF64[((ptr)>>3)];
      case '*': return HEAPU32[((ptr)>>2)];
      default: abort(`invalid type for getValue: ${type}`);
    }
  }

  var noExitRuntime = true;

  var ptrToString = (ptr) => {
      assert(typeof ptr === 'number', `ptrToString expects a number, got ${typeof ptr}`);
      // Convert to 32-bit unsigned value
      ptr >>>= 0;
      return '0x' + ptr.toString(16).padStart(8, '0');
    };

  
    /**
     * @param {number} ptr
     * @param {number} value
     * @param {string} type
     */
  function setValue(ptr, value, type = 'i8') {
    if (type.endsWith('*')) type = '*';
    switch (type) {
      case 'i1': HEAP8[ptr] = value; break;
      case 'i8': HEAP8[ptr] = value; break;
      case 'i16': HEAP16[((ptr)>>1)] = value; break;
      case 'i32': HEAP32[((ptr)>>2)] = value; break;
      case 'i64': HEAP64[((ptr)>>3)] = BigInt(value); break;
      case 'float': HEAPF32[((ptr)>>2)] = value; break;
      case 'double': HEAPF64[((ptr)>>3)] = value; break;
      case '*': HEAPU32[((ptr)>>2)] = value; break;
      default: abort(`invalid type for setValue: ${type}`);
    }
  }

  var stackRestore = (val) => __emscripten_stack_restore(val);

  var stackSave = () => _emscripten_stack_get_current();

  var warnOnce = (text) => {
      warnOnce.shown ||= {};
      if (!warnOnce.shown[text]) {
        warnOnce.shown[text] = 1;
        if (ENVIRONMENT_IS_NODE) text = 'warning: ' + text;
        err(text);
      }
    };

  

  var syscallGetVarargI = () => {
      assert(SYSCALLS.varargs != undefined);
      // the `+` prepended here is necessary to convince the JSCompiler that varargs is indeed a number.
      var ret = HEAP32[((+SYSCALLS.varargs)>>2)];
      SYSCALLS.varargs += 4;
      return ret;
    };
  var syscallGetVarargP = syscallGetVarargI;
  
  
  var PATH = {
  isAbs:(path) => path.charAt(0) === '/',
  splitPath:(filename) => {
        var splitPathRe = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
        return splitPathRe.exec(filename).slice(1);
      },
  normalizeArray:(parts, allowAboveRoot) => {
        // if the path tries to go above the root, `up` ends up > 0
        var up = 0;
        for (var i = parts.length - 1; i >= 0; i--) {
          var last = parts[i];
          if (last === '.') {
            parts.splice(i, 1);
          } else if (last === '..') {
            parts.splice(i, 1);
            up++;
          } else if (up) {
            parts.splice(i, 1);
            up--;
          }
        }
        // if the path is allowed to go above the root, restore leading ..s
        if (allowAboveRoot) {
          for (; up; up--) {
            parts.unshift('..');
          }
        }
        return parts;
      },
  normalize:(path) => {
        var isAbsolute = PATH.isAbs(path),
            trailingSlash = path.slice(-1) === '/';
        // Normalize the path
        path = PATH.normalizeArray(path.split('/').filter((p) => !!p), !isAbsolute).join('/');
        if (!path && !isAbsolute) {
          path = '.';
        }
        if (path && trailingSlash) {
          path += '/';
        }
        return (isAbsolute ? '/' : '') + path;
      },
  dirname:(path) => {
        var result = PATH.splitPath(path),
            root = result[0],
            dir = result[1];
        if (!root && !dir) {
          // No dirname whatsoever
          return '.';
        }
        if (dir) {
          // It has a dirname, strip trailing slash
          dir = dir.slice(0, -1);
        }
        return root + dir;
      },
  basename:(path) => path && path.match(/([^\/]+|\/)\/*$/)[1],
  join:(...paths) => PATH.normalize(paths.join('/')),
  join2:(l, r) => PATH.normalize(l + '/' + r),
  };
  
  var initRandomFill = () => {
      // This block is not needed on v19+ since crypto.getRandomValues is builtin
      if (ENVIRONMENT_IS_NODE) {
        var nodeCrypto = require('crypto');
        return (view) => nodeCrypto.randomFillSync(view);
      }
  
      return (view) => crypto.getRandomValues(view);
    };
  var randomFill = (view) => {
      // Lazily init on the first invocation.
      (randomFill = initRandomFill())(view);
    };
  
  
  
  var PATH_FS = {
  resolve:(...args) => {
        var resolvedPath = '',
          resolvedAbsolute = false;
        for (var i = args.length - 1; i >= -1 && !resolvedAbsolute; i--) {
          var path = (i >= 0) ? args[i] : FS.cwd();
          // Skip empty and invalid entries
          if (typeof path != 'string') {
            throw new TypeError('Arguments to path.resolve must be strings');
          } else if (!path) {
            return ''; // an invalid portion invalidates the whole thing
          }
          resolvedPath = path + '/' + resolvedPath;
          resolvedAbsolute = PATH.isAbs(path);
        }
        // At this point the path should be resolved to a full absolute path, but
        // handle relative paths to be safe (might happen when process.cwd() fails)
        resolvedPath = PATH.normalizeArray(resolvedPath.split('/').filter((p) => !!p), !resolvedAbsolute).join('/');
        return ((resolvedAbsolute ? '/' : '') + resolvedPath) || '.';
      },
  relative:(from, to) => {
        from = PATH_FS.resolve(from).slice(1);
        to = PATH_FS.resolve(to).slice(1);
        function trim(arr) {
          var start = 0;
          for (; start < arr.length; start++) {
            if (arr[start] !== '') break;
          }
          var end = arr.length - 1;
          for (; end >= 0; end--) {
            if (arr[end] !== '') break;
          }
          if (start > end) return [];
          return arr.slice(start, end - start + 1);
        }
        var fromParts = trim(from.split('/'));
        var toParts = trim(to.split('/'));
        var length = Math.min(fromParts.length, toParts.length);
        var samePartsLength = length;
        for (var i = 0; i < length; i++) {
          if (fromParts[i] !== toParts[i]) {
            samePartsLength = i;
            break;
          }
        }
        var outputParts = [];
        for (var i = samePartsLength; i < fromParts.length; i++) {
          outputParts.push('..');
        }
        outputParts = outputParts.concat(toParts.slice(samePartsLength));
        return outputParts.join('/');
      },
  };
  
  
  var UTF8Decoder = globalThis.TextDecoder && new TextDecoder();
  
  var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
      var maxIdx = idx + maxBytesToRead;
      if (ignoreNul) return maxIdx;
      // TextDecoder needs to know the byte length in advance, it doesn't stop on
      // null terminator by itself.
      // As a tiny code save trick, compare idx against maxIdx using a negation,
      // so that maxBytesToRead=undefined/NaN means Infinity.
      while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
      return idx;
    };
  
  
    /**
     * Given a pointer 'idx' to a null-terminated UTF8-encoded string in the given
     * array that contains uint8 values, returns a copy of that string as a
     * Javascript String object.
     * heapOrArray is either a regular array, or a JavaScript typed array view.
     * @param {number=} idx
     * @param {number=} maxBytesToRead
     * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
     * @return {string}
     */
  var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
  
      var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
  
      // When using conditional TextDecoder, skip it for short strings as the overhead of the native call is not worth it.
      if (endPtr - idx > 16 && heapOrArray.buffer && UTF8Decoder) {
        return UTF8Decoder.decode(heapOrArray.subarray(idx, endPtr));
      }
      var str = '';
      while (idx < endPtr) {
        // For UTF8 byte structure, see:
        // http://en.wikipedia.org/wiki/UTF-8#Description
        // https://www.ietf.org/rfc/rfc2279.txt
        // https://tools.ietf.org/html/rfc3629
        var u0 = heapOrArray[idx++];
        if (!(u0 & 0x80)) { str += String.fromCharCode(u0); continue; }
        var u1 = heapOrArray[idx++] & 63;
        if ((u0 & 0xE0) == 0xC0) { str += String.fromCharCode(((u0 & 31) << 6) | u1); continue; }
        var u2 = heapOrArray[idx++] & 63;
        if ((u0 & 0xF0) == 0xE0) {
          u0 = ((u0 & 15) << 12) | (u1 << 6) | u2;
        } else {
          if ((u0 & 0xF8) != 0xF0) warnOnce('Invalid UTF-8 leading byte ' + ptrToString(u0) + ' encountered when deserializing a UTF-8 string in wasm memory to a JS string!');
          u0 = ((u0 & 7) << 18) | (u1 << 12) | (u2 << 6) | (heapOrArray[idx++] & 63);
        }
  
        if (u0 < 0x10000) {
          str += String.fromCharCode(u0);
        } else {
          var ch = u0 - 0x10000;
          str += String.fromCharCode(0xD800 | (ch >> 10), 0xDC00 | (ch & 0x3FF));
        }
      }
      return str;
    };
  
  var FS_stdin_getChar_buffer = [];
  
  var lengthBytesUTF8 = (str) => {
      var len = 0;
      for (var i = 0; i < str.length; ++i) {
        // Gotcha: charCodeAt returns a 16-bit word that is a UTF-16 encoded code
        // unit, not a Unicode code point of the character! So decode
        // UTF16->UTF32->UTF8.
        // See http://unicode.org/faq/utf_bom.html#utf16-3
        var c = str.charCodeAt(i); // possibly a lead surrogate
        if (c <= 0x7F) {
          len++;
        } else if (c <= 0x7FF) {
          len += 2;
        } else if (c >= 0xD800 && c <= 0xDFFF) {
          len += 4; ++i;
        } else {
          len += 3;
        }
      }
      return len;
    };
  
  var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
      assert(typeof str === 'string', `stringToUTF8Array expects a string (got ${typeof str})`);
      // Parameter maxBytesToWrite is not optional. Negative values, 0, null,
      // undefined and false each don't write out any bytes.
      if (!(maxBytesToWrite > 0))
        return 0;
  
      var startIdx = outIdx;
      var endIdx = outIdx + maxBytesToWrite - 1; // -1 for string null terminator.
      for (var i = 0; i < str.length; ++i) {
        // For UTF8 byte structure, see http://en.wikipedia.org/wiki/UTF-8#Description
        // and https://www.ietf.org/rfc/rfc2279.txt
        // and https://tools.ietf.org/html/rfc3629
        var u = str.codePointAt(i);
        if (u <= 0x7F) {
          if (outIdx >= endIdx) break;
          heap[outIdx++] = u;
        } else if (u <= 0x7FF) {
          if (outIdx + 1 >= endIdx) break;
          heap[outIdx++] = 0xC0 | (u >> 6);
          heap[outIdx++] = 0x80 | (u & 63);
        } else if (u <= 0xFFFF) {
          if (outIdx + 2 >= endIdx) break;
          heap[outIdx++] = 0xE0 | (u >> 12);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
        } else {
          if (outIdx + 3 >= endIdx) break;
          if (u > 0x10FFFF) warnOnce('Invalid Unicode code point ' + ptrToString(u) + ' encountered when serializing a JS string to a UTF-8 string in wasm memory! (Valid unicode code points should be in range 0-0x10FFFF).');
          heap[outIdx++] = 0xF0 | (u >> 18);
          heap[outIdx++] = 0x80 | ((u >> 12) & 63);
          heap[outIdx++] = 0x80 | ((u >> 6) & 63);
          heap[outIdx++] = 0x80 | (u & 63);
          // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
          // We need to manually skip over the second code unit for correct iteration.
          i++;
        }
      }
      // Null-terminate the pointer to the buffer.
      heap[outIdx] = 0;
      return outIdx - startIdx;
    };
  /** @type {function(string, boolean=, number=)} */
  var intArrayFromString = (stringy, dontAddNull, length) => {
      var len = length > 0 ? length : lengthBytesUTF8(stringy)+1;
      var u8array = new Array(len);
      var numBytesWritten = stringToUTF8Array(stringy, u8array, 0, u8array.length);
      if (dontAddNull) u8array.length = numBytesWritten;
      return u8array;
    };
  var FS_stdin_getChar = () => {
      if (!FS_stdin_getChar_buffer.length) {
        var result = null;
        if (ENVIRONMENT_IS_NODE) {
          // we will read data by chunks of BUFSIZE
          var BUFSIZE = 256;
          var buf = Buffer.alloc(BUFSIZE);
          var bytesRead = 0;
  
          // For some reason we must suppress a closure warning here, even though
          // fd definitely exists on process.stdin, and is even the proper way to
          // get the fd of stdin,
          // https://github.com/nodejs/help/issues/2136#issuecomment-523649904
          // This started to happen after moving this logic out of library_tty.js,
          // so it is related to the surrounding code in some unclear manner.
          /** @suppress {missingProperties} */
          var fd = process.stdin.fd;
  
          try {
            bytesRead = fs.readSync(fd, buf, 0, BUFSIZE);
          } catch(e) {
            // Cross-platform differences: on Windows, reading EOF throws an
            // exception, but on other OSes, reading EOF returns 0. Uniformize
            // behavior by treating the EOF exception to return 0.
            if (e.toString().includes('EOF')) bytesRead = 0;
            else throw e;
          }
  
          if (bytesRead > 0) {
            result = buf.slice(0, bytesRead).toString('utf-8');
          }
        } else
        if (globalThis.window?.prompt) {
          // Browser.
          result = window.prompt('Input: ');  // returns null on cancel
          if (result !== null) {
            result += '\n';
          }
        } else
        {}
        if (!result) {
          return null;
        }
        FS_stdin_getChar_buffer = intArrayFromString(result, true);
      }
      return FS_stdin_getChar_buffer.shift();
    };
  var TTY = {
  ttys:[],
  init() {
        // https://github.com/emscripten-core/emscripten/pull/1555
        // if (ENVIRONMENT_IS_NODE) {
        //   // currently, FS.init does not distinguish if process.stdin is a file or TTY
        //   // device, it always assumes it's a TTY device. because of this, we're forcing
        //   // process.stdin to UTF8 encoding to at least make stdin reading compatible
        //   // with text files until FS.init can be refactored.
        //   process.stdin.setEncoding('utf8');
        // }
      },
  shutdown() {
        // https://github.com/emscripten-core/emscripten/pull/1555
        // if (ENVIRONMENT_IS_NODE) {
        //   // inolen: any idea as to why node -e 'process.stdin.read()' wouldn't exit immediately (with process.stdin being a tty)?
        //   // isaacs: because now it's reading from the stream, you've expressed interest in it, so that read() kicks off a _read() which creates a ReadReq operation
        //   // inolen: I thought read() in that case was a synchronous operation that just grabbed some amount of buffered data if it exists?
        //   // isaacs: it is. but it also triggers a _read() call, which calls readStart() on the handle
        //   // isaacs: do process.stdin.pause() and i'd think it'd probably close the pending call
        //   process.stdin.pause();
        // }
      },
  register(dev, ops) {
        TTY.ttys[dev] = { input: [], output: [], ops: ops };
        FS.registerDevice(dev, TTY.stream_ops);
      },
  stream_ops:{
  open(stream) {
          var tty = TTY.ttys[stream.node.rdev];
          if (!tty) {
            throw new FS.ErrnoError(43);
          }
          stream.tty = tty;
          stream.seekable = false;
        },
  close(stream) {
          // flush any pending line data
          stream.tty.ops.fsync(stream.tty);
        },
  fsync(stream) {
          stream.tty.ops.fsync(stream.tty);
        },
  read(stream, buffer, offset, length, pos /* ignored */) {
          if (!stream.tty || !stream.tty.ops.get_char) {
            throw new FS.ErrnoError(60);
          }
          var bytesRead = 0;
          for (var i = 0; i < length; i++) {
            var result;
            try {
              result = stream.tty.ops.get_char(stream.tty);
            } catch (e) {
              throw new FS.ErrnoError(29);
            }
            if (result === undefined && bytesRead === 0) {
              throw new FS.ErrnoError(6);
            }
            if (result === null || result === undefined) break;
            bytesRead++;
            buffer[offset+i] = result;
          }
          if (bytesRead) {
            stream.node.atime = Date.now();
          }
          return bytesRead;
        },
  write(stream, buffer, offset, length, pos) {
          if (!stream.tty || !stream.tty.ops.put_char) {
            throw new FS.ErrnoError(60);
          }
          try {
            for (var i = 0; i < length; i++) {
              stream.tty.ops.put_char(stream.tty, buffer[offset+i]);
            }
          } catch (e) {
            throw new FS.ErrnoError(29);
          }
          if (length) {
            stream.node.mtime = stream.node.ctime = Date.now();
          }
          return i;
        },
  },
  default_tty_ops:{
  get_char(tty) {
          return FS_stdin_getChar();
        },
  put_char(tty, val) {
          if (val === null || val === 10) {
            out(UTF8ArrayToString(tty.output));
            tty.output = [];
          } else {
            if (val != 0) tty.output.push(val); // val == 0 would cut text output off in the middle.
          }
        },
  fsync(tty) {
          if (tty.output?.length > 0) {
            out(UTF8ArrayToString(tty.output));
            tty.output = [];
          }
        },
  ioctl_tcgets(tty) {
          // typical setting
          return {
            c_iflag: 25856,
            c_oflag: 5,
            c_cflag: 191,
            c_lflag: 35387,
            c_cc: [
              0x03, 0x1c, 0x7f, 0x15, 0x04, 0x00, 0x01, 0x00, 0x11, 0x13, 0x1a, 0x00,
              0x12, 0x0f, 0x17, 0x16, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
              0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
            ]
          };
        },
  ioctl_tcsets(tty, optional_actions, data) {
          // currently just ignore
          return 0;
        },
  ioctl_tiocgwinsz(tty) {
          return [24, 80];
        },
  },
  default_tty1_ops:{
  put_char(tty, val) {
          if (val === null || val === 10) {
            err(UTF8ArrayToString(tty.output));
            tty.output = [];
          } else {
            if (val != 0) tty.output.push(val);
          }
        },
  fsync(tty) {
          if (tty.output?.length > 0) {
            err(UTF8ArrayToString(tty.output));
            tty.output = [];
          }
        },
  },
  };
  
  
  var mmapAlloc = (size) => {
      abort('internal error: mmapAlloc called but `emscripten_builtin_memalign` native symbol not exported');
    };
  var MEMFS = {
  ops_table:null,
  mount(mount) {
        return MEMFS.createNode(null, '/', 16895, 0);
      },
  createNode(parent, name, mode, dev) {
        if (FS.isBlkdev(mode) || FS.isFIFO(mode)) {
          // no supported
          throw new FS.ErrnoError(63);
        }
        MEMFS.ops_table ||= {
          dir: {
            node: {
              getattr: MEMFS.node_ops.getattr,
              setattr: MEMFS.node_ops.setattr,
              lookup: MEMFS.node_ops.lookup,
              mknod: MEMFS.node_ops.mknod,
              rename: MEMFS.node_ops.rename,
              unlink: MEMFS.node_ops.unlink,
              rmdir: MEMFS.node_ops.rmdir,
              readdir: MEMFS.node_ops.readdir,
              symlink: MEMFS.node_ops.symlink
            },
            stream: {
              llseek: MEMFS.stream_ops.llseek
            }
          },
          file: {
            node: {
              getattr: MEMFS.node_ops.getattr,
              setattr: MEMFS.node_ops.setattr
            },
            stream: {
              llseek: MEMFS.stream_ops.llseek,
              read: MEMFS.stream_ops.read,
              write: MEMFS.stream_ops.write,
              mmap: MEMFS.stream_ops.mmap,
              msync: MEMFS.stream_ops.msync
            }
          },
          link: {
            node: {
              getattr: MEMFS.node_ops.getattr,
              setattr: MEMFS.node_ops.setattr,
              readlink: MEMFS.node_ops.readlink
            },
            stream: {}
          },
          chrdev: {
            node: {
              getattr: MEMFS.node_ops.getattr,
              setattr: MEMFS.node_ops.setattr
            },
            stream: FS.chrdev_stream_ops
          }
        };
        var node = FS.createNode(parent, name, mode, dev);
        if (FS.isDir(node.mode)) {
          node.node_ops = MEMFS.ops_table.dir.node;
          node.stream_ops = MEMFS.ops_table.dir.stream;
          node.contents = {};
        } else if (FS.isFile(node.mode)) {
          node.node_ops = MEMFS.ops_table.file.node;
          node.stream_ops = MEMFS.ops_table.file.stream;
          node.usedBytes = 0; // The actual number of bytes used in the typed array, as opposed to contents.length which gives the whole capacity.
          // When the byte data of the file is populated, this will point to either a typed array, or a normal JS array. Typed arrays are preferred
          // for performance, and used by default. However, typed arrays are not resizable like normal JS arrays are, so there is a small disk size
          // penalty involved for appending file writes that continuously grow a file similar to std::vector capacity vs used -scheme.
          node.contents = null; 
        } else if (FS.isLink(node.mode)) {
          node.node_ops = MEMFS.ops_table.link.node;
          node.stream_ops = MEMFS.ops_table.link.stream;
        } else if (FS.isChrdev(node.mode)) {
          node.node_ops = MEMFS.ops_table.chrdev.node;
          node.stream_ops = MEMFS.ops_table.chrdev.stream;
        }
        node.atime = node.mtime = node.ctime = Date.now();
        // add the new node to the parent
        if (parent) {
          parent.contents[name] = node;
          parent.atime = parent.mtime = parent.ctime = node.atime;
        }
        return node;
      },
  getFileDataAsTypedArray(node) {
        if (!node.contents) return new Uint8Array(0);
        if (node.contents.subarray) return node.contents.subarray(0, node.usedBytes); // Make sure to not return excess unused bytes.
        return new Uint8Array(node.contents);
      },
  expandFileStorage(node, newCapacity) {
        var prevCapacity = node.contents ? node.contents.length : 0;
        if (prevCapacity >= newCapacity) return; // No need to expand, the storage was already large enough.
        // Don't expand strictly to the given requested limit if it's only a very small increase, but instead geometrically grow capacity.
        // For small filesizes (<1MB), perform size*2 geometric increase, but for large sizes, do a much more conservative size*1.125 increase to
        // avoid overshooting the allocation cap by a very large margin.
        var CAPACITY_DOUBLING_MAX = 1024 * 1024;
        newCapacity = Math.max(newCapacity, (prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2.0 : 1.125)) >>> 0);
        if (prevCapacity != 0) newCapacity = Math.max(newCapacity, 256); // At minimum allocate 256b for each file when expanding.
        var oldContents = node.contents;
        node.contents = new Uint8Array(newCapacity); // Allocate new storage.
        if (node.usedBytes > 0) node.contents.set(oldContents.subarray(0, node.usedBytes), 0); // Copy old data over to the new storage.
      },
  resizeFileStorage(node, newSize) {
        if (node.usedBytes == newSize) return;
        if (newSize == 0) {
          node.contents = null; // Fully decommit when requesting a resize to zero.
          node.usedBytes = 0;
        } else {
          var oldContents = node.contents;
          node.contents = new Uint8Array(newSize); // Allocate new storage.
          if (oldContents) {
            node.contents.set(oldContents.subarray(0, Math.min(newSize, node.usedBytes))); // Copy old data over to the new storage.
          }
          node.usedBytes = newSize;
        }
      },
  node_ops:{
  getattr(node) {
          var attr = {};
          // device numbers reuse inode numbers.
          attr.dev = FS.isChrdev(node.mode) ? node.id : 1;
          attr.ino = node.id;
          attr.mode = node.mode;
          attr.nlink = 1;
          attr.uid = 0;
          attr.gid = 0;
          attr.rdev = node.rdev;
          if (FS.isDir(node.mode)) {
            attr.size = 4096;
          } else if (FS.isFile(node.mode)) {
            attr.size = node.usedBytes;
          } else if (FS.isLink(node.mode)) {
            attr.size = node.link.length;
          } else {
            attr.size = 0;
          }
          attr.atime = new Date(node.atime);
          attr.mtime = new Date(node.mtime);
          attr.ctime = new Date(node.ctime);
          // NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),
          //       but this is not required by the standard.
          attr.blksize = 4096;
          attr.blocks = Math.ceil(attr.size / attr.blksize);
          return attr;
        },
  setattr(node, attr) {
          for (const key of ["mode", "atime", "mtime", "ctime"]) {
            if (attr[key] != null) {
              node[key] = attr[key];
            }
          }
          if (attr.size !== undefined) {
            MEMFS.resizeFileStorage(node, attr.size);
          }
        },
  lookup(parent, name) {
          throw new FS.ErrnoError(44);
        },
  mknod(parent, name, mode, dev) {
          return MEMFS.createNode(parent, name, mode, dev);
        },
  rename(old_node, new_dir, new_name) {
          var new_node;
          try {
            new_node = FS.lookupNode(new_dir, new_name);
          } catch (e) {}
          if (new_node) {
            if (FS.isDir(old_node.mode)) {
              // if we're overwriting a directory at new_name, make sure it's empty.
              for (var i in new_node.contents) {
                throw new FS.ErrnoError(55);
              }
            }
            FS.hashRemoveNode(new_node);
          }
          // do the internal rewiring
          delete old_node.parent.contents[old_node.name];
          new_dir.contents[new_name] = old_node;
          old_node.name = new_name;
          new_dir.ctime = new_dir.mtime = old_node.parent.ctime = old_node.parent.mtime = Date.now();
        },
  unlink(parent, name) {
          delete parent.contents[name];
          parent.ctime = parent.mtime = Date.now();
        },
  rmdir(parent, name) {
          var node = FS.lookupNode(parent, name);
          for (var i in node.contents) {
            throw new FS.ErrnoError(55);
          }
          delete parent.contents[name];
          parent.ctime = parent.mtime = Date.now();
        },
  readdir(node) {
          return ['.', '..', ...Object.keys(node.contents)];
        },
  symlink(parent, newname, oldpath) {
          var node = MEMFS.createNode(parent, newname, 0o777 | 40960, 0);
          node.link = oldpath;
          return node;
        },
  readlink(node) {
          if (!FS.isLink(node.mode)) {
            throw new FS.ErrnoError(28);
          }
          return node.link;
        },
  },
  stream_ops:{
  read(stream, buffer, offset, length, position) {
          var contents = stream.node.contents;
          if (position >= stream.node.usedBytes) return 0;
          var size = Math.min(stream.node.usedBytes - position, length);
          assert(size >= 0);
          if (size > 8 && contents.subarray) { // non-trivial, and typed array
            buffer.set(contents.subarray(position, position + size), offset);
          } else {
            for (var i = 0; i < size; i++) buffer[offset + i] = contents[position + i];
          }
          return size;
        },
  write(stream, buffer, offset, length, position, canOwn) {
          // The data buffer should be a typed array view
          assert(!(buffer instanceof ArrayBuffer));
          // If the buffer is located in main memory (HEAP), and if
          // memory can grow, we can't hold on to references of the
          // memory buffer, as they may get invalidated. That means we
          // need to do copy its contents.
          if (buffer.buffer === HEAP8.buffer) {
            canOwn = false;
          }
  
          if (!length) return 0;
          var node = stream.node;
          node.mtime = node.ctime = Date.now();
  
          if (buffer.subarray && (!node.contents || node.contents.subarray)) { // This write is from a typed array to a typed array?
            if (canOwn) {
              assert(position === 0, 'canOwn must imply no weird position inside the file');
              node.contents = buffer.subarray(offset, offset + length);
              node.usedBytes = length;
              return length;
            } else if (node.usedBytes === 0 && position === 0) { // If this is a simple first write to an empty file, do a fast set since we don't need to care about old data.
              node.contents = buffer.slice(offset, offset + length);
              node.usedBytes = length;
              return length;
            } else if (position + length <= node.usedBytes) { // Writing to an already allocated and used subrange of the file?
              node.contents.set(buffer.subarray(offset, offset + length), position);
              return length;
            }
          }
  
          // Appending to an existing file and we need to reallocate, or source data did not come as a typed array.
          MEMFS.expandFileStorage(node, position+length);
          if (node.contents.subarray && buffer.subarray) {
            // Use typed array write which is available.
            node.contents.set(buffer.subarray(offset, offset + length), position);
          } else {
            for (var i = 0; i < length; i++) {
             node.contents[position + i] = buffer[offset + i]; // Or fall back to manual write if not.
            }
          }
          node.usedBytes = Math.max(node.usedBytes, position + length);
          return length;
        },
  llseek(stream, offset, whence) {
          var position = offset;
          if (whence === 1) {
            position += stream.position;
          } else if (whence === 2) {
            if (FS.isFile(stream.node.mode)) {
              position += stream.node.usedBytes;
            }
          }
          if (position < 0) {
            throw new FS.ErrnoError(28);
          }
          return position;
        },
  mmap(stream, length, position, prot, flags) {
          if (!FS.isFile(stream.node.mode)) {
            throw new FS.ErrnoError(43);
          }
          var ptr;
          var allocated;
          var contents = stream.node.contents;
          // Only make a new copy when MAP_PRIVATE is specified.
          if (!(flags & 2) && contents && contents.buffer === HEAP8.buffer) {
            // We can't emulate MAP_SHARED when the file is not backed by the
            // buffer we're mapping to (e.g. the HEAP buffer).
            allocated = false;
            ptr = contents.byteOffset;
          } else {
            allocated = true;
            ptr = mmapAlloc(length);
            if (!ptr) {
              throw new FS.ErrnoError(48);
            }
            if (contents) {
              // Try to avoid unnecessary slices.
              if (position > 0 || position + length < contents.length) {
                if (contents.subarray) {
                  contents = contents.subarray(position, position + length);
                } else {
                  contents = Array.prototype.slice.call(contents, position, position + length);
                }
              }
              HEAP8.set(contents, ptr);
            }
          }
          return { ptr, allocated };
        },
  msync(stream, buffer, offset, length, mmapFlags) {
          MEMFS.stream_ops.write(stream, buffer, 0, length, offset, false);
          // should we check if bytesWritten and length are the same?
          return 0;
        },
  },
  };
  
  var FS_modeStringToFlags = (str) => {
      var flagModes = {
        'r': 0,
        'r+': 2,
        'w': 512 | 64 | 1,
        'w+': 512 | 64 | 2,
        'a': 1024 | 64 | 1,
        'a+': 1024 | 64 | 2,
      };
      var flags = flagModes[str];
      if (typeof flags == 'undefined') {
        throw new Error(`Unknown file open mode: ${str}`);
      }
      return flags;
    };
  
  var FS_getMode = (canRead, canWrite) => {
      var mode = 0;
      if (canRead) mode |= 292 | 73;
      if (canWrite) mode |= 146;
      return mode;
    };
  
  
  
  
    /**
     * Given a pointer 'ptr' to a null-terminated UTF8-encoded string in the
     * emscripten HEAP, returns a copy of that string as a Javascript String object.
     *
     * @param {number} ptr
     * @param {number=} maxBytesToRead - An optional length that specifies the
     *   maximum number of bytes to read. You can omit this parameter to scan the
     *   string until the first 0 byte. If maxBytesToRead is passed, and the string
     *   at [ptr, ptr+maxBytesToReadr[ contains a null byte in the middle, then the
     *   string will cut short at that byte index.
     * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
     * @return {string}
     */
  var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) => {
      assert(typeof ptr == 'number', `UTF8ToString expects a number (got ${typeof ptr})`);
      return ptr ? UTF8ArrayToString(HEAPU8, ptr, maxBytesToRead, ignoreNul) : '';
    };
  
  var strError = (errno) => UTF8ToString(_strerror(errno));
  
  var ERRNO_CODES = {
      'EPERM': 63,
      'ENOENT': 44,
      'ESRCH': 71,
      'EINTR': 27,
      'EIO': 29,
      'ENXIO': 60,
      'E2BIG': 1,
      'ENOEXEC': 45,
      'EBADF': 8,
      'ECHILD': 12,
      'EAGAIN': 6,
      'EWOULDBLOCK': 6,
      'ENOMEM': 48,
      'EACCES': 2,
      'EFAULT': 21,
      'ENOTBLK': 105,
      'EBUSY': 10,
      'EEXIST': 20,
      'EXDEV': 75,
      'ENODEV': 43,
      'ENOTDIR': 54,
      'EISDIR': 31,
      'EINVAL': 28,
      'ENFILE': 41,
      'EMFILE': 33,
      'ENOTTY': 59,
      'ETXTBSY': 74,
      'EFBIG': 22,
      'ENOSPC': 51,
      'ESPIPE': 70,
      'EROFS': 69,
      'EMLINK': 34,
      'EPIPE': 64,
      'EDOM': 18,
      'ERANGE': 68,
      'ENOMSG': 49,
      'EIDRM': 24,
      'ECHRNG': 106,
      'EL2NSYNC': 156,
      'EL3HLT': 107,
      'EL3RST': 108,
      'ELNRNG': 109,
      'EUNATCH': 110,
      'ENOCSI': 111,
      'EL2HLT': 112,
      'EDEADLK': 16,
      'ENOLCK': 46,
      'EBADE': 113,
      'EBADR': 114,
      'EXFULL': 115,
      'ENOANO': 104,
      'EBADRQC': 103,
      'EBADSLT': 102,
      'EDEADLOCK': 16,
      'EBFONT': 101,
      'ENOSTR': 100,
      'ENODATA': 116,
      'ETIME': 117,
      'ENOSR': 118,
      'ENONET': 119,
      'ENOPKG': 120,
      'EREMOTE': 121,
      'ENOLINK': 47,
      'EADV': 122,
      'ESRMNT': 123,
      'ECOMM': 124,
      'EPROTO': 65,
      'EMULTIHOP': 36,
      'EDOTDOT': 125,
      'EBADMSG': 9,
      'ENOTUNIQ': 126,
      'EBADFD': 127,
      'EREMCHG': 128,
      'ELIBACC': 129,
      'ELIBBAD': 130,
      'ELIBSCN': 131,
      'ELIBMAX': 132,
      'ELIBEXEC': 133,
      'ENOSYS': 52,
      'ENOTEMPTY': 55,
      'ENAMETOOLONG': 37,
      'ELOOP': 32,
      'EOPNOTSUPP': 138,
      'EPFNOSUPPORT': 139,
      'ECONNRESET': 15,
      'ENOBUFS': 42,
      'EAFNOSUPPORT': 5,
      'EPROTOTYPE': 67,
      'ENOTSOCK': 57,
      'ENOPROTOOPT': 50,
      'ESHUTDOWN': 140,
      'ECONNREFUSED': 14,
      'EADDRINUSE': 3,
      'ECONNABORTED': 13,
      'ENETUNREACH': 40,
      'ENETDOWN': 38,
      'ETIMEDOUT': 73,
      'EHOSTDOWN': 142,
      'EHOSTUNREACH': 23,
      'EINPROGRESS': 26,
      'EALREADY': 7,
      'EDESTADDRREQ': 17,
      'EMSGSIZE': 35,
      'EPROTONOSUPPORT': 66,
      'ESOCKTNOSUPPORT': 137,
      'EADDRNOTAVAIL': 4,
      'ENETRESET': 39,
      'EISCONN': 30,
      'ENOTCONN': 53,
      'ETOOMANYREFS': 141,
      'EUSERS': 136,
      'EDQUOT': 19,
      'ESTALE': 72,
      'ENOTSUP': 138,
      'ENOMEDIUM': 148,
      'EILSEQ': 25,
      'EOVERFLOW': 61,
      'ECANCELED': 11,
      'ENOTRECOVERABLE': 56,
      'EOWNERDEAD': 62,
      'ESTRPIPE': 135,
    };
  
  var asyncLoad = async (url) => {
      var arrayBuffer = await readAsync(url);
      assert(arrayBuffer, `Loading data file "${url}" failed (no arrayBuffer).`);
      return new Uint8Array(arrayBuffer);
    };
  
  
  var FS_createDataFile = (...args) => FS.createDataFile(...args);
  
  var getUniqueRunDependency = (id) => {
      var orig = id;
      while (1) {
        if (!runDependencyTracking[id]) return id;
        id = orig + Math.random();
      }
    };
  
  var runDependencies = 0;
  
  
  var dependenciesFulfilled = null;
  
  var runDependencyTracking = {
  };
  
  var runDependencyWatcher = null;
  var removeRunDependency = (id) => {
      runDependencies--;
  
      Module['monitorRunDependencies']?.(runDependencies);
  
      assert(id, 'removeRunDependency requires an ID');
      assert(runDependencyTracking[id]);
      delete runDependencyTracking[id];
      if (runDependencies == 0) {
        if (runDependencyWatcher !== null) {
          clearInterval(runDependencyWatcher);
          runDependencyWatcher = null;
        }
        if (dependenciesFulfilled) {
          var callback = dependenciesFulfilled;
          dependenciesFulfilled = null;
          callback(); // can add another dependenciesFulfilled
        }
      }
    };
  
  
  var addRunDependency = (id) => {
      runDependencies++;
  
      Module['monitorRunDependencies']?.(runDependencies);
  
      assert(id, 'addRunDependency requires an ID')
      assert(!runDependencyTracking[id]);
      runDependencyTracking[id] = 1;
      if (runDependencyWatcher === null && globalThis.setInterval) {
        // Check for missing dependencies every few seconds
        runDependencyWatcher = setInterval(() => {
          if (ABORT) {
            clearInterval(runDependencyWatcher);
            runDependencyWatcher = null;
            return;
          }
          var shown = false;
          for (var dep in runDependencyTracking) {
            if (!shown) {
              shown = true;
              err('still waiting on run dependencies:');
            }
            err(`dependency: ${dep}`);
          }
          if (shown) {
            err('(end of list)');
          }
        }, 10000);
        // Prevent this timer from keeping the runtime alive if nothing
        // else is.
        runDependencyWatcher.unref?.()
      }
    };
  
  
  var preloadPlugins = [];
  var FS_handledByPreloadPlugin = async (byteArray, fullname) => {
      // Ensure plugins are ready.
      if (typeof Browser != 'undefined') Browser.init();
  
      for (var plugin of preloadPlugins) {
        if (plugin['canHandle'](fullname)) {
          assert(plugin['handle'].constructor.name === 'AsyncFunction', 'Filesystem plugin handlers must be async functions (See #24914)')
          return plugin['handle'](byteArray, fullname);
        }
      }
      // In no plugin handled this file then return the original/unmodified
      // byteArray.
      return byteArray;
    };
  var FS_preloadFile = async (parent, name, url, canRead, canWrite, dontCreateFile, canOwn, preFinish) => {
      // TODO we should allow people to just pass in a complete filename instead
      // of parent and name being that we just join them anyways
      var fullname = name ? PATH_FS.resolve(PATH.join2(parent, name)) : parent;
      var dep = getUniqueRunDependency(`cp ${fullname}`); // might have several active requests for the same fullname
      addRunDependency(dep);
  
      try {
        var byteArray = url;
        if (typeof url == 'string') {
          byteArray = await asyncLoad(url);
        }
  
        byteArray = await FS_handledByPreloadPlugin(byteArray, fullname);
        preFinish?.();
        if (!dontCreateFile) {
          FS_createDataFile(parent, name, byteArray, canRead, canWrite, canOwn);
        }
      } finally {
        removeRunDependency(dep);
      }
    };
  var FS_createPreloadedFile = (parent, name, url, canRead, canWrite, onload, onerror, dontCreateFile, canOwn, preFinish) => {
      FS_preloadFile(parent, name, url, canRead, canWrite, dontCreateFile, canOwn, preFinish).then(onload).catch(onerror);
    };
  var FS = {
  root:null,
  mounts:[],
  devices:{
  },
  streams:[],
  nextInode:1,
  nameTable:null,
  currentPath:"/",
  initialized:false,
  ignorePermissions:true,
  filesystems:null,
  syncFSRequests:0,
  readFiles:{
  },
  ErrnoError:class extends Error {
        name = 'ErrnoError';
        // We set the `name` property to be able to identify `FS.ErrnoError`
        // - the `name` is a standard ECMA-262 property of error objects. Kind of good to have it anyway.
        // - when using PROXYFS, an error can come from an underlying FS
        // as different FS objects have their own FS.ErrnoError each,
        // the test `err instanceof FS.ErrnoError` won't detect an error coming from another filesystem, causing bugs.
        // we'll use the reliable test `err.name == "ErrnoError"` instead
        constructor(errno) {
          super(runtimeInitialized ? strError(errno) : '');
          this.errno = errno;
          for (var key in ERRNO_CODES) {
            if (ERRNO_CODES[key] === errno) {
              this.code = key;
              break;
            }
          }
        }
      },
  FSStream:class {
        shared = {};
        get object() {
          return this.node;
        }
        set object(val) {
          this.node = val;
        }
        get isRead() {
          return (this.flags & 2097155) !== 1;
        }
        get isWrite() {
          return (this.flags & 2097155) !== 0;
        }
        get isAppend() {
          return (this.flags & 1024);
        }
        get flags() {
          return this.shared.flags;
        }
        set flags(val) {
          this.shared.flags = val;
        }
        get position() {
          return this.shared.position;
        }
        set position(val) {
          this.shared.position = val;
        }
      },
  FSNode:class {
        node_ops = {};
        stream_ops = {};
        readMode = 292 | 73;
        writeMode = 146;
        mounted = null;
        constructor(parent, name, mode, rdev) {
          if (!parent) {
            parent = this;  // root node sets parent to itself
          }
          this.parent = parent;
          this.mount = parent.mount;
          this.id = FS.nextInode++;
          this.name = name;
          this.mode = mode;
          this.rdev = rdev;
          this.atime = this.mtime = this.ctime = Date.now();
        }
        get read() {
          return (this.mode & this.readMode) === this.readMode;
        }
        set read(val) {
          val ? this.mode |= this.readMode : this.mode &= ~this.readMode;
        }
        get write() {
          return (this.mode & this.writeMode) === this.writeMode;
        }
        set write(val) {
          val ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
        }
        get isFolder() {
          return FS.isDir(this.mode);
        }
        get isDevice() {
          return FS.isChrdev(this.mode);
        }
      },
  lookupPath(path, opts = {}) {
        if (!path) {
          throw new FS.ErrnoError(44);
        }
        opts.follow_mount ??= true
  
        if (!PATH.isAbs(path)) {
          path = FS.cwd() + '/' + path;
        }
  
        // limit max consecutive symlinks to 40 (SYMLOOP_MAX).
        linkloop: for (var nlinks = 0; nlinks < 40; nlinks++) {
          // split the absolute path
          var parts = path.split('/').filter((p) => !!p);
  
          // start at the root
          var current = FS.root;
          var current_path = '/';
  
          for (var i = 0; i < parts.length; i++) {
            var islast = (i === parts.length-1);
            if (islast && opts.parent) {
              // stop resolving
              break;
            }
  
            if (parts[i] === '.') {
              continue;
            }
  
            if (parts[i] === '..') {
              current_path = PATH.dirname(current_path);
              if (FS.isRoot(current)) {
                path = current_path + '/' + parts.slice(i + 1).join('/');
                // We're making progress here, don't let many consecutive ..'s
                // lead to ELOOP
                nlinks--;
                continue linkloop;
              } else {
                current = current.parent;
              }
              continue;
            }
  
            current_path = PATH.join2(current_path, parts[i]);
            try {
              current = FS.lookupNode(current, parts[i]);
            } catch (e) {
              // if noent_okay is true, suppress a ENOENT in the last component
              // and return an object with an undefined node. This is needed for
              // resolving symlinks in the path when creating a file.
              if ((e?.errno === 44) && islast && opts.noent_okay) {
                return { path: current_path };
              }
              throw e;
            }
  
            // jump to the mount's root node if this is a mountpoint
            if (FS.isMountpoint(current) && (!islast || opts.follow_mount)) {
              current = current.mounted.root;
            }
  
            // by default, lookupPath will not follow a symlink if it is the final path component.
            // setting opts.follow = true will override this behavior.
            if (FS.isLink(current.mode) && (!islast || opts.follow)) {
              if (!current.node_ops.readlink) {
                throw new FS.ErrnoError(52);
              }
              var link = current.node_ops.readlink(current);
              if (!PATH.isAbs(link)) {
                link = PATH.dirname(current_path) + '/' + link;
              }
              path = link + '/' + parts.slice(i + 1).join('/');
              continue linkloop;
            }
          }
          return { path: current_path, node: current };
        }
        throw new FS.ErrnoError(32);
      },
  getPath(node) {
        var path;
        while (true) {
          if (FS.isRoot(node)) {
            var mount = node.mount.mountpoint;
            if (!path) return mount;
            return mount[mount.length-1] !== '/' ? `${mount}/${path}` : mount + path;
          }
          path = path ? `${node.name}/${path}` : node.name;
          node = node.parent;
        }
      },
  hashName(parentid, name) {
        var hash = 0;
  
        for (var i = 0; i < name.length; i++) {
          hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
        }
        return ((parentid + hash) >>> 0) % FS.nameTable.length;
      },
  hashAddNode(node) {
        var hash = FS.hashName(node.parent.id, node.name);
        node.name_next = FS.nameTable[hash];
        FS.nameTable[hash] = node;
      },
  hashRemoveNode(node) {
        var hash = FS.hashName(node.parent.id, node.name);
        if (FS.nameTable[hash] === node) {
          FS.nameTable[hash] = node.name_next;
        } else {
          var current = FS.nameTable[hash];
          while (current) {
            if (current.name_next === node) {
              current.name_next = node.name_next;
              break;
            }
            current = current.name_next;
          }
        }
      },
  lookupNode(parent, name) {
        var errCode = FS.mayLookup(parent);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        var hash = FS.hashName(parent.id, name);
        for (var node = FS.nameTable[hash]; node; node = node.name_next) {
          var nodeName = node.name;
          if (node.parent.id === parent.id && nodeName === name) {
            return node;
          }
        }
        // if we failed to find it in the cache, call into the VFS
        return FS.lookup(parent, name);
      },
  createNode(parent, name, mode, rdev) {
        assert(typeof parent == 'object')
        var node = new FS.FSNode(parent, name, mode, rdev);
  
        FS.hashAddNode(node);
  
        return node;
      },
  destroyNode(node) {
        FS.hashRemoveNode(node);
      },
  isRoot(node) {
        return node === node.parent;
      },
  isMountpoint(node) {
        return !!node.mounted;
      },
  isFile(mode) {
        return (mode & 61440) === 32768;
      },
  isDir(mode) {
        return (mode & 61440) === 16384;
      },
  isLink(mode) {
        return (mode & 61440) === 40960;
      },
  isChrdev(mode) {
        return (mode & 61440) === 8192;
      },
  isBlkdev(mode) {
        return (mode & 61440) === 24576;
      },
  isFIFO(mode) {
        return (mode & 61440) === 4096;
      },
  isSocket(mode) {
        return (mode & 49152) === 49152;
      },
  flagsToPermissionString(flag) {
        var perms = ['r', 'w', 'rw'][flag & 3];
        if ((flag & 512)) {
          perms += 'w';
        }
        return perms;
      },
  nodePermissions(node, perms) {
        if (FS.ignorePermissions) {
          return 0;
        }
        // return 0 if any user, group or owner bits are set.
        if (perms.includes('r') && !(node.mode & 292)) {
          return 2;
        } else if (perms.includes('w') && !(node.mode & 146)) {
          return 2;
        } else if (perms.includes('x') && !(node.mode & 73)) {
          return 2;
        }
        return 0;
      },
  mayLookup(dir) {
        if (!FS.isDir(dir.mode)) return 54;
        var errCode = FS.nodePermissions(dir, 'x');
        if (errCode) return errCode;
        if (!dir.node_ops.lookup) return 2;
        return 0;
      },
  mayCreate(dir, name) {
        if (!FS.isDir(dir.mode)) {
          return 54;
        }
        try {
          var node = FS.lookupNode(dir, name);
          return 20;
        } catch (e) {
        }
        return FS.nodePermissions(dir, 'wx');
      },
  mayDelete(dir, name, isdir) {
        var node;
        try {
          node = FS.lookupNode(dir, name);
        } catch (e) {
          return e.errno;
        }
        var errCode = FS.nodePermissions(dir, 'wx');
        if (errCode) {
          return errCode;
        }
        if (isdir) {
          if (!FS.isDir(node.mode)) {
            return 54;
          }
          if (FS.isRoot(node) || FS.getPath(node) === FS.cwd()) {
            return 10;
          }
        } else {
          if (FS.isDir(node.mode)) {
            return 31;
          }
        }
        return 0;
      },
  mayOpen(node, flags) {
        if (!node) {
          return 44;
        }
        if (FS.isLink(node.mode)) {
          return 32;
        } else if (FS.isDir(node.mode)) {
          if (FS.flagsToPermissionString(flags) !== 'r' // opening for write
              || (flags & (512 | 64))) { // TODO: check for O_SEARCH? (== search for dir only)
            return 31;
          }
        }
        return FS.nodePermissions(node, FS.flagsToPermissionString(flags));
      },
  checkOpExists(op, err) {
        if (!op) {
          throw new FS.ErrnoError(err);
        }
        return op;
      },
  MAX_OPEN_FDS:4096,
  nextfd() {
        for (var fd = 0; fd <= FS.MAX_OPEN_FDS; fd++) {
          if (!FS.streams[fd]) {
            return fd;
          }
        }
        throw new FS.ErrnoError(33);
      },
  getStreamChecked(fd) {
        var stream = FS.getStream(fd);
        if (!stream) {
          throw new FS.ErrnoError(8);
        }
        return stream;
      },
  getStream:(fd) => FS.streams[fd],
  createStream(stream, fd = -1) {
        assert(fd >= -1);
  
        // clone it, so we can return an instance of FSStream
        stream = Object.assign(new FS.FSStream(), stream);
        if (fd == -1) {
          fd = FS.nextfd();
        }
        stream.fd = fd;
        FS.streams[fd] = stream;
        return stream;
      },
  closeStream(fd) {
        FS.streams[fd] = null;
      },
  dupStream(origStream, fd = -1) {
        var stream = FS.createStream(origStream, fd);
        stream.stream_ops?.dup?.(stream);
        return stream;
      },
  doSetAttr(stream, node, attr) {
        var setattr = stream?.stream_ops.setattr;
        var arg = setattr ? stream : node;
        setattr ??= node.node_ops.setattr;
        FS.checkOpExists(setattr, 63)
        setattr(arg, attr);
      },
  chrdev_stream_ops:{
  open(stream) {
          var device = FS.getDevice(stream.node.rdev);
          // override node's stream ops with the device's
          stream.stream_ops = device.stream_ops;
          // forward the open call
          stream.stream_ops.open?.(stream);
        },
  llseek() {
          throw new FS.ErrnoError(70);
        },
  },
  major:(dev) => ((dev) >> 8),
  minor:(dev) => ((dev) & 0xff),
  makedev:(ma, mi) => ((ma) << 8 | (mi)),
  registerDevice(dev, ops) {
        FS.devices[dev] = { stream_ops: ops };
      },
  getDevice:(dev) => FS.devices[dev],
  getMounts(mount) {
        var mounts = [];
        var check = [mount];
  
        while (check.length) {
          var m = check.pop();
  
          mounts.push(m);
  
          check.push(...m.mounts);
        }
  
        return mounts;
      },
  syncfs(populate, callback) {
        if (typeof populate == 'function') {
          callback = populate;
          populate = false;
        }
  
        FS.syncFSRequests++;
  
        if (FS.syncFSRequests > 1) {
          err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
        }
  
        var mounts = FS.getMounts(FS.root.mount);
        var completed = 0;
  
        function doCallback(errCode) {
          assert(FS.syncFSRequests > 0);
          FS.syncFSRequests--;
          return callback(errCode);
        }
  
        function done(errCode) {
          if (errCode) {
            if (!done.errored) {
              done.errored = true;
              return doCallback(errCode);
            }
            return;
          }
          if (++completed >= mounts.length) {
            doCallback(null);
          }
        };
  
        // sync all mounts
        for (var mount of mounts) {
          if (mount.type.syncfs) {
            mount.type.syncfs(mount, populate, done);
          } else {
            done(null);
          }
        }
      },
  mount(type, opts, mountpoint) {
        if (typeof type == 'string') {
          // The filesystem was not included, and instead we have an error
          // message stored in the variable.
          throw type;
        }
        var root = mountpoint === '/';
        var pseudo = !mountpoint;
        var node;
  
        if (root && FS.root) {
          throw new FS.ErrnoError(10);
        } else if (!root && !pseudo) {
          var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
  
          mountpoint = lookup.path;  // use the absolute path
          node = lookup.node;
  
          if (FS.isMountpoint(node)) {
            throw new FS.ErrnoError(10);
          }
  
          if (!FS.isDir(node.mode)) {
            throw new FS.ErrnoError(54);
          }
        }
  
        var mount = {
          type,
          opts,
          mountpoint,
          mounts: []
        };
  
        // create a root node for the fs
        var mountRoot = type.mount(mount);
        mountRoot.mount = mount;
        mount.root = mountRoot;
  
        if (root) {
          FS.root = mountRoot;
        } else if (node) {
          // set as a mountpoint
          node.mounted = mount;
  
          // add the new mount to the current mount's children
          if (node.mount) {
            node.mount.mounts.push(mount);
          }
        }
  
        return mountRoot;
      },
  unmount(mountpoint) {
        var lookup = FS.lookupPath(mountpoint, { follow_mount: false });
  
        if (!FS.isMountpoint(lookup.node)) {
          throw new FS.ErrnoError(28);
        }
  
        // destroy the nodes for this mount, and all its child mounts
        var node = lookup.node;
        var mount = node.mounted;
        var mounts = FS.getMounts(mount);
  
        for (var [hash, current] of Object.entries(FS.nameTable)) {
          while (current) {
            var next = current.name_next;
  
            if (mounts.includes(current.mount)) {
              FS.destroyNode(current);
            }
  
            current = next;
          }
        }
  
        // no longer a mountpoint
        node.mounted = null;
  
        // remove this mount from the child mounts
        var idx = node.mount.mounts.indexOf(mount);
        assert(idx !== -1);
        node.mount.mounts.splice(idx, 1);
      },
  lookup(parent, name) {
        return parent.node_ops.lookup(parent, name);
      },
  mknod(path, mode, dev) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        var name = PATH.basename(path);
        if (!name) {
          throw new FS.ErrnoError(28);
        }
        if (name === '.' || name === '..') {
          throw new FS.ErrnoError(20);
        }
        var errCode = FS.mayCreate(parent, name);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.mknod) {
          throw new FS.ErrnoError(63);
        }
        return parent.node_ops.mknod(parent, name, mode, dev);
      },
  statfs(path) {
        return FS.statfsNode(FS.lookupPath(path, {follow: true}).node);
      },
  statfsStream(stream) {
        // We keep a separate statfsStream function because noderawfs overrides
        // it. In noderawfs, stream.node is sometimes null. Instead, we need to
        // look at stream.path.
        return FS.statfsNode(stream.node);
      },
  statfsNode(node) {
        // NOTE: None of the defaults here are true. We're just returning safe and
        //       sane values. Currently nodefs and rawfs replace these defaults,
        //       other file systems leave them alone.
        var rtn = {
          bsize: 4096,
          frsize: 4096,
          blocks: 1e6,
          bfree: 5e5,
          bavail: 5e5,
          files: FS.nextInode,
          ffree: FS.nextInode - 1,
          fsid: 42,
          flags: 2,
          namelen: 255,
        };
  
        if (node.node_ops.statfs) {
          Object.assign(rtn, node.node_ops.statfs(node.mount.opts.root));
        }
        return rtn;
      },
  create(path, mode = 0o666) {
        mode &= 4095;
        mode |= 32768;
        return FS.mknod(path, mode, 0);
      },
  mkdir(path, mode = 0o777) {
        mode &= 511 | 512;
        mode |= 16384;
        return FS.mknod(path, mode, 0);
      },
  mkdirTree(path, mode) {
        var dirs = path.split('/');
        var d = '';
        for (var dir of dirs) {
          if (!dir) continue;
          if (d || PATH.isAbs(path)) d += '/';
          d += dir;
          try {
            FS.mkdir(d, mode);
          } catch(e) {
            if (e.errno != 20) throw e;
          }
        }
      },
  mkdev(path, mode, dev) {
        if (typeof dev == 'undefined') {
          dev = mode;
          mode = 0o666;
        }
        mode |= 8192;
        return FS.mknod(path, mode, dev);
      },
  symlink(oldpath, newpath) {
        if (!PATH_FS.resolve(oldpath)) {
          throw new FS.ErrnoError(44);
        }
        var lookup = FS.lookupPath(newpath, { parent: true });
        var parent = lookup.node;
        if (!parent) {
          throw new FS.ErrnoError(44);
        }
        var newname = PATH.basename(newpath);
        var errCode = FS.mayCreate(parent, newname);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.symlink) {
          throw new FS.ErrnoError(63);
        }
        return parent.node_ops.symlink(parent, newname, oldpath);
      },
  rename(old_path, new_path) {
        var old_dirname = PATH.dirname(old_path);
        var new_dirname = PATH.dirname(new_path);
        var old_name = PATH.basename(old_path);
        var new_name = PATH.basename(new_path);
        // parents must exist
        var lookup, old_dir, new_dir;
  
        // let the errors from non existent directories percolate up
        lookup = FS.lookupPath(old_path, { parent: true });
        old_dir = lookup.node;
        lookup = FS.lookupPath(new_path, { parent: true });
        new_dir = lookup.node;
  
        if (!old_dir || !new_dir) throw new FS.ErrnoError(44);
        // need to be part of the same mount
        if (old_dir.mount !== new_dir.mount) {
          throw new FS.ErrnoError(75);
        }
        // source must exist
        var old_node = FS.lookupNode(old_dir, old_name);
        // old path should not be an ancestor of the new path
        var relative = PATH_FS.relative(old_path, new_dirname);
        if (relative.charAt(0) !== '.') {
          throw new FS.ErrnoError(28);
        }
        // new path should not be an ancestor of the old path
        relative = PATH_FS.relative(new_path, old_dirname);
        if (relative.charAt(0) !== '.') {
          throw new FS.ErrnoError(55);
        }
        // see if the new path already exists
        var new_node;
        try {
          new_node = FS.lookupNode(new_dir, new_name);
        } catch (e) {
          // not fatal
        }
        // early out if nothing needs to change
        if (old_node === new_node) {
          return;
        }
        // we'll need to delete the old entry
        var isdir = FS.isDir(old_node.mode);
        var errCode = FS.mayDelete(old_dir, old_name, isdir);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        // need delete permissions if we'll be overwriting.
        // need create permissions if new doesn't already exist.
        errCode = new_node ?
          FS.mayDelete(new_dir, new_name, isdir) :
          FS.mayCreate(new_dir, new_name);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        if (!old_dir.node_ops.rename) {
          throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(old_node) || (new_node && FS.isMountpoint(new_node))) {
          throw new FS.ErrnoError(10);
        }
        // if we are going to change the parent, check write permissions
        if (new_dir !== old_dir) {
          errCode = FS.nodePermissions(old_dir, 'w');
          if (errCode) {
            throw new FS.ErrnoError(errCode);
          }
        }
        // remove the node from the lookup hash
        FS.hashRemoveNode(old_node);
        // do the underlying fs rename
        try {
          old_dir.node_ops.rename(old_node, new_dir, new_name);
          // update old node (we do this here to avoid each backend
          // needing to)
          old_node.parent = new_dir;
        } catch (e) {
          throw e;
        } finally {
          // add the node back to the hash (in case node_ops.rename
          // changed its name)
          FS.hashAddNode(old_node);
        }
      },
  rmdir(path) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        var name = PATH.basename(path);
        var node = FS.lookupNode(parent, name);
        var errCode = FS.mayDelete(parent, name, true);
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.rmdir) {
          throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(node)) {
          throw new FS.ErrnoError(10);
        }
        parent.node_ops.rmdir(parent, name);
        FS.destroyNode(node);
      },
  readdir(path) {
        var lookup = FS.lookupPath(path, { follow: true });
        var node = lookup.node;
        var readdir = FS.checkOpExists(node.node_ops.readdir, 54);
        return readdir(node);
      },
  unlink(path) {
        var lookup = FS.lookupPath(path, { parent: true });
        var parent = lookup.node;
        if (!parent) {
          throw new FS.ErrnoError(44);
        }
        var name = PATH.basename(path);
        var node = FS.lookupNode(parent, name);
        var errCode = FS.mayDelete(parent, name, false);
        if (errCode) {
          // According to POSIX, we should map EISDIR to EPERM, but
          // we instead do what Linux does (and we must, as we use
          // the musl linux libc).
          throw new FS.ErrnoError(errCode);
        }
        if (!parent.node_ops.unlink) {
          throw new FS.ErrnoError(63);
        }
        if (FS.isMountpoint(node)) {
          throw new FS.ErrnoError(10);
        }
        parent.node_ops.unlink(parent, name);
        FS.destroyNode(node);
      },
  readlink(path) {
        var lookup = FS.lookupPath(path);
        var link = lookup.node;
        if (!link) {
          throw new FS.ErrnoError(44);
        }
        if (!link.node_ops.readlink) {
          throw new FS.ErrnoError(28);
        }
        return link.node_ops.readlink(link);
      },
  stat(path, dontFollow) {
        var lookup = FS.lookupPath(path, { follow: !dontFollow });
        var node = lookup.node;
        var getattr = FS.checkOpExists(node.node_ops.getattr, 63);
        return getattr(node);
      },
  fstat(fd) {
        var stream = FS.getStreamChecked(fd);
        var node = stream.node;
        var getattr = stream.stream_ops.getattr;
        var arg = getattr ? stream : node;
        getattr ??= node.node_ops.getattr;
        FS.checkOpExists(getattr, 63)
        return getattr(arg);
      },
  lstat(path) {
        return FS.stat(path, true);
      },
  doChmod(stream, node, mode, dontFollow) {
        FS.doSetAttr(stream, node, {
          mode: (mode & 4095) | (node.mode & ~4095),
          ctime: Date.now(),
          dontFollow
        });
      },
  chmod(path, mode, dontFollow) {
        var node;
        if (typeof path == 'string') {
          var lookup = FS.lookupPath(path, { follow: !dontFollow });
          node = lookup.node;
        } else {
          node = path;
        }
        FS.doChmod(null, node, mode, dontFollow);
      },
  lchmod(path, mode) {
        FS.chmod(path, mode, true);
      },
  fchmod(fd, mode) {
        var stream = FS.getStreamChecked(fd);
        FS.doChmod(stream, stream.node, mode, false);
      },
  doChown(stream, node, dontFollow) {
        FS.doSetAttr(stream, node, {
          timestamp: Date.now(),
          dontFollow
          // we ignore the uid / gid for now
        });
      },
  chown(path, uid, gid, dontFollow) {
        var node;
        if (typeof path == 'string') {
          var lookup = FS.lookupPath(path, { follow: !dontFollow });
          node = lookup.node;
        } else {
          node = path;
        }
        FS.doChown(null, node, dontFollow);
      },
  lchown(path, uid, gid) {
        FS.chown(path, uid, gid, true);
      },
  fchown(fd, uid, gid) {
        var stream = FS.getStreamChecked(fd);
        FS.doChown(stream, stream.node, false);
      },
  doTruncate(stream, node, len) {
        if (FS.isDir(node.mode)) {
          throw new FS.ErrnoError(31);
        }
        if (!FS.isFile(node.mode)) {
          throw new FS.ErrnoError(28);
        }
        var errCode = FS.nodePermissions(node, 'w');
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        FS.doSetAttr(stream, node, {
          size: len,
          timestamp: Date.now()
        });
      },
  truncate(path, len) {
        if (len < 0) {
          throw new FS.ErrnoError(28);
        }
        var node;
        if (typeof path == 'string') {
          var lookup = FS.lookupPath(path, { follow: true });
          node = lookup.node;
        } else {
          node = path;
        }
        FS.doTruncate(null, node, len);
      },
  ftruncate(fd, len) {
        var stream = FS.getStreamChecked(fd);
        if (len < 0 || (stream.flags & 2097155) === 0) {
          throw new FS.ErrnoError(28);
        }
        FS.doTruncate(stream, stream.node, len);
      },
  utime(path, atime, mtime) {
        var lookup = FS.lookupPath(path, { follow: true });
        var node = lookup.node;
        var setattr = FS.checkOpExists(node.node_ops.setattr, 63);
        setattr(node, {
          atime: atime,
          mtime: mtime
        });
      },
  open(path, flags, mode = 0o666) {
        if (path === "") {
          throw new FS.ErrnoError(44);
        }
        flags = typeof flags == 'string' ? FS_modeStringToFlags(flags) : flags;
        if ((flags & 64)) {
          mode = (mode & 4095) | 32768;
        } else {
          mode = 0;
        }
        var node;
        var isDirPath;
        if (typeof path == 'object') {
          node = path;
        } else {
          isDirPath = path.endsWith("/");
          // noent_okay makes it so that if the final component of the path
          // doesn't exist, lookupPath returns `node: undefined`. `path` will be
          // updated to point to the target of all symlinks.
          var lookup = FS.lookupPath(path, {
            follow: !(flags & 131072),
            noent_okay: true
          });
          node = lookup.node;
          path = lookup.path;
        }
        // perhaps we need to create the node
        var created = false;
        if ((flags & 64)) {
          if (node) {
            // if O_CREAT and O_EXCL are set, error out if the node already exists
            if ((flags & 128)) {
              throw new FS.ErrnoError(20);
            }
          } else if (isDirPath) {
            throw new FS.ErrnoError(31);
          } else {
            // node doesn't exist, try to create it
            // Ignore the permission bits here to ensure we can `open` this new
            // file below. We use chmod below the apply the permissions once the
            // file is open.
            node = FS.mknod(path, mode | 0o777, 0);
            created = true;
          }
        }
        if (!node) {
          throw new FS.ErrnoError(44);
        }
        // can't truncate a device
        if (FS.isChrdev(node.mode)) {
          flags &= ~512;
        }
        // if asked only for a directory, then this must be one
        if ((flags & 65536) && !FS.isDir(node.mode)) {
          throw new FS.ErrnoError(54);
        }
        // check permissions, if this is not a file we just created now (it is ok to
        // create and write to a file with read-only permissions; it is read-only
        // for later use)
        if (!created) {
          var errCode = FS.mayOpen(node, flags);
          if (errCode) {
            throw new FS.ErrnoError(errCode);
          }
        }
        // do truncation if necessary
        if ((flags & 512) && !created) {
          FS.truncate(node, 0);
        }
        // we've already handled these, don't pass down to the underlying vfs
        flags &= ~(128 | 512 | 131072);
  
        // register the stream with the filesystem
        var stream = FS.createStream({
          node,
          path: FS.getPath(node),  // we want the absolute path to the node
          flags,
          seekable: true,
          position: 0,
          stream_ops: node.stream_ops,
          // used by the file family libc calls (fopen, fwrite, ferror, etc.)
          ungotten: [],
          error: false
        });
        // call the new stream's open function
        if (stream.stream_ops.open) {
          stream.stream_ops.open(stream);
        }
        if (created) {
          FS.chmod(node, mode & 0o777);
        }
        if (Module['logReadFiles'] && !(flags & 1)) {
          if (!(path in FS.readFiles)) {
            FS.readFiles[path] = 1;
          }
        }
        return stream;
      },
  close(stream) {
        if (FS.isClosed(stream)) {
          throw new FS.ErrnoError(8);
        }
        if (stream.getdents) stream.getdents = null; // free readdir state
        try {
          if (stream.stream_ops.close) {
            stream.stream_ops.close(stream);
          }
        } catch (e) {
          throw e;
        } finally {
          FS.closeStream(stream.fd);
        }
        stream.fd = null;
      },
  isClosed(stream) {
        return stream.fd === null;
      },
  llseek(stream, offset, whence) {
        if (FS.isClosed(stream)) {
          throw new FS.ErrnoError(8);
        }
        if (!stream.seekable || !stream.stream_ops.llseek) {
          throw new FS.ErrnoError(70);
        }
        if (whence != 0 && whence != 1 && whence != 2) {
          throw new FS.ErrnoError(28);
        }
        stream.position = stream.stream_ops.llseek(stream, offset, whence);
        stream.ungotten = [];
        return stream.position;
      },
  read(stream, buffer, offset, length, position) {
        assert(offset >= 0);
        if (length < 0 || position < 0) {
          throw new FS.ErrnoError(28);
        }
        if (FS.isClosed(stream)) {
          throw new FS.ErrnoError(8);
        }
        if ((stream.flags & 2097155) === 1) {
          throw new FS.ErrnoError(8);
        }
        if (FS.isDir(stream.node.mode)) {
          throw new FS.ErrnoError(31);
        }
        if (!stream.stream_ops.read) {
          throw new FS.ErrnoError(28);
        }
        var seeking = typeof position != 'undefined';
        if (!seeking) {
          position = stream.position;
        } else if (!stream.seekable) {
          throw new FS.ErrnoError(70);
        }
        var bytesRead = stream.stream_ops.read(stream, buffer, offset, length, position);
        if (!seeking) stream.position += bytesRead;
        return bytesRead;
      },
  write(stream, buffer, offset, length, position, canOwn) {
        assert(offset >= 0);
        if (length < 0 || position < 0) {
          throw new FS.ErrnoError(28);
        }
        if (FS.isClosed(stream)) {
          throw new FS.ErrnoError(8);
        }
        if ((stream.flags & 2097155) === 0) {
          throw new FS.ErrnoError(8);
        }
        if (FS.isDir(stream.node.mode)) {
          throw new FS.ErrnoError(31);
        }
        if (!stream.stream_ops.write) {
          throw new FS.ErrnoError(28);
        }
        if (stream.seekable && stream.flags & 1024) {
          // seek to the end before writing in append mode
          FS.llseek(stream, 0, 2);
        }
        var seeking = typeof position != 'undefined';
        if (!seeking) {
          position = stream.position;
        } else if (!stream.seekable) {
          throw new FS.ErrnoError(70);
        }
        var bytesWritten = stream.stream_ops.write(stream, buffer, offset, length, position, canOwn);
        if (!seeking) stream.position += bytesWritten;
        return bytesWritten;
      },
  mmap(stream, length, position, prot, flags) {
        // User requests writing to file (prot & PROT_WRITE != 0).
        // Checking if we have permissions to write to the file unless
        // MAP_PRIVATE flag is set. According to POSIX spec it is possible
        // to write to file opened in read-only mode with MAP_PRIVATE flag,
        // as all modifications will be visible only in the memory of
        // the current process.
        if ((prot & 2) !== 0
            && (flags & 2) === 0
            && (stream.flags & 2097155) !== 2) {
          throw new FS.ErrnoError(2);
        }
        if ((stream.flags & 2097155) === 1) {
          throw new FS.ErrnoError(2);
        }
        if (!stream.stream_ops.mmap) {
          throw new FS.ErrnoError(43);
        }
        if (!length) {
          throw new FS.ErrnoError(28);
        }
        return stream.stream_ops.mmap(stream, length, position, prot, flags);
      },
  msync(stream, buffer, offset, length, mmapFlags) {
        assert(offset >= 0);
        if (!stream.stream_ops.msync) {
          return 0;
        }
        return stream.stream_ops.msync(stream, buffer, offset, length, mmapFlags);
      },
  ioctl(stream, cmd, arg) {
        if (!stream.stream_ops.ioctl) {
          throw new FS.ErrnoError(59);
        }
        return stream.stream_ops.ioctl(stream, cmd, arg);
      },
  readFile(path, opts = {}) {
        opts.flags = opts.flags || 0;
        opts.encoding = opts.encoding || 'binary';
        if (opts.encoding !== 'utf8' && opts.encoding !== 'binary') {
          abort(`Invalid encoding type "${opts.encoding}"`);
        }
        var stream = FS.open(path, opts.flags);
        var stat = FS.stat(path);
        var length = stat.size;
        var buf = new Uint8Array(length);
        FS.read(stream, buf, 0, length, 0);
        if (opts.encoding === 'utf8') {
          buf = UTF8ArrayToString(buf);
        }
        FS.close(stream);
        return buf;
      },
  writeFile(path, data, opts = {}) {
        opts.flags = opts.flags || 577;
        var stream = FS.open(path, opts.flags, opts.mode);
        if (typeof data == 'string') {
          data = new Uint8Array(intArrayFromString(data, true));
        }
        if (ArrayBuffer.isView(data)) {
          FS.write(stream, data, 0, data.byteLength, undefined, opts.canOwn);
        } else {
          abort('Unsupported data type');
        }
        FS.close(stream);
      },
  cwd:() => FS.currentPath,
  chdir(path) {
        var lookup = FS.lookupPath(path, { follow: true });
        if (lookup.node === null) {
          throw new FS.ErrnoError(44);
        }
        if (!FS.isDir(lookup.node.mode)) {
          throw new FS.ErrnoError(54);
        }
        var errCode = FS.nodePermissions(lookup.node, 'x');
        if (errCode) {
          throw new FS.ErrnoError(errCode);
        }
        FS.currentPath = lookup.path;
      },
  createDefaultDirectories() {
        FS.mkdir('/tmp');
        FS.mkdir('/home');
        FS.mkdir('/home/web_user');
      },
  createDefaultDevices() {
        // create /dev
        FS.mkdir('/dev');
        // setup /dev/null
        FS.registerDevice(FS.makedev(1, 3), {
          read: () => 0,
          write: (stream, buffer, offset, length, pos) => length,
          llseek: () => 0,
        });
        FS.mkdev('/dev/null', FS.makedev(1, 3));
        // setup /dev/tty and /dev/tty1
        // stderr needs to print output using err() rather than out()
        // so we register a second tty just for it.
        TTY.register(FS.makedev(5, 0), TTY.default_tty_ops);
        TTY.register(FS.makedev(6, 0), TTY.default_tty1_ops);
        FS.mkdev('/dev/tty', FS.makedev(5, 0));
        FS.mkdev('/dev/tty1', FS.makedev(6, 0));
        // setup /dev/[u]random
        // use a buffer to avoid overhead of individual crypto calls per byte
        var randomBuffer = new Uint8Array(1024), randomLeft = 0;
        var randomByte = () => {
          if (randomLeft === 0) {
            randomFill(randomBuffer);
            randomLeft = randomBuffer.byteLength;
          }
          return randomBuffer[--randomLeft];
        };
        FS.createDevice('/dev', 'random', randomByte);
        FS.createDevice('/dev', 'urandom', randomByte);
        // we're not going to emulate the actual shm device,
        // just create the tmp dirs that reside in it commonly
        FS.mkdir('/dev/shm');
        FS.mkdir('/dev/shm/tmp');
      },
  createSpecialDirectories() {
        // create /proc/self/fd which allows /proc/self/fd/6 => readlink gives the
        // name of the stream for fd 6 (see test_unistd_ttyname)
        FS.mkdir('/proc');
        var proc_self = FS.mkdir('/proc/self');
        FS.mkdir('/proc/self/fd');
        FS.mount({
          mount() {
            var node = FS.createNode(proc_self, 'fd', 16895, 73);
            node.stream_ops = {
              llseek: MEMFS.stream_ops.llseek,
            };
            node.node_ops = {
              lookup(parent, name) {
                var fd = +name;
                var stream = FS.getStreamChecked(fd);
                var ret = {
                  parent: null,
                  mount: { mountpoint: 'fake' },
                  node_ops: { readlink: () => stream.path },
                  id: fd + 1,
                };
                ret.parent = ret; // make it look like a simple root node
                return ret;
              },
              readdir() {
                return Array.from(FS.streams.entries())
                  .filter(([k, v]) => v)
                  .map(([k, v]) => k.toString());
              }
            };
            return node;
          }
        }, {}, '/proc/self/fd');
      },
  createStandardStreams(input, output, error) {
        // TODO deprecate the old functionality of a single
        // input / output callback and that utilizes FS.createDevice
        // and instead require a unique set of stream ops
  
        // by default, we symlink the standard streams to the
        // default tty devices. however, if the standard streams
        // have been overwritten we create a unique device for
        // them instead.
        if (input) {
          FS.createDevice('/dev', 'stdin', input);
        } else {
          FS.symlink('/dev/tty', '/dev/stdin');
        }
        if (output) {
          FS.createDevice('/dev', 'stdout', null, output);
        } else {
          FS.symlink('/dev/tty', '/dev/stdout');
        }
        if (error) {
          FS.createDevice('/dev', 'stderr', null, error);
        } else {
          FS.symlink('/dev/tty1', '/dev/stderr');
        }
  
        // open default streams for the stdin, stdout and stderr devices
        var stdin = FS.open('/dev/stdin', 0);
        var stdout = FS.open('/dev/stdout', 1);
        var stderr = FS.open('/dev/stderr', 1);
        assert(stdin.fd === 0, `invalid handle for stdin (${stdin.fd})`);
        assert(stdout.fd === 1, `invalid handle for stdout (${stdout.fd})`);
        assert(stderr.fd === 2, `invalid handle for stderr (${stderr.fd})`);
      },
  staticInit() {
        FS.nameTable = new Array(4096);
  
        FS.mount(MEMFS, {}, '/');
  
        FS.createDefaultDirectories();
        FS.createDefaultDevices();
        FS.createSpecialDirectories();
  
        FS.filesystems = {
          'MEMFS': MEMFS,
        };
      },
  init(input, output, error) {
        assert(!FS.initialized, 'FS.init was previously called. If you want to initialize later with custom parameters, remove any earlier calls (note that one is automatically added to the generated code)');
        FS.initialized = true;
  
        // Allow Module.stdin etc. to provide defaults, if none explicitly passed to us here
        input ??= Module['stdin'];
        output ??= Module['stdout'];
        error ??= Module['stderr'];
  
        FS.createStandardStreams(input, output, error);
      },
  quit() {
        FS.initialized = false;
        // force-flush all streams, so we get musl std streams printed out
        _fflush(0);
        // close all of our streams
        for (var stream of FS.streams) {
          if (stream) {
            FS.close(stream);
          }
        }
      },
  findObject(path, dontResolveLastLink) {
        var ret = FS.analyzePath(path, dontResolveLastLink);
        if (!ret.exists) {
          return null;
        }
        return ret.object;
      },
  analyzePath(path, dontResolveLastLink) {
        // operate from within the context of the symlink's target
        try {
          var lookup = FS.lookupPath(path, { follow: !dontResolveLastLink });
          path = lookup.path;
        } catch (e) {
        }
        var ret = {
          isRoot: false, exists: false, error: 0, name: null, path: null, object: null,
          parentExists: false, parentPath: null, parentObject: null
        };
        try {
          var lookup = FS.lookupPath(path, { parent: true });
          ret.parentExists = true;
          ret.parentPath = lookup.path;
          ret.parentObject = lookup.node;
          ret.name = PATH.basename(path);
          lookup = FS.lookupPath(path, { follow: !dontResolveLastLink });
          ret.exists = true;
          ret.path = lookup.path;
          ret.object = lookup.node;
          ret.name = lookup.node.name;
          ret.isRoot = lookup.path === '/';
        } catch (e) {
          ret.error = e.errno;
        };
        return ret;
      },
  createPath(parent, path, canRead, canWrite) {
        parent = typeof parent == 'string' ? parent : FS.getPath(parent);
        var parts = path.split('/').reverse();
        while (parts.length) {
          var part = parts.pop();
          if (!part) continue;
          var current = PATH.join2(parent, part);
          try {
            FS.mkdir(current);
          } catch (e) {
            if (e.errno != 20) throw e;
          }
          parent = current;
        }
        return current;
      },
  createFile(parent, name, properties, canRead, canWrite) {
        var path = PATH.join2(typeof parent == 'string' ? parent : FS.getPath(parent), name);
        var mode = FS_getMode(canRead, canWrite);
        return FS.create(path, mode);
      },
  createDataFile(parent, name, data, canRead, canWrite, canOwn) {
        var path = name;
        if (parent) {
          parent = typeof parent == 'string' ? parent : FS.getPath(parent);
          path = name ? PATH.join2(parent, name) : parent;
        }
        var mode = FS_getMode(canRead, canWrite);
        var node = FS.create(path, mode);
        if (data) {
          if (typeof data == 'string') {
            var arr = new Array(data.length);
            for (var i = 0, len = data.length; i < len; ++i) arr[i] = data.charCodeAt(i);
            data = arr;
          }
          // make sure we can write to the file
          FS.chmod(node, mode | 146);
          var stream = FS.open(node, 577);
          FS.write(stream, data, 0, data.length, 0, canOwn);
          FS.close(stream);
          FS.chmod(node, mode);
        }
      },
  createDevice(parent, name, input, output) {
        var path = PATH.join2(typeof parent == 'string' ? parent : FS.getPath(parent), name);
        var mode = FS_getMode(!!input, !!output);
        FS.createDevice.major ??= 64;
        var dev = FS.makedev(FS.createDevice.major++, 0);
        // Create a fake device that a set of stream ops to emulate
        // the old behavior.
        FS.registerDevice(dev, {
          open(stream) {
            stream.seekable = false;
          },
          close(stream) {
            // flush any pending line data
            if (output?.buffer?.length) {
              output(10);
            }
          },
          read(stream, buffer, offset, length, pos /* ignored */) {
            var bytesRead = 0;
            for (var i = 0; i < length; i++) {
              var result;
              try {
                result = input();
              } catch (e) {
                throw new FS.ErrnoError(29);
              }
              if (result === undefined && bytesRead === 0) {
                throw new FS.ErrnoError(6);
              }
              if (result === null || result === undefined) break;
              bytesRead++;
              buffer[offset+i] = result;
            }
            if (bytesRead) {
              stream.node.atime = Date.now();
            }
            return bytesRead;
          },
          write(stream, buffer, offset, length, pos) {
            for (var i = 0; i < length; i++) {
              try {
                output(buffer[offset+i]);
              } catch (e) {
                throw new FS.ErrnoError(29);
              }
            }
            if (length) {
              stream.node.mtime = stream.node.ctime = Date.now();
            }
            return i;
          }
        });
        return FS.mkdev(path, mode, dev);
      },
  forceLoadFile(obj) {
        if (obj.isDevice || obj.isFolder || obj.link || obj.contents) return true;
        if (globalThis.XMLHttpRequest) {
          abort("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
        } else { // Command-line.
          try {
            obj.contents = readBinary(obj.url);
          } catch (e) {
            throw new FS.ErrnoError(29);
          }
        }
      },
  createLazyFile(parent, name, url, canRead, canWrite) {
        // Lazy chunked Uint8Array (implements get and length from Uint8Array).
        // Actual getting is abstracted away for eventual reuse.
        class LazyUint8Array {
          lengthKnown = false;
          chunks = []; // Loaded chunks. Index is the chunk number
          get(idx) {
            if (idx > this.length-1 || idx < 0) {
              return undefined;
            }
            var chunkOffset = idx % this.chunkSize;
            var chunkNum = (idx / this.chunkSize)|0;
            return this.getter(chunkNum)[chunkOffset];
          }
          setDataGetter(getter) {
            this.getter = getter;
          }
          cacheLength() {
            // Find length
            var xhr = new XMLHttpRequest();
            xhr.open('HEAD', url, false);
            xhr.send(null);
            if (!(xhr.status >= 200 && xhr.status < 300 || xhr.status === 304)) abort("Couldn't load " + url + ". Status: " + xhr.status);
            var datalength = Number(xhr.getResponseHeader("Content-length"));
            var header;
            var hasByteServing = (header = xhr.getResponseHeader("Accept-Ranges")) && header === "bytes";
            var usesGzip = (header = xhr.getResponseHeader("Content-Encoding")) && header === "gzip";
  
            var chunkSize = 1024*1024; // Chunk size in bytes
  
            if (!hasByteServing) chunkSize = datalength;
  
            // Function to get a range from the remote URL.
            var doXHR = (from, to) => {
              if (from > to) abort("invalid range (" + from + ", " + to + ") or no bytes requested!");
              if (to > datalength-1) abort("only " + datalength + " bytes available! programmer error!");
  
              // TODO: Use mozResponseArrayBuffer, responseStream, etc. if available.
              var xhr = new XMLHttpRequest();
              xhr.open('GET', url, false);
              if (datalength !== chunkSize) xhr.setRequestHeader("Range", "bytes=" + from + "-" + to);
  
              // Some hints to the browser that we want binary data.
              xhr.responseType = 'arraybuffer';
              if (xhr.overrideMimeType) {
                xhr.overrideMimeType('text/plain; charset=x-user-defined');
              }
  
              xhr.send(null);
              if (!(xhr.status >= 200 && xhr.status < 300 || xhr.status === 304)) abort("Couldn't load " + url + ". Status: " + xhr.status);
              if (xhr.response !== undefined) {
                return new Uint8Array(/** @type{Array<number>} */(xhr.response || []));
              }
              return intArrayFromString(xhr.responseText || '', true);
            };
            var lazyArray = this;
            lazyArray.setDataGetter((chunkNum) => {
              var start = chunkNum * chunkSize;
              var end = (chunkNum+1) * chunkSize - 1; // including this byte
              end = Math.min(end, datalength-1); // if datalength-1 is selected, this is the last block
              if (typeof lazyArray.chunks[chunkNum] == 'undefined') {
                lazyArray.chunks[chunkNum] = doXHR(start, end);
              }
              if (typeof lazyArray.chunks[chunkNum] == 'undefined') abort('doXHR failed!');
              return lazyArray.chunks[chunkNum];
            });
  
            if (usesGzip || !datalength) {
              // if the server uses gzip or doesn't supply the length, we have to download the whole file to get the (uncompressed) length
              chunkSize = datalength = 1; // this will force getter(0)/doXHR do download the whole file
              datalength = this.getter(0).length;
              chunkSize = datalength;
              out("LazyFiles on gzip forces download of the whole file when length is accessed");
            }
  
            this._length = datalength;
            this._chunkSize = chunkSize;
            this.lengthKnown = true;
          }
          get length() {
            if (!this.lengthKnown) {
              this.cacheLength();
            }
            return this._length;
          }
          get chunkSize() {
            if (!this.lengthKnown) {
              this.cacheLength();
            }
            return this._chunkSize;
          }
        }
  
        if (globalThis.XMLHttpRequest) {
          if (!ENVIRONMENT_IS_WORKER) abort('Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc');
          var lazyArray = new LazyUint8Array();
          var properties = { isDevice: false, contents: lazyArray };
        } else {
          var properties = { isDevice: false, url: url };
        }
  
        var node = FS.createFile(parent, name, properties, canRead, canWrite);
        // This is a total hack, but I want to get this lazy file code out of the
        // core of MEMFS. If we want to keep this lazy file concept I feel it should
        // be its own thin LAZYFS proxying calls to MEMFS.
        if (properties.contents) {
          node.contents = properties.contents;
        } else if (properties.url) {
          node.contents = null;
          node.url = properties.url;
        }
        // Add a function that defers querying the file size until it is asked the first time.
        Object.defineProperties(node, {
          usedBytes: {
            get: function() { return this.contents.length; }
          }
        });
        // override each stream op with one that tries to force load the lazy file first
        var stream_ops = {};
        for (const [key, fn] of Object.entries(node.stream_ops)) {
          stream_ops[key] = (...args) => {
            FS.forceLoadFile(node);
            return fn(...args);
          };
        }
        function writeChunks(stream, buffer, offset, length, position) {
          var contents = stream.node.contents;
          if (position >= contents.length)
            return 0;
          var size = Math.min(contents.length - position, length);
          assert(size >= 0);
          if (contents.slice) { // normal array
            for (var i = 0; i < size; i++) {
              buffer[offset + i] = contents[position + i];
            }
          } else {
            for (var i = 0; i < size; i++) { // LazyUint8Array from sync binary XHR
              buffer[offset + i] = contents.get(position + i);
            }
          }
          return size;
        }
        // use a custom read function
        stream_ops.read = (stream, buffer, offset, length, position) => {
          FS.forceLoadFile(node);
          return writeChunks(stream, buffer, offset, length, position)
        };
        // use a custom mmap function
        stream_ops.mmap = (stream, length, position, prot, flags) => {
          FS.forceLoadFile(node);
          var ptr = mmapAlloc(length);
          if (!ptr) {
            throw new FS.ErrnoError(48);
          }
          writeChunks(stream, HEAP8, ptr, length, position);
          return { ptr, allocated: true };
        };
        node.stream_ops = stream_ops;
        return node;
      },
  absolutePath() {
        abort('FS.absolutePath has been removed; use PATH_FS.resolve instead');
      },
  createFolder() {
        abort('FS.createFolder has been removed; use FS.mkdir instead');
      },
  createLink() {
        abort('FS.createLink has been removed; use FS.symlink instead');
      },
  joinPath() {
        abort('FS.joinPath has been removed; use PATH.join instead');
      },
  mmapAlloc() {
        abort('FS.mmapAlloc has been replaced by the top level function mmapAlloc');
      },
  standardizePath() {
        abort('FS.standardizePath has been removed; use PATH.normalize instead');
      },
  };
  
  var SYSCALLS = {
  DEFAULT_POLLMASK:5,
  calculateAt(dirfd, path, allowEmpty) {
        if (PATH.isAbs(path)) {
          return path;
        }
        // relative path
        var dir;
        if (dirfd === -100) {
          dir = FS.cwd();
        } else {
          var dirstream = SYSCALLS.getStreamFromFD(dirfd);
          dir = dirstream.path;
        }
        if (path.length == 0) {
          if (!allowEmpty) {
            throw new FS.ErrnoError(44);;
          }
          return dir;
        }
        return dir + '/' + path;
      },
  writeStat(buf, stat) {
        HEAPU32[((buf)>>2)] = stat.dev;
        HEAPU32[(((buf)+(4))>>2)] = stat.mode;
        HEAPU32[(((buf)+(8))>>2)] = stat.nlink;
        HEAPU32[(((buf)+(12))>>2)] = stat.uid;
        HEAPU32[(((buf)+(16))>>2)] = stat.gid;
        HEAPU32[(((buf)+(20))>>2)] = stat.rdev;
        HEAP64[(((buf)+(24))>>3)] = BigInt(stat.size);
        HEAP32[(((buf)+(32))>>2)] = 4096;
        HEAP32[(((buf)+(36))>>2)] = stat.blocks;
        var atime = stat.atime.getTime();
        var mtime = stat.mtime.getTime();
        var ctime = stat.ctime.getTime();
        HEAP64[(((buf)+(40))>>3)] = BigInt(Math.floor(atime / 1000));
        HEAPU32[(((buf)+(48))>>2)] = (atime % 1000) * 1000 * 1000;
        HEAP64[(((buf)+(56))>>3)] = BigInt(Math.floor(mtime / 1000));
        HEAPU32[(((buf)+(64))>>2)] = (mtime % 1000) * 1000 * 1000;
        HEAP64[(((buf)+(72))>>3)] = BigInt(Math.floor(ctime / 1000));
        HEAPU32[(((buf)+(80))>>2)] = (ctime % 1000) * 1000 * 1000;
        HEAP64[(((buf)+(88))>>3)] = BigInt(stat.ino);
        return 0;
      },
  writeStatFs(buf, stats) {
        HEAPU32[(((buf)+(4))>>2)] = stats.bsize;
        HEAPU32[(((buf)+(60))>>2)] = stats.bsize;
        HEAP64[(((buf)+(8))>>3)] = BigInt(stats.blocks);
        HEAP64[(((buf)+(16))>>3)] = BigInt(stats.bfree);
        HEAP64[(((buf)+(24))>>3)] = BigInt(stats.bavail);
        HEAP64[(((buf)+(32))>>3)] = BigInt(stats.files);
        HEAP64[(((buf)+(40))>>3)] = BigInt(stats.ffree);
        HEAPU32[(((buf)+(48))>>2)] = stats.fsid;
        HEAPU32[(((buf)+(64))>>2)] = stats.flags;  // ST_NOSUID
        HEAPU32[(((buf)+(56))>>2)] = stats.namelen;
      },
  doMsync(addr, stream, len, flags, offset) {
        if (!FS.isFile(stream.node.mode)) {
          throw new FS.ErrnoError(43);
        }
        if (flags & 2) {
          // MAP_PRIVATE calls need not to be synced back to underlying fs
          return 0;
        }
        var buffer = HEAPU8.slice(addr, addr + len);
        FS.msync(stream, buffer, offset, len, flags);
      },
  getStreamFromFD(fd) {
        var stream = FS.getStreamChecked(fd);
        return stream;
      },
  varargs:undefined,
  getStr(ptr) {
        var ret = UTF8ToString(ptr);
        return ret;
      },
  };
  function ___syscall_fcntl64(fd, cmd, varargs) {
  SYSCALLS.varargs = varargs;
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd);
      switch (cmd) {
        case 0: {
          var arg = syscallGetVarargI();
          if (arg < 0) {
            return -28;
          }
          while (FS.streams[arg]) {
            arg++;
          }
          var newStream;
          newStream = FS.dupStream(stream, arg);
          return newStream.fd;
        }
        case 1:
        case 2:
          return 0;  // FD_CLOEXEC makes no sense for a single process.
        case 3:
          return stream.flags;
        case 4: {
          var arg = syscallGetVarargI();
          stream.flags |= arg;
          return 0;
        }
        case 12: {
          var arg = syscallGetVarargP();
          var offset = 0;
          // We're always unlocked.
          HEAP16[(((arg)+(offset))>>1)] = 2;
          return 0;
        }
        case 13:
        case 14:
          // Pretend that the locking is successful. These are process-level locks,
          // and Emscripten programs are a single process. If we supported linking a
          // filesystem between programs, we'd need to do more here.
          // See https://github.com/emscripten-core/emscripten/issues/23697
          return 0;
      }
      return -28;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  function ___syscall_fstat64(fd, buf) {
  try {
  
      return SYSCALLS.writeStat(buf, FS.fstat(fd));
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  
  var stringToUTF8 = (str, outPtr, maxBytesToWrite) => {
      assert(typeof maxBytesToWrite == 'number', 'stringToUTF8(str, outPtr, maxBytesToWrite) is missing the third parameter that specifies the length of the output buffer!');
      return stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);
    };
  function ___syscall_getcwd(buf, size) {
  try {
  
      if (size === 0) return -28;
      var cwd = FS.cwd();
      var cwdLengthInBytes = lengthBytesUTF8(cwd) + 1;
      if (size < cwdLengthInBytes) return -68;
      stringToUTF8(cwd, buf, size);
      return cwdLengthInBytes;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  
  function ___syscall_getdents64(fd, dirp, count) {
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd)
      stream.getdents ||= FS.readdir(stream.path);
  
      var struct_size = 280;
      var pos = 0;
      var off = FS.llseek(stream, 0, 1);
  
      var startIdx = Math.floor(off / struct_size);
      var endIdx = Math.min(stream.getdents.length, startIdx + Math.floor(count/struct_size))
      for (var idx = startIdx; idx < endIdx; idx++) {
        var id;
        var type;
        var name = stream.getdents[idx];
        if (name === '.') {
          id = stream.node.id;
          type = 4; // DT_DIR
        }
        else if (name === '..') {
          var lookup = FS.lookupPath(stream.path, { parent: true });
          id = lookup.node.id;
          type = 4; // DT_DIR
        }
        else {
          var child;
          try {
            child = FS.lookupNode(stream.node, name);
          } catch (e) {
            // If the entry is not a directory, file, or symlink, nodefs
            // lookupNode will raise EINVAL. Skip these and continue.
            if (e?.errno === 28) {
              continue;
            }
            throw e;
          }
          id = child.id;
          type = FS.isChrdev(child.mode) ? 2 :  // DT_CHR, character device.
                 FS.isDir(child.mode) ? 4 :     // DT_DIR, directory.
                 FS.isLink(child.mode) ? 10 :   // DT_LNK, symbolic link.
                 8;                             // DT_REG, regular file.
        }
        assert(id);
        HEAP64[((dirp + pos)>>3)] = BigInt(id);
        HEAP64[(((dirp + pos)+(8))>>3)] = BigInt((idx + 1) * struct_size);
        HEAP16[(((dirp + pos)+(16))>>1)] = 280;
        HEAP8[(dirp + pos)+(18)] = type;
        stringToUTF8(name, dirp + pos + 19, 256);
        pos += struct_size;
      }
      FS.llseek(stream, idx * struct_size, 0);
      return pos;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  
  function ___syscall_ioctl(fd, op, varargs) {
  SYSCALLS.varargs = varargs;
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd);
      switch (op) {
        case 21509: {
          if (!stream.tty) return -59;
          return 0;
        }
        case 21505: {
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tcgets) {
            var termios = stream.tty.ops.ioctl_tcgets(stream);
            var argp = syscallGetVarargP();
            HEAP32[((argp)>>2)] = termios.c_iflag || 0;
            HEAP32[(((argp)+(4))>>2)] = termios.c_oflag || 0;
            HEAP32[(((argp)+(8))>>2)] = termios.c_cflag || 0;
            HEAP32[(((argp)+(12))>>2)] = termios.c_lflag || 0;
            for (var i = 0; i < 32; i++) {
              HEAP8[(argp + i)+(17)] = termios.c_cc[i] || 0;
            }
            return 0;
          }
          return 0;
        }
        case 21510:
        case 21511:
        case 21512: {
          if (!stream.tty) return -59;
          return 0; // no-op, not actually adjusting terminal settings
        }
        case 21506:
        case 21507:
        case 21508: {
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tcsets) {
            var argp = syscallGetVarargP();
            var c_iflag = HEAP32[((argp)>>2)];
            var c_oflag = HEAP32[(((argp)+(4))>>2)];
            var c_cflag = HEAP32[(((argp)+(8))>>2)];
            var c_lflag = HEAP32[(((argp)+(12))>>2)];
            var c_cc = []
            for (var i = 0; i < 32; i++) {
              c_cc.push(HEAP8[(argp + i)+(17)]);
            }
            return stream.tty.ops.ioctl_tcsets(stream.tty, op, { c_iflag, c_oflag, c_cflag, c_lflag, c_cc });
          }
          return 0; // no-op, not actually adjusting terminal settings
        }
        case 21519: {
          if (!stream.tty) return -59;
          var argp = syscallGetVarargP();
          HEAP32[((argp)>>2)] = 0;
          return 0;
        }
        case 21520: {
          if (!stream.tty) return -59;
          return -28; // not supported
        }
        case 21537:
        case 21531: {
          var argp = syscallGetVarargP();
          return FS.ioctl(stream, op, argp);
        }
        case 21523: {
          // TODO: in theory we should write to the winsize struct that gets
          // passed in, but for now musl doesn't read anything on it
          if (!stream.tty) return -59;
          if (stream.tty.ops.ioctl_tiocgwinsz) {
            var winsize = stream.tty.ops.ioctl_tiocgwinsz(stream.tty);
            var argp = syscallGetVarargP();
            HEAP16[((argp)>>1)] = winsize[0];
            HEAP16[(((argp)+(2))>>1)] = winsize[1];
          }
          return 0;
        }
        case 21524: {
          // TODO: technically, this ioctl call should change the window size.
          // but, since emscripten doesn't have any concept of a terminal window
          // yet, we'll just silently throw it away as we do TIOCGWINSZ
          if (!stream.tty) return -59;
          return 0;
        }
        case 21515: {
          if (!stream.tty) return -59;
          return 0;
        }
        default: return -28; // not supported
      }
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  function ___syscall_lstat64(path, buf) {
  try {
  
      path = SYSCALLS.getStr(path);
      return SYSCALLS.writeStat(buf, FS.lstat(path));
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  function ___syscall_newfstatat(dirfd, path, buf, flags) {
  try {
  
      path = SYSCALLS.getStr(path);
      var nofollow = flags & 256;
      var allowEmpty = flags & 4096;
      flags = flags & (~6400);
      assert(!flags, `unknown flags in __syscall_newfstatat: ${flags}`);
      path = SYSCALLS.calculateAt(dirfd, path, allowEmpty);
      return SYSCALLS.writeStat(buf, nofollow ? FS.lstat(path) : FS.stat(path));
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  
  function ___syscall_openat(dirfd, path, flags, varargs) {
  SYSCALLS.varargs = varargs;
  try {
  
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      var mode = varargs ? syscallGetVarargI() : 0;
      return FS.open(path, flags, mode).fd;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  function ___syscall_rmdir(path) {
  try {
  
      path = SYSCALLS.getStr(path);
      FS.rmdir(path);
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  function ___syscall_stat64(path, buf) {
  try {
  
      path = SYSCALLS.getStr(path);
      return SYSCALLS.writeStat(buf, FS.stat(path));
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  
  var INT53_MAX = 9007199254740992;
  
  var INT53_MIN = -9007199254740992;
  var bigintToI53Checked = (num) => (num < INT53_MIN || num > INT53_MAX) ? NaN : Number(num);
  function ___syscall_truncate64(path, length) {
    length = bigintToI53Checked(length);
  
  
  try {
  
      if (isNaN(length)) return -61;
      path = SYSCALLS.getStr(path);
      FS.truncate(path, length);
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  ;
  }

  function ___syscall_unlinkat(dirfd, path, flags) {
  try {
  
      path = SYSCALLS.getStr(path);
      path = SYSCALLS.calculateAt(dirfd, path);
      if (!flags) {
        FS.unlink(path);
      } else if (flags === 512) {
        FS.rmdir(path);
      } else {
        return -28;
      }
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return -e.errno;
  }
  }

  var __abort_js = () =>
      abort('native code called abort()');

  var __emscripten_throw_longjmp = () => {
      throw Infinity;
    };

  var _emscripten_get_now = () => performance.now();
  
  var _emscripten_date_now = () => Date.now();
  
  var nowIsMonotonic = 1;
  
  var checkWasiClock = (clock_id) => clock_id >= 0 && clock_id <= 3;
  
  function _clock_time_get(clk_id, ignored_precision, ptime) {
    ignored_precision = bigintToI53Checked(ignored_precision);
  
  
      if (!checkWasiClock(clk_id)) {
        return 28;
      }
      var now;
      // all wasi clocks but realtime are monotonic
      if (clk_id === 0) {
        now = _emscripten_date_now();
      } else if (nowIsMonotonic) {
        now = _emscripten_get_now();
      } else {
        return 52;
      }
      // "now" is in ms, and wasi times are in ns.
      var nsec = Math.round(now * 1000 * 1000);
      HEAP64[((ptime)>>3)] = BigInt(nsec);
      return 0;
    ;
  }

  var getHeapMax = () =>
      // Stay one Wasm page short of 4GB: while e.g. Chrome is able to allocate
      // full 4GB Wasm memories, the size will wrap back to 0 bytes in Wasm side
      // for any code that deals with heap sizes, which would require special
      // casing all heap size related code to treat 0 specially.
      2147483648;
  
  var alignMemory = (size, alignment) => {
      assert(alignment, "alignment argument is required");
      return Math.ceil(size / alignment) * alignment;
    };
  
  var growMemory = (size) => {
      var oldHeapSize = wasmMemory.buffer.byteLength;
      var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
      try {
        // round size grow request up to wasm page size (fixed 64KB per spec)
        wasmMemory.grow(pages); // .grow() takes a delta compared to the previous size
        updateMemoryViews();
        return 1 /*success*/;
      } catch(e) {
        err(`growMemory: Attempted to grow heap from ${oldHeapSize} bytes to ${size} bytes, but got error: ${e}`);
      }
      // implicit 0 return to save code size (caller will cast "undefined" into 0
      // anyhow)
    };
  var _emscripten_resize_heap = (requestedSize) => {
      var oldSize = HEAPU8.length;
      // With CAN_ADDRESS_2GB or MEMORY64, pointers are already unsigned.
      requestedSize >>>= 0;
      // With multithreaded builds, races can happen (another thread might increase the size
      // in between), so return a failure, and let the caller retry.
      assert(requestedSize > oldSize);
  
      // Memory resize rules:
      // 1.  Always increase heap size to at least the requested size, rounded up
      //     to next page multiple.
      // 2a. If MEMORY_GROWTH_LINEAR_STEP == -1, excessively resize the heap
      //     geometrically: increase the heap size according to
      //     MEMORY_GROWTH_GEOMETRIC_STEP factor (default +20%), At most
      //     overreserve by MEMORY_GROWTH_GEOMETRIC_CAP bytes (default 96MB).
      // 2b. If MEMORY_GROWTH_LINEAR_STEP != -1, excessively resize the heap
      //     linearly: increase the heap size by at least
      //     MEMORY_GROWTH_LINEAR_STEP bytes.
      // 3.  Max size for the heap is capped at 2048MB-WASM_PAGE_SIZE, or by
      //     MAXIMUM_MEMORY, or by ASAN limit, depending on which is smallest
      // 4.  If we were unable to allocate as much memory, it may be due to
      //     over-eager decision to excessively reserve due to (3) above.
      //     Hence if an allocation fails, cut down on the amount of excess
      //     growth, in an attempt to succeed to perform a smaller allocation.
  
      // A limit is set for how much we can grow. We should not exceed that
      // (the wasm binary specifies it, so if we tried, we'd fail anyhow).
      var maxHeapSize = getHeapMax();
      if (requestedSize > maxHeapSize) {
        err(`Cannot enlarge memory, requested ${requestedSize} bytes, but the limit is ${maxHeapSize} bytes!`);
        return false;
      }
  
      // Loop through potential heap size increases. If we attempt a too eager
      // reservation that fails, cut down on the attempted size and reserve a
      // smaller bump instead. (max 3 times, chosen somewhat arbitrarily)
      for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
        var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown); // ensure geometric growth
        // but limit overreserving (default to capping at +96MB overgrowth at most)
        overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296 );
  
        var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
  
        var replacement = growMemory(newSize);
        if (replacement) {
  
          return true;
        }
      }
      err(`Failed to grow the heap from ${oldSize} bytes to ${newSize} bytes, not enough memory!`);
      return false;
    };

  var ENV = {
  };
  
  var getExecutableName = () => thisProgram || './this.program';
  var getEnvStrings = () => {
      if (!getEnvStrings.strings) {
        // Default values.
        // Browser language detection #8751
        var lang = (globalThis.navigator?.language ?? 'C').replace('-', '_') + '.UTF-8';
        var env = {
          'USER': 'web_user',
          'LOGNAME': 'web_user',
          'PATH': '/',
          'PWD': '/',
          'HOME': '/home/web_user',
          'LANG': lang,
          '_': getExecutableName()
        };
        // Apply the user-provided values, if any.
        for (var x in ENV) {
          // x is a key in ENV; if ENV[x] is undefined, that means it was
          // explicitly set to be so. We allow user code to do that to
          // force variables with default values to remain unset.
          if (ENV[x] === undefined) delete env[x];
          else env[x] = ENV[x];
        }
        var strings = [];
        for (var x in env) {
          strings.push(`${x}=${env[x]}`);
        }
        getEnvStrings.strings = strings;
      }
      return getEnvStrings.strings;
    };
  
  var _environ_get = (__environ, environ_buf) => {
      var bufSize = 0;
      var envp = 0;
      for (var string of getEnvStrings()) {
        var ptr = environ_buf + bufSize;
        HEAPU32[(((__environ)+(envp))>>2)] = ptr;
        bufSize += stringToUTF8(string, ptr, Infinity) + 1;
        envp += 4;
      }
      return 0;
    };

  
  var _environ_sizes_get = (penviron_count, penviron_buf_size) => {
      var strings = getEnvStrings();
      HEAPU32[((penviron_count)>>2)] = strings.length;
      var bufSize = 0;
      for (var string of strings) {
        bufSize += lengthBytesUTF8(string) + 1;
      }
      HEAPU32[((penviron_buf_size)>>2)] = bufSize;
      return 0;
    };

  
  var runtimeKeepaliveCounter = 0;
  var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;
  var _proc_exit = (code) => {
      EXITSTATUS = code;
      if (!keepRuntimeAlive()) {
        Module['onExit']?.(code);
        ABORT = true;
      }
      quit_(code, new ExitStatus(code));
    };
  
  
  /** @param {boolean|number=} implicit */
  var exitJS = (status, implicit) => {
      EXITSTATUS = status;
  
      checkUnflushedContent();
  
      // if exit() was called explicitly, warn the user if the runtime isn't actually being shut down
      if (keepRuntimeAlive() && !implicit) {
        var msg = `program exited (with status: ${status}), but keepRuntimeAlive() is set (counter=${runtimeKeepaliveCounter}) due to an async operation, so halting execution but not exiting the runtime or preventing further async execution (you can use emscripten_force_exit, if you want to force a true shutdown)`;
        readyPromiseReject?.(msg);
        err(msg);
      }
  
      _proc_exit(status);
    };
  var _exit = exitJS;

  function _fd_close(fd) {
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd);
      FS.close(stream);
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return e.errno;
  }
  }

  /** @param {number=} offset */
  var doReadv = (stream, iov, iovcnt, offset) => {
      var ret = 0;
      for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[((iov)>>2)];
        var len = HEAPU32[(((iov)+(4))>>2)];
        iov += 8;
        var curr = FS.read(stream, HEAP8, ptr, len, offset);
        if (curr < 0) return -1;
        ret += curr;
        if (curr < len) break; // nothing more to read
        if (typeof offset != 'undefined') {
          offset += curr;
        }
      }
      return ret;
    };
  
  function _fd_read(fd, iov, iovcnt, pnum) {
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd);
      var num = doReadv(stream, iov, iovcnt);
      HEAPU32[((pnum)>>2)] = num;
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return e.errno;
  }
  }

  
  function _fd_seek(fd, offset, whence, newOffset) {
    offset = bigintToI53Checked(offset);
  
  
  try {
  
      if (isNaN(offset)) return 61;
      var stream = SYSCALLS.getStreamFromFD(fd);
      FS.llseek(stream, offset, whence);
      HEAP64[((newOffset)>>3)] = BigInt(stream.position);
      if (stream.getdents && offset === 0 && whence === 0) stream.getdents = null; // reset readdir state
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return e.errno;
  }
  ;
  }

  /** @param {number=} offset */
  var doWritev = (stream, iov, iovcnt, offset) => {
      var ret = 0;
      for (var i = 0; i < iovcnt; i++) {
        var ptr = HEAPU32[((iov)>>2)];
        var len = HEAPU32[(((iov)+(4))>>2)];
        iov += 8;
        var curr = FS.write(stream, HEAP8, ptr, len, offset);
        if (curr < 0) return -1;
        ret += curr;
        if (curr < len) {
          // No more space to write.
          break;
        }
        if (typeof offset != 'undefined') {
          offset += curr;
        }
      }
      return ret;
    };
  
  function _fd_write(fd, iov, iovcnt, pnum) {
  try {
  
      var stream = SYSCALLS.getStreamFromFD(fd);
      var num = doWritev(stream, iov, iovcnt);
      HEAPU32[((pnum)>>2)] = num;
      return 0;
    } catch (e) {
    if (typeof FS == 'undefined' || !(e.name === 'ErrnoError')) throw e;
    return e.errno;
  }
  }


  var handleException = (e) => {
      // Certain exception types we do not treat as errors since they are used for
      // internal control flow.
      // 1. ExitStatus, which is thrown by exit()
      // 2. "unwind", which is thrown by emscripten_unwind_to_js_event_loop() and others
      //    that wish to return to JS event loop.
      if (e instanceof ExitStatus || e == 'unwind') {
        return EXITSTATUS;
      }
      checkStackCookie();
      if (e instanceof WebAssembly.RuntimeError) {
        if (_emscripten_stack_get_current() <= 0) {
          err('Stack overflow detected.  You can try increasing -sSTACK_SIZE (currently set to 65536)');
        }
      }
      quit_(1, e);
    };

  
  
  var stackAlloc = (sz) => __emscripten_stack_alloc(sz);
  var stringToUTF8OnStack = (str) => {
      var size = lengthBytesUTF8(str) + 1;
      var ret = stackAlloc(size);
      stringToUTF8(str, ret, size);
      return ret;
    };

  var wasmTableMirror = [];
  
  
  var getWasmTableEntry = (funcPtr) => {
      var func = wasmTableMirror[funcPtr];
      if (!func) {
        /** @suppress {checkTypes} */
        wasmTableMirror[funcPtr] = func = wasmTable.get(funcPtr);
      }
      /** @suppress {checkTypes} */
      assert(wasmTable.get(funcPtr) == func, 'JavaScript-side Wasm function table mirror is out of date!');
      return func;
    };



  var FS_createPath = (...args) => FS.createPath(...args);



  var FS_unlink = (...args) => FS.unlink(...args);

  var FS_createLazyFile = (...args) => FS.createLazyFile(...args);

  var FS_createDevice = (...args) => FS.createDevice(...args);



    // Precreate a reverse lookup table from chars
    // "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/" back to
    // bytes to make decoding fast.
    for (var base64ReverseLookup = new Uint8Array(123/*'z'+1*/), i = 25; i >= 0; --i) {
      base64ReverseLookup[48+i] = 52+i; // '0-9'
      base64ReverseLookup[65+i] = i; // 'A-Z'
      base64ReverseLookup[97+i] = 26+i; // 'a-z'
    }
    base64ReverseLookup[43] = 62; // '+'
    base64ReverseLookup[47] = 63; // '/'
  ;

  FS.createPreloadedFile = FS_createPreloadedFile;
  FS.preloadFile = FS_preloadFile;
  FS.staticInit();;
// End JS library code

// include: postlibrary.js
// This file is included after the automatically-generated JS library code
// but before the wasm module is created.

{

  // Begin ATMODULES hooks
  if (Module['noExitRuntime']) noExitRuntime = Module['noExitRuntime'];
if (Module['preloadPlugins']) preloadPlugins = Module['preloadPlugins'];
if (Module['print']) out = Module['print'];
if (Module['printErr']) err = Module['printErr'];
if (Module['wasmBinary']) wasmBinary = Module['wasmBinary'];
  // End ATMODULES hooks

  checkIncomingModuleAPI();

  if (Module['arguments']) arguments_ = Module['arguments'];
  if (Module['thisProgram']) thisProgram = Module['thisProgram'];

  // Assertions on removed incoming Module JS APIs.
  assert(typeof Module['memoryInitializerPrefixURL'] == 'undefined', 'Module.memoryInitializerPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['pthreadMainPrefixURL'] == 'undefined', 'Module.pthreadMainPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['cdInitializerPrefixURL'] == 'undefined', 'Module.cdInitializerPrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['filePackagePrefixURL'] == 'undefined', 'Module.filePackagePrefixURL option was removed, use Module.locateFile instead');
  assert(typeof Module['read'] == 'undefined', 'Module.read option was removed');
  assert(typeof Module['readAsync'] == 'undefined', 'Module.readAsync option was removed (modify readAsync in JS)');
  assert(typeof Module['readBinary'] == 'undefined', 'Module.readBinary option was removed (modify readBinary in JS)');
  assert(typeof Module['setWindowTitle'] == 'undefined', 'Module.setWindowTitle option was removed (modify emscripten_set_window_title in JS)');
  assert(typeof Module['TOTAL_MEMORY'] == 'undefined', 'Module.TOTAL_MEMORY has been renamed Module.INITIAL_MEMORY');
  assert(typeof Module['ENVIRONMENT'] == 'undefined', 'Module.ENVIRONMENT has been deprecated. To force the environment, use the ENVIRONMENT compile-time option (for example, -sENVIRONMENT=web or -sENVIRONMENT=node)');
  assert(typeof Module['STACK_SIZE'] == 'undefined', 'STACK_SIZE can no longer be set at runtime.  Use -sSTACK_SIZE at link time')
  // If memory is defined in wasm, the user can't provide it, or set INITIAL_MEMORY
  assert(typeof Module['wasmMemory'] == 'undefined', 'Use of `wasmMemory` detected.  Use -sIMPORTED_MEMORY to define wasmMemory externally');
  assert(typeof Module['INITIAL_MEMORY'] == 'undefined', 'Detected runtime INITIAL_MEMORY setting.  Use -sIMPORTED_MEMORY to define wasmMemory dynamically');

  if (Module['preInit']) {
    if (typeof Module['preInit'] == 'function') Module['preInit'] = [Module['preInit']];
    while (Module['preInit'].length > 0) {
      Module['preInit'].shift()();
    }
  }
  consumedModuleProp('preInit');
}

// Begin runtime exports
  Module['addRunDependency'] = addRunDependency;
  Module['removeRunDependency'] = removeRunDependency;
  Module['FS_preloadFile'] = FS_preloadFile;
  Module['FS_unlink'] = FS_unlink;
  Module['FS_createPath'] = FS_createPath;
  Module['FS_createDevice'] = FS_createDevice;
  Module['FS'] = FS;
  Module['FS_createDataFile'] = FS_createDataFile;
  Module['FS_createLazyFile'] = FS_createLazyFile;
  var missingLibrarySymbols = [
  'writeI53ToI64',
  'writeI53ToI64Clamped',
  'writeI53ToI64Signaling',
  'writeI53ToU64Clamped',
  'writeI53ToU64Signaling',
  'readI53FromI64',
  'readI53FromU64',
  'convertI32PairToI53',
  'convertI32PairToI53Checked',
  'convertU32PairToI53',
  'getTempRet0',
  'setTempRet0',
  'createNamedFunction',
  'zeroMemory',
  'withStackSave',
  'inetPton4',
  'inetNtop4',
  'inetPton6',
  'inetNtop6',
  'readSockaddr',
  'writeSockaddr',
  'readEmAsmArgs',
  'jstoi_q',
  'autoResumeAudioContext',
  'getDynCaller',
  'dynCall',
  'runtimeKeepalivePush',
  'runtimeKeepalivePop',
  'callUserCallback',
  'maybeExit',
  'asmjsMangle',
  'HandleAllocator',
  'addOnInit',
  'addOnPostCtor',
  'addOnPreMain',
  'addOnExit',
  'STACK_SIZE',
  'STACK_ALIGN',
  'POINTER_SIZE',
  'ASSERTIONS',
  'ccall',
  'cwrap',
  'convertJsFunctionToWasm',
  'getEmptyTableSlot',
  'updateTableMap',
  'getFunctionAddress',
  'addFunction',
  'removeFunction',
  'intArrayToString',
  'AsciiToString',
  'stringToAscii',
  'UTF16ToString',
  'stringToUTF16',
  'lengthBytesUTF16',
  'UTF32ToString',
  'stringToUTF32',
  'lengthBytesUTF32',
  'stringToNewUTF8',
  'writeArrayToMemory',
  'registerKeyEventCallback',
  'maybeCStringToJsString',
  'findEventTarget',
  'getBoundingClientRect',
  'fillMouseEventData',
  'registerMouseEventCallback',
  'registerWheelEventCallback',
  'registerUiEventCallback',
  'registerFocusEventCallback',
  'fillDeviceOrientationEventData',
  'registerDeviceOrientationEventCallback',
  'fillDeviceMotionEventData',
  'registerDeviceMotionEventCallback',
  'screenOrientation',
  'fillOrientationChangeEventData',
  'registerOrientationChangeEventCallback',
  'fillFullscreenChangeEventData',
  'registerFullscreenChangeEventCallback',
  'JSEvents_requestFullscreen',
  'JSEvents_resizeCanvasForFullscreen',
  'registerRestoreOldStyle',
  'hideEverythingExceptGivenElement',
  'restoreHiddenElements',
  'setLetterbox',
  'softFullscreenResizeWebGLRenderTarget',
  'doRequestFullscreen',
  'fillPointerlockChangeEventData',
  'registerPointerlockChangeEventCallback',
  'registerPointerlockErrorEventCallback',
  'requestPointerLock',
  'fillVisibilityChangeEventData',
  'registerVisibilityChangeEventCallback',
  'registerTouchEventCallback',
  'fillGamepadEventData',
  'registerGamepadEventCallback',
  'registerBeforeUnloadEventCallback',
  'fillBatteryEventData',
  'registerBatteryEventCallback',
  'setCanvasElementSize',
  'getCanvasElementSize',
  'jsStackTrace',
  'getCallstack',
  'convertPCtoSourceLocation',
  'wasiRightsToMuslOFlags',
  'wasiOFlagsToMuslOFlags',
  'safeSetTimeout',
  'setImmediateWrapped',
  'safeRequestAnimationFrame',
  'clearImmediateWrapped',
  'registerPostMainLoop',
  'registerPreMainLoop',
  'getPromise',
  'makePromise',
  'idsToPromises',
  'makePromiseCallback',
  'ExceptionInfo',
  'findMatchingCatch',
  'Browser_asyncPrepareDataCounter',
  'isLeapYear',
  'ydayFromDate',
  'arraySum',
  'addDays',
  'getSocketFromFD',
  'getSocketAddress',
  'FS_mkdirTree',
  '_setNetworkCallback',
  'heapObjectForWebGLType',
  'toTypedArrayIndex',
  'webgl_enable_ANGLE_instanced_arrays',
  'webgl_enable_OES_vertex_array_object',
  'webgl_enable_WEBGL_draw_buffers',
  'webgl_enable_WEBGL_multi_draw',
  'webgl_enable_EXT_polygon_offset_clamp',
  'webgl_enable_EXT_clip_control',
  'webgl_enable_WEBGL_polygon_mode',
  'emscriptenWebGLGet',
  'computeUnpackAlignedImageSize',
  'colorChannelsInGlTextureFormat',
  'emscriptenWebGLGetTexPixelData',
  'emscriptenWebGLGetUniform',
  'webglGetUniformLocation',
  'webglPrepareUniformLocationsBeforeFirstUse',
  'webglGetLeftBracePos',
  'emscriptenWebGLGetVertexAttrib',
  '__glGetActiveAttribOrUniform',
  'writeGLArray',
  'registerWebGlEventCallback',
  'runAndAbortIfError',
  'ALLOC_NORMAL',
  'ALLOC_STACK',
  'allocate',
  'writeStringToMemory',
  'writeAsciiToMemory',
  'allocateUTF8',
  'allocateUTF8OnStack',
  'demangle',
  'stackTrace',
  'getNativeTypeSize',
];
missingLibrarySymbols.forEach(missingLibrarySymbol)

  var unexportedSymbols = [
  'run',
  'out',
  'err',
  'callMain',
  'abort',
  'wasmExports',
  'HEAPF32',
  'HEAPF64',
  'HEAP8',
  'HEAPU8',
  'HEAP16',
  'HEAPU16',
  'HEAP32',
  'HEAPU32',
  'HEAP64',
  'HEAPU64',
  'writeStackCookie',
  'checkStackCookie',
  'INT53_MAX',
  'INT53_MIN',
  'bigintToI53Checked',
  'stackSave',
  'stackRestore',
  'stackAlloc',
  'ptrToString',
  'exitJS',
  'getHeapMax',
  'growMemory',
  'ENV',
  'ERRNO_CODES',
  'strError',
  'DNS',
  'Protocols',
  'Sockets',
  'timers',
  'warnOnce',
  'readEmAsmArgsArray',
  'getExecutableName',
  'handleException',
  'keepRuntimeAlive',
  'asyncLoad',
  'alignMemory',
  'mmapAlloc',
  'wasmTable',
  'wasmMemory',
  'getUniqueRunDependency',
  'noExitRuntime',
  'addOnPreRun',
  'addOnPostRun',
  'freeTableIndexes',
  'functionsInTableMap',
  'setValue',
  'getValue',
  'PATH',
  'PATH_FS',
  'UTF8Decoder',
  'UTF8ArrayToString',
  'UTF8ToString',
  'stringToUTF8Array',
  'stringToUTF8',
  'lengthBytesUTF8',
  'intArrayFromString',
  'UTF16Decoder',
  'stringToUTF8OnStack',
  'JSEvents',
  'specialHTMLTargets',
  'findCanvasEventTarget',
  'currentFullscreenStrategy',
  'restoreOldWindowedStyle',
  'UNWIND_CACHE',
  'ExitStatus',
  'getEnvStrings',
  'checkWasiClock',
  'doReadv',
  'doWritev',
  'initRandomFill',
  'randomFill',
  'emSetImmediate',
  'emClearImmediate_deps',
  'emClearImmediate',
  'promiseMap',
  'uncaughtExceptionCount',
  'exceptionLast',
  'exceptionCaught',
  'Browser',
  'requestFullscreen',
  'requestFullScreen',
  'setCanvasSize',
  'getUserMedia',
  'createContext',
  'getPreloadedImageData__data',
  'wget',
  'MONTH_DAYS_REGULAR',
  'MONTH_DAYS_LEAP',
  'MONTH_DAYS_REGULAR_CUMULATIVE',
  'MONTH_DAYS_LEAP_CUMULATIVE',
  'base64Decode',
  'SYSCALLS',
  'preloadPlugins',
  'FS_createPreloadedFile',
  'FS_modeStringToFlags',
  'FS_getMode',
  'FS_stdin_getChar_buffer',
  'FS_stdin_getChar',
  'FS_readFile',
  'FS_root',
  'FS_mounts',
  'FS_devices',
  'FS_streams',
  'FS_nextInode',
  'FS_nameTable',
  'FS_currentPath',
  'FS_initialized',
  'FS_ignorePermissions',
  'FS_filesystems',
  'FS_syncFSRequests',
  'FS_readFiles',
  'FS_lookupPath',
  'FS_getPath',
  'FS_hashName',
  'FS_hashAddNode',
  'FS_hashRemoveNode',
  'FS_lookupNode',
  'FS_createNode',
  'FS_destroyNode',
  'FS_isRoot',
  'FS_isMountpoint',
  'FS_isFile',
  'FS_isDir',
  'FS_isLink',
  'FS_isChrdev',
  'FS_isBlkdev',
  'FS_isFIFO',
  'FS_isSocket',
  'FS_flagsToPermissionString',
  'FS_nodePermissions',
  'FS_mayLookup',
  'FS_mayCreate',
  'FS_mayDelete',
  'FS_mayOpen',
  'FS_checkOpExists',
  'FS_nextfd',
  'FS_getStreamChecked',
  'FS_getStream',
  'FS_createStream',
  'FS_closeStream',
  'FS_dupStream',
  'FS_doSetAttr',
  'FS_chrdev_stream_ops',
  'FS_major',
  'FS_minor',
  'FS_makedev',
  'FS_registerDevice',
  'FS_getDevice',
  'FS_getMounts',
  'FS_syncfs',
  'FS_mount',
  'FS_unmount',
  'FS_lookup',
  'FS_mknod',
  'FS_statfs',
  'FS_statfsStream',
  'FS_statfsNode',
  'FS_create',
  'FS_mkdir',
  'FS_mkdev',
  'FS_symlink',
  'FS_rename',
  'FS_rmdir',
  'FS_readdir',
  'FS_readlink',
  'FS_stat',
  'FS_fstat',
  'FS_lstat',
  'FS_doChmod',
  'FS_chmod',
  'FS_lchmod',
  'FS_fchmod',
  'FS_doChown',
  'FS_chown',
  'FS_lchown',
  'FS_fchown',
  'FS_doTruncate',
  'FS_truncate',
  'FS_ftruncate',
  'FS_utime',
  'FS_open',
  'FS_close',
  'FS_isClosed',
  'FS_llseek',
  'FS_read',
  'FS_write',
  'FS_mmap',
  'FS_msync',
  'FS_ioctl',
  'FS_writeFile',
  'FS_cwd',
  'FS_chdir',
  'FS_createDefaultDirectories',
  'FS_createDefaultDevices',
  'FS_createSpecialDirectories',
  'FS_createStandardStreams',
  'FS_staticInit',
  'FS_init',
  'FS_quit',
  'FS_findObject',
  'FS_analyzePath',
  'FS_createFile',
  'FS_forceLoadFile',
  'FS_absolutePath',
  'FS_createFolder',
  'FS_createLink',
  'FS_joinPath',
  'FS_mmapAlloc',
  'FS_standardizePath',
  'MEMFS',
  'TTY',
  'PIPEFS',
  'SOCKFS',
  'tempFixedLengthArray',
  'miniTempWebGLFloatBuffers',
  'miniTempWebGLIntBuffers',
  'GL',
  'AL',
  'GLUT',
  'EGL',
  'GLEW',
  'IDBStore',
  'SDL',
  'SDL_gfx',
  'print',
  'printErr',
  'jstoi_s',
];
unexportedSymbols.forEach(unexportedRuntimeSymbol);

  // End runtime exports
  // Begin JS library exports
  // End JS library exports

// end include: postlibrary.js

function checkIncomingModuleAPI() {
  ignoredModuleProp('fetchSettings');
}

// Imports from the Wasm binary.
var _main = Module['_main'] = makeInvalidEarlyAccess('_main');
var _fflush = makeInvalidEarlyAccess('_fflush');
var _strerror = makeInvalidEarlyAccess('_strerror');
var _emscripten_stack_get_end = makeInvalidEarlyAccess('_emscripten_stack_get_end');
var _emscripten_stack_get_base = makeInvalidEarlyAccess('_emscripten_stack_get_base');
var _setThrew = makeInvalidEarlyAccess('_setThrew');
var _emscripten_stack_init = makeInvalidEarlyAccess('_emscripten_stack_init');
var _emscripten_stack_get_free = makeInvalidEarlyAccess('_emscripten_stack_get_free');
var __emscripten_stack_restore = makeInvalidEarlyAccess('__emscripten_stack_restore');
var __emscripten_stack_alloc = makeInvalidEarlyAccess('__emscripten_stack_alloc');
var _emscripten_stack_get_current = makeInvalidEarlyAccess('_emscripten_stack_get_current');
var memory = makeInvalidEarlyAccess('memory');
var __indirect_function_table = makeInvalidEarlyAccess('__indirect_function_table');
var wasmMemory = makeInvalidEarlyAccess('wasmMemory');
var wasmTable = makeInvalidEarlyAccess('wasmTable');

function assignWasmExports(wasmExports) {
  assert(typeof wasmExports['__main_argc_argv'] != 'undefined', 'missing Wasm export: __main_argc_argv');
  assert(typeof wasmExports['fflush'] != 'undefined', 'missing Wasm export: fflush');
  assert(typeof wasmExports['strerror'] != 'undefined', 'missing Wasm export: strerror');
  assert(typeof wasmExports['emscripten_stack_get_end'] != 'undefined', 'missing Wasm export: emscripten_stack_get_end');
  assert(typeof wasmExports['emscripten_stack_get_base'] != 'undefined', 'missing Wasm export: emscripten_stack_get_base');
  assert(typeof wasmExports['setThrew'] != 'undefined', 'missing Wasm export: setThrew');
  assert(typeof wasmExports['emscripten_stack_init'] != 'undefined', 'missing Wasm export: emscripten_stack_init');
  assert(typeof wasmExports['emscripten_stack_get_free'] != 'undefined', 'missing Wasm export: emscripten_stack_get_free');
  assert(typeof wasmExports['_emscripten_stack_restore'] != 'undefined', 'missing Wasm export: _emscripten_stack_restore');
  assert(typeof wasmExports['_emscripten_stack_alloc'] != 'undefined', 'missing Wasm export: _emscripten_stack_alloc');
  assert(typeof wasmExports['emscripten_stack_get_current'] != 'undefined', 'missing Wasm export: emscripten_stack_get_current');
  assert(typeof wasmExports['memory'] != 'undefined', 'missing Wasm export: memory');
  assert(typeof wasmExports['__indirect_function_table'] != 'undefined', 'missing Wasm export: __indirect_function_table');
  _main = Module['_main'] = createExportWrapper('__main_argc_argv', 2);
  _fflush = createExportWrapper('fflush', 1);
  _strerror = createExportWrapper('strerror', 1);
  _emscripten_stack_get_end = wasmExports['emscripten_stack_get_end'];
  _emscripten_stack_get_base = wasmExports['emscripten_stack_get_base'];
  _setThrew = createExportWrapper('setThrew', 2);
  _emscripten_stack_init = wasmExports['emscripten_stack_init'];
  _emscripten_stack_get_free = wasmExports['emscripten_stack_get_free'];
  __emscripten_stack_restore = wasmExports['_emscripten_stack_restore'];
  __emscripten_stack_alloc = wasmExports['_emscripten_stack_alloc'];
  _emscripten_stack_get_current = wasmExports['emscripten_stack_get_current'];
  memory = wasmMemory = wasmExports['memory'];
  __indirect_function_table = wasmTable = wasmExports['__indirect_function_table'];
}

var wasmImports = {
  /** @export */
  __syscall_fcntl64: ___syscall_fcntl64,
  /** @export */
  __syscall_fstat64: ___syscall_fstat64,
  /** @export */
  __syscall_getcwd: ___syscall_getcwd,
  /** @export */
  __syscall_getdents64: ___syscall_getdents64,
  /** @export */
  __syscall_ioctl: ___syscall_ioctl,
  /** @export */
  __syscall_lstat64: ___syscall_lstat64,
  /** @export */
  __syscall_newfstatat: ___syscall_newfstatat,
  /** @export */
  __syscall_openat: ___syscall_openat,
  /** @export */
  __syscall_rmdir: ___syscall_rmdir,
  /** @export */
  __syscall_stat64: ___syscall_stat64,
  /** @export */
  __syscall_truncate64: ___syscall_truncate64,
  /** @export */
  __syscall_unlinkat: ___syscall_unlinkat,
  /** @export */
  _abort_js: __abort_js,
  /** @export */
  _emscripten_throw_longjmp: __emscripten_throw_longjmp,
  /** @export */
  clock_time_get: _clock_time_get,
  /** @export */
  emscripten_resize_heap: _emscripten_resize_heap,
  /** @export */
  environ_get: _environ_get,
  /** @export */
  environ_sizes_get: _environ_sizes_get,
  /** @export */
  exit: _exit,
  /** @export */
  fd_close: _fd_close,
  /** @export */
  fd_read: _fd_read,
  /** @export */
  fd_seek: _fd_seek,
  /** @export */
  fd_write: _fd_write,
  /** @export */
  invoke_i,
  /** @export */
  invoke_ii,
  /** @export */
  invoke_iii,
  /** @export */
  invoke_v,
  /** @export */
  invoke_vi,
  /** @export */
  invoke_vii,
  /** @export */
  invoke_viii
};

function invoke_vii(index,a1,a2) {
  var sp = stackSave();
  try {
    getWasmTableEntry(index)(a1,a2);
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_i(index) {
  var sp = stackSave();
  try {
    return getWasmTableEntry(index)();
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_v(index) {
  var sp = stackSave();
  try {
    getWasmTableEntry(index)();
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_vi(index,a1) {
  var sp = stackSave();
  try {
    getWasmTableEntry(index)(a1);
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_ii(index,a1) {
  var sp = stackSave();
  try {
    return getWasmTableEntry(index)(a1);
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_iii(index,a1,a2) {
  var sp = stackSave();
  try {
    return getWasmTableEntry(index)(a1,a2);
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}

function invoke_viii(index,a1,a2,a3) {
  var sp = stackSave();
  try {
    getWasmTableEntry(index)(a1,a2,a3);
  } catch(e) {
    stackRestore(sp);
    if (e !== e+0) throw e;
    _setThrew(1, 0);
  }
}


// include: postamble.js
// === Auto-generated postamble setup entry stuff ===

var calledRun;

function callMain(args = []) {
  assert(runDependencies == 0, 'cannot call main when async dependencies remain! (listen on Module["onRuntimeInitialized"])');
  assert(typeof onPreRuns === 'undefined' || onPreRuns.length == 0, 'cannot call main when preRun functions remain to be called');

  var entryFunction = _main;

  args.unshift(thisProgram);

  var argc = args.length;
  var argv = stackAlloc((argc + 1) * 4);
  var argv_ptr = argv;
  for (var arg of args) {
    HEAPU32[((argv_ptr)>>2)] = stringToUTF8OnStack(arg);
    argv_ptr += 4;
  }
  HEAPU32[((argv_ptr)>>2)] = 0;

  try {

    var ret = entryFunction(argc, argv);

    // if we're not running an evented main loop, it's time to exit
    exitJS(ret, /* implicit = */ true);
    return ret;
  } catch (e) {
    return handleException(e);
  }
}

function stackCheckInit() {
  // This is normally called automatically during __wasm_call_ctors but need to
  // get these values before even running any of the ctors so we call it redundantly
  // here.
  _emscripten_stack_init();
  // TODO(sbc): Move writeStackCookie to native to to avoid this.
  writeStackCookie();
}

function run(args = arguments_) {

  if (runDependencies > 0) {
    dependenciesFulfilled = run;
    return;
  }

  stackCheckInit();

  preRun();

  // a preRun added a dependency, run will be called later
  if (runDependencies > 0) {
    dependenciesFulfilled = run;
    return;
  }

  function doRun() {
    // run may have just been called through dependencies being fulfilled just in this very frame,
    // or while the async setStatus time below was happening
    assert(!calledRun);
    calledRun = true;
    Module['calledRun'] = true;

    if (ABORT) return;

    initRuntime();

    preMain();

    readyPromiseResolve?.(Module);
    Module['onRuntimeInitialized']?.();
    consumedModuleProp('onRuntimeInitialized');

    var noInitialRun = Module['noInitialRun'] || false;
    if (!noInitialRun) callMain(args);

    postRun();
  }

  if (Module['setStatus']) {
    Module['setStatus']('Running...');
    setTimeout(() => {
      setTimeout(() => Module['setStatus'](''), 1);
      doRun();
    }, 1);
  } else
  {
    doRun();
  }
  checkStackCookie();
}

function checkUnflushedContent() {
  // Compiler settings do not allow exiting the runtime, so flushing
  // the streams is not possible. but in ASSERTIONS mode we check
  // if there was something to flush, and if so tell the user they
  // should request that the runtime be exitable.
  // Normally we would not even include flush() at all, but in ASSERTIONS
  // builds we do so just for this check, and here we see if there is any
  // content to flush, that is, we check if there would have been
  // something a non-ASSERTIONS build would have not seen.
  // How we flush the streams depends on whether we are in SYSCALLS_REQUIRE_FILESYSTEM=0
  // mode (which has its own special function for this; otherwise, all
  // the code is inside libc)
  var oldOut = out;
  var oldErr = err;
  var has = false;
  out = err = (x) => {
    has = true;
  }
  try { // it doesn't matter if it fails
    _fflush(0);
    // also flush in the JS FS layer
    for (var name of ['stdout', 'stderr']) {
      var info = FS.analyzePath('/dev/' + name);
      if (!info) return;
      var stream = info.object;
      var rdev = stream.rdev;
      var tty = TTY.ttys[rdev];
      if (tty?.output?.length) {
        has = true;
      }
    }
  } catch(e) {}
  out = oldOut;
  err = oldErr;
  if (has) {
    warnOnce('stdio streams had content in them that was not flushed. you should set EXIT_RUNTIME to 1 (see the Emscripten FAQ), or make sure to emit a newline when you printf etc.');
  }
}

var wasmExports;

// In modularize mode the generated code is within a factory function so we
// can use await here (since it's not top-level-await).
wasmExports = await (createWasm());

run();

// end include: postamble.js

// include: postamble_modularize.js
// In MODULARIZE mode we wrap the generated code in a factory function
// and return either the Module itself, or a promise of the module.
//
// We assign to the `moduleRtn` global here and configure closure to see
// this as and extern so it won't get minified.

if (runtimeInitialized)  {
  moduleRtn = Module;
} else {
  // Set up the promise that indicates the Module is initialized
  moduleRtn = new Promise((resolve, reject) => {
    readyPromiseResolve = resolve;
    readyPromiseReject = reject;
  });
}

// Assertion for attempting to access module properties on the incoming
// moduleArg.  In the past we used this object as the prototype of the module
// and assigned properties to it, but now we return a distinct object.  This
// keeps the instance private until it is ready (i.e the promise has been
// resolved).
for (const prop of Object.keys(Module)) {
  if (!(prop in moduleArg)) {
    Object.defineProperty(moduleArg, prop, {
      configurable: true,
      get() {
        abort(`Access to module property ('${prop}') is no longer possible via the module constructor argument; Instead, use the result of the module constructor.`)
      }
    });
  }
}
// end include: postamble_modularize.js



    return moduleRtn;
  };
})();

// Export using a UMD style export, or ES6 exports if selected
if (typeof exports === 'object' && typeof module === 'object') {
  module.exports = Module;
  // This default export looks redundant, but it allows TS to import this
  // commonjs style module.
  module.exports.default = Module;
} else if (typeof define === 'function' && define['amd'])
  define([], () => Module);

