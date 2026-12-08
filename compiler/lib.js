// shared library target (`porf shared`): the entry module's exported functions become a C interface
//
// - modules.js picks the exports and their signatures (signatureOf), and keeps them alive in a global table
// - render.js emits the C side (libShim) in place of main()
// - index.js writes the header and manifest (libHeader, libManifest) next to the library
import { TYPES } from './types.js';

export const ABI_VERSION = 1;

// global holding an array of the exported function values, in export order
export const TABLE_GLOBAL = '#lib_exports';

// porffor type -> its C parameter(s) and return type
const ABI = {
  number: { c: 'double', ts: 'number' },
  i32: { c: 'int32_t', ts: 'i32' },
  u32: { c: 'uint32_t', ts: 'u32' },
  boolean: { c: 'uint8_t', ts: 'boolean' },
  string: { c: 'const char*', ts: 'string' },
  void: { c: 'void', ts: 'void' }
};

const ANNOTATED = {
  TSNumberKeyword: 'number', TSBooleanKeyword: 'boolean', TSStringKeyword: 'string',
  TSVoidKeyword: 'void', TSUndefinedKeyword: 'void'
};
const ALIASED = { i32: 'i32', u32: 'u32', f64: 'number', number: 'number', boolean: 'boolean', string: 'string' };

const fail = msg => { throw new SyntaxError(`porffor: ${msg}`); };

const abiOf = (annotation, what, result = false) => {
  let a = annotation;
  while (a && (a.type === 'TSTypeAnnotation' || a.type === 'TSParenthesizedType')) a = a.typeAnnotation;
  const type = ANNOTATED[a?.type] ?? (a?.type === 'TSTypeReference' && !a.typeParameters ? ALIASED[a.typeName?.name] : null);
  if (!type || (type === 'void' && !result)) fail(`${what} is not a type shared libraries can pass yet (supported: number, i32, u32, boolean, string${result ? ', void' : ''})`);
  return type;
};

// an unannotated function returns a number, unless nothing in it returns a value
const returnsValue = node => {
  if (!node || typeof node !== 'object') return false;
  if (Array.isArray(node)) return node.some(returnsValue);
  if (node.type === 'ReturnStatement') return node.argument != null;
  if (/^(Function|Arrow|Class)/.test(node.type)) return false;
  for (const key in node) if (key[0] !== '_' && key !== 'start' && key !== 'end' && returnsValue(node[key])) return true;
  return false;
};

const C_IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

// the C signature of an exported function node: { params: [{ name, type }], returns }
export const signatureOf = (fn, name) => {
  const where = `export '${name}'`;
  if (fn.async) fail(`${where} is async, which shared libraries cannot export yet`);
  if (fn.generator) fail(`${where} is a generator, which shared libraries cannot export`);

  const taken = new Set();
  const params = fn.params.map((p, i) => {
    const id = p.type === 'AssignmentPattern' ? p.left : p;
    if (id.type !== 'Identifier') fail(`${where} has a rest or destructured parameter, use plain parameters`);
    let pname = C_IDENT.test(id.name) ? id.name : `arg${i}`;
    while (taken.has(pname) || pname === 'out_len') pname += '_';
    taken.add(pname);
    return { name: pname, type: id.typeAnnotation ? abiOf(id.typeAnnotation, `the type of parameter '${id.name}' of export '${name}'`) : 'number' };
  });

  const returns = fn.returnType ? abiOf(fn.returnType, `the return type of export '${name}'`, true) :
    fn.expression || fn.body?.type !== 'BlockStatement' || returnsValue(fn.body) ? 'number' : 'void';
  return { params, returns };
};

export const checkExportName = (name, prefix) => {
  if (name === 'default') fail(`the default export cannot be a C symbol, export it by name: export { fn as name }`);
  if (!C_IDENT.test(name)) fail(`export '${name}' is not a valid C symbol name, rename it with: export { fn as valid_name }`);
  if (name.startsWith('porf_lib_')) fail(`export '${name}' uses the porf_lib_ prefix reserved for the library interface`);
  if (prefix && !C_IDENT.test(prefix)) fail(`--lib-prefix '${prefix}' is not a valid C identifier prefix`);
};

export const libPrefix = () => {
  const p = Prefs.libPrefix;
  return typeof p === 'string' ? p : '';
};

const cParams = e => {
  const out = e.params.flatMap(p => p.type === 'string' ? [ `const char* ${p.name}`, `int32_t ${p.name}_len` ] : [ `${ABI[p.type].c} ${p.name}` ]);
  if (e.returns === 'string') out.push('int32_t* out_len');
  return out.join(', ') || 'void';
};
const cReturn = e => ABI[e.returns].c;

const CONTROL = [
  { name: 'porf_lib_init', ret: 'int32_t', params: 'void', doc: 'starts the runtime and runs the module top level, 0 on success (otherwise see porf_lib_last_error). Every export does this on first use.' },
  { name: 'porf_lib_run_jobs', ret: 'void', params: 'void', doc: 'runs pending promise jobs' },
  { name: 'porf_lib_last_error', ret: 'const char*', params: 'void', doc: 'message of the last failed call on this thread, NULL if it succeeded' },
  { name: 'porf_lib_abi_version', ret: 'uint32_t', params: 'void', doc: 'version of this interface' }
];

export const libHeader = (exports, { library, prefix = '' }) => {
  const guard = `PORF_LIB_${library.replace(/\.[^.]*$/, '').replace(/[^A-Za-z0-9]/g, '_').toUpperCase()}_H`;
  return `// generated by porffor ${globalThis.version ?? ''}
#ifndef ${guard}
#define ${guard}
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

// calls are serialized (one runtime per process) and may come from any thread.
// strings are utf-8, results are valid until the next call on the same thread.
// a failed call returns zero/NULL and sets porf_lib_last_error.
${CONTROL.map(x => `// ${x.doc}\n${x.ret} ${prefix}${x.name}(${x.params});`).join('\n')}

${exports.map(e => `${cReturn(e)} ${prefix}${e.name}(${cParams(e)});`).join('\n')}

#ifdef __cplusplus
}
#endif
#endif
`;
};

export const libManifest = (exports, { library, prefix = '' }) => JSON.stringify({
  abi: ABI_VERSION,
  library,
  prefix,
  control: CONTROL.map(x => ({ symbol: prefix + x.name, returns: x.ret, params: x.params === 'void' ? [] : [ x.params ] })),
  exports: exports.map(e => ({
    name: e.name,
    symbol: prefix + e.name,
    params: e.params.map(p => ({ name: p.name, type: ABI[p.type].ts })),
    returns: ABI[e.returns].ts,
    // the C parameters a binding passes, strings are (utf-8 pointer, byte length) and string results take a trailing int32_t* length
    native: { returns: cReturn(e), params: cParams(e) === 'void' ? '' : cParams(e) }
  }))
}, null, 2) + '\n';

// C side: control functions and a typed shim per export. `table` is the C name of the global holding the exported functions,
// `toStr` / `runJobs` the C names of ToString and the promise job runner when linked
export const libShim = ({ exports, prefix, table, toStr, runJobs }) => {
  const T = TYPES;
  const api = (ret, internal, symbol, params) => `PORF_LIB_API ${ret} ${internal}(${params}) __asm__("${symbol}");\n`;

  const convertArg = p => p.type === 'string' ? `porf_lib_str_new(${p.name}, ${p.name}_len)` :
    p.type === 'boolean' ? `porf_box(${p.name} ? 1.0 : 0.0, ${T.boolean})` : `porf_box_num((f64)${p.name})`;

  const failValue = e => e.returns === 'string' ? 'NULL' : e.returns === 'void' ? '' : e.returns === 'number' ? '(double)NAN' : '0';

  const shim = (e, i) => {
    const fv = failValue(e);
    const failReturn = e.returns === 'string' ? `if (out_len) *out_len = 0; PORF_LIB_END; return NULL;` : `PORF_LIB_END; return${fv ? ' ' + fv : ''};`;
    const n = e.params.length;
    let body = '';
    let result = '';
    switch (e.returns) {
      case 'void': break;
      case 'number': case 'i32': case 'u32':
        body = `if (r.type != ${T.number}) { porf_lib_bad_return(${JSON.stringify(e.name)}, "${e.returns === 'number' ? 'number' : e.returns}", r.type); ${failReturn} }\n`;
        result = e.returns === 'number' ? 'r.val' : e.returns === 'i32' ? 'porf_lib_to_i32(r.val)' : '(uint32_t)porf_lib_to_i32(r.val)';
        break;
      case 'boolean':
        body = `if (r.type != ${T.boolean}) { porf_lib_bad_return(${JSON.stringify(e.name)}, "boolean", r.type); ${failReturn} }\n`;
        result = '(uint8_t)(r.val != 0.0)';
        break;
      case 'string':
        body = `if (r.type == ${T.__porffor_rope}) r = porf_rope_flat(r);\n  if (r.type != ${T.string} && r.type != ${T.bytestring}) { porf_lib_bad_return(${JSON.stringify(e.name)}, "string", r.type); ${failReturn} }\n`;
        result = 'porf_lib_str_out(r, out_len)';
        break;
    }
    return `${api(cReturn(e), `porf_lib_export_${i}`, prefix + e.name, cParams(e))}${cReturn(e)} porf_lib_export_${i}(${cParams(e)}) {
  PORF_LIB_BEGIN(${fv})
  jsbits argv[${n || 1}];
${e.params.map((p, k) => `  argv[${k}] = porf_pack(${convertArg(p)});`).join('\n')}
  jsval r = JV_UNDEFINED;
  if (!porf_lib_call(${i}u, ${n}, argv, &r)) { ${failReturn} }
  ${body}${e.returns === 'void' ? '  PORF_LIB_END;\n  return;' : `  ${cReturn(e)} out = ${result};\n  PORF_LIB_END;\n  return out;`}
}
`;
  };

  return `
// ---- shared library interface ----
#include <pthread.h>
#define PORF_LIB_API __attribute__((visibility("default"), used))

static pthread_mutex_t porf_lib_mutex;
static pthread_once_t porf_lib_once = PTHREAD_ONCE_INIT;
static i32 porf_lib_depth = 0;
// 0 not started, 1 ready, 2 failed
static i32 porf_lib_state = 0;

static void porf_lib_mutex_setup(void) {
  pthread_mutexattr_t attr;
  pthread_mutexattr_init(&attr);
  pthread_mutexattr_settype(&attr, PTHREAD_MUTEX_RECURSIVE);
  pthread_mutex_init(&porf_lib_mutex, &attr);
  pthread_mutexattr_destroy(&attr);
}

// errors and string results are per thread, a call's lock is released before its caller reads them
static __thread char* porf_lib_err = NULL;
static __thread size_t porf_lib_err_cap = 0;
static __thread int porf_lib_err_set = 0;
static __thread char* porf_lib_out = NULL;
static __thread size_t porf_lib_out_cap = 0;

static void porf_lib_fail(const char* msg, size_t n) {
  if (n + 1 > porf_lib_err_cap) {
    porf_lib_err_cap = n + 64;
    porf_lib_err = (char*)realloc(porf_lib_err, porf_lib_err_cap);
    if (!porf_lib_err) abort();
  }
  memcpy(porf_lib_err, msg, n);
  porf_lib_err[n] = 0;
  porf_lib_err_set = 1;
}

static const char* porf_lib_type_name(i32 t) {
  switch (t) {
    case ${T.undefined}: return "undefined";
    case ${T.number}: return "number";
    case ${T.boolean}: return "boolean";
    case ${T.string}: case ${T.bytestring}: return "string";
    case ${T.bigint}: return "bigint";
    case ${T.symbol}: return "symbol";
    case ${T.function}: return "function";
  }
  return "object";
}

static void porf_lib_bad_return(const char* name, const char* want, i32 got) {
  char msg[256];
  const int n = snprintf(msg, sizeof(msg), "%s returned %s, expected %s", name, porf_lib_type_name(got), want);
  porf_lib_fail(msg, n > 0 ? (size_t)n : 0);
}

// ToInt32
static int32_t porf_lib_to_i32(double d) {
  if (!(d == d) || d == INFINITY || d == -INFINITY) return 0;
  return (int32_t)(uint32_t)(uint64_t)(int64_t)fmod(trunc(d), 4294967296.0);
}

// utf-8 size of a js string
static size_t porf_lib_utf8_size(jsval v) {
  const u32 p = (u32)v.val, n = *(u32*)(MEM + p);
  const u8* b = MEM + p + 4;
  size_t len = 0;
  if (v.type == ${T.bytestring}) {
    for (u32 i = 0; i < n; i++) len += b[i] < 0x80 ? 1 : 2;
    return len;
  }
  const u16* w = (const u16*)b;
  for (u32 i = 0; i < n; i++) {
    const u32 c = w[i];
    if (c < 0x80) len += 1;
    else if (c < 0x800) len += 2;
    else if (c >= 0xd800 && c < 0xdc00 && i + 1 < n && (w[i + 1] & 0xfc00) == 0xdc00) { len += 4; i++; }
    else len += 3;
  }
  return len;
}

// js string as utf-8 into out (porf_lib_utf8_size bytes), lone surrogates become U+FFFD
static void porf_lib_utf8_write(jsval v, u8* out) {
  const u32 p = (u32)v.val, n = *(u32*)(MEM + p);
  const u8* b = MEM + p + 4;
  const u16* w = (const u16*)b;
  const int narrow = v.type == ${T.bytestring};
  for (u32 i = 0; i < n; i++) {
    u32 c = narrow ? b[i] : w[i];
    if (c >= 0xd800 && c < 0xe000 && !narrow) {
      if (c < 0xdc00 && i + 1 < n && (w[i + 1] & 0xfc00) == 0xdc00) { c = 0x10000 + ((c - 0xd800) << 10) + (w[i + 1] - 0xdc00); i++; }
      else c = 0xfffd;
    }
    if (c < 0x80) *out++ = (u8)c;
    else if (c < 0x800) { *out++ = (u8)(0xc0 | c >> 6); *out++ = (u8)(0x80 | (c & 0x3f)); }
    else if (c < 0x10000) { *out++ = (u8)(0xe0 | c >> 12); *out++ = (u8)(0x80 | (c >> 6 & 0x3f)); *out++ = (u8)(0x80 | (c & 0x3f)); }
    else { *out++ = (u8)(0xf0 | c >> 18); *out++ = (u8)(0x80 | (c >> 12 & 0x3f)); *out++ = (u8)(0x80 | (c >> 6 & 0x3f)); *out++ = (u8)(0x80 | (c & 0x3f)); }
  }
}

// a js string as nul-terminated utf-8 in this thread's result buffer
static const char* porf_lib_str_out(jsval v, int32_t* out_len) {
  const size_t n = porf_lib_utf8_size(v);
  if (n + 1 > porf_lib_out_cap) {
    porf_lib_out_cap = n + 256;
    porf_lib_out = (char*)realloc(porf_lib_out, porf_lib_out_cap);
    if (!porf_lib_out) abort();
  }
  porf_lib_utf8_write(v, (u8*)porf_lib_out);
  porf_lib_out[n] = 0;
  if (out_len) *out_len = (int32_t)n;
  return porf_lib_out;
}

// next code point of utf-8, invalid sequences become U+FFFD
static u32 porf_lib_utf8_next(const u8* s, size_t len, size_t* i) {
  const u8 b = s[(*i)++];
  if (b < 0x80) return b;
  const i32 n = b >= 0xf0 ? 3 : b >= 0xe0 ? 2 : b >= 0xc2 ? 1 : 0;
  if (n == 0 || b > 0xf4) return 0xfffd;
  const u8 lo = b == 0xe0 ? 0xa0 : b == 0xf0 ? 0x90 : 0x80;
  const u8 hi = b == 0xed ? 0x9f : b == 0xf4 ? 0x8f : 0xbf;
  u32 c = b & (0x3f >> n);
  for (i32 k = 0; k < n; k++) {
    if (*i >= len || s[*i] < (k == 0 ? lo : 0x80) || s[*i] > (k == 0 ? hi : 0xbf)) return 0xfffd;
    c = c << 6 | (s[(*i)++] & 0x3f);
  }
  return c;
}

// utf-8 bytes (len < 0: nul-terminated) as a js string, a bytestring when ascii
static jsval porf_lib_str_new(const char* buf, int32_t len) {
  if (!buf) len = 0;
    else if (len < 0) len = (int32_t)strlen(buf);
  const u8* s = (const u8*)buf;
  size_t units = 0;
  int ascii = 1;
  for (size_t i = 0; i < (size_t)len;) {
    if (s[i] >= 0x80) ascii = 0;
    units += porf_lib_utf8_next(s, (size_t)len, &i) > 0xffff ? 2 : 1;
  }
  if (ascii) {
    const u32 p = porf_alloc(4 + (u32)len, ${T.bytestring});
    *(u32*)(MEM + p) = (u32)len;
    if (len) memcpy(MEM + p + 4, s, (size_t)len);
    return porf_box((f64)p, ${T.bytestring});
  }
  const u32 p = porf_alloc(4 + (u32)units * 2, ${T.string});
  *(u32*)(MEM + p) = (u32)units;
  u16* d = (u16*)(MEM + p + 4);
  for (size_t i = 0; i < (size_t)len;) {
    u32 c = porf_lib_utf8_next(s, (size_t)len, &i);
    if (c > 0xffff) {
      c -= 0x10000;
      *d++ = (u16)(0xd800 | c >> 10);
      *d++ = (u16)(0xdc00 | (c & 0x3ff));
    } else *d++ = (u16)c;
  }
  return porf_box((f64)p, ${T.string});
}

// the exception being thrown as a message
static void porf_lib_capture_exception(void) {
  ${toStr ? `const jsval ex = porf_exception;
  const i32 d = porf_try_depth++;
  if (_setjmp(porf_try_ensure()[d]) == 0) {
    jsval s = ${toStr}(ex);
    if (s.type == ${T.__porffor_rope}) s = porf_rope_flat(s);
    porf_try_depth = d;
    if (s.type == ${T.string} || s.type == ${T.bytestring}) {
      const size_t n = porf_lib_utf8_size(s);
      u8* tmp = (u8*)malloc(n + 1);
      if (!tmp) abort();
      porf_lib_utf8_write(s, tmp);
      porf_lib_fail((const char*)tmp, n);
      free(tmp);
      return;
    }
  } else porf_try_depth = d;` : ''}
  porf_lib_fail("uncaught exception", 18);
}

// starts the runtime and runs the module top level once
static int porf_lib_boot(void) {
  if (porf_lib_state == 1) return 1;
  if (porf_lib_state == 2) {
    porf_lib_fail("library failed to initialize", 28);
    return 0;
  }
  static char arg0[] = "porf-lib";
  static char* argv[] = { arg0, NULL };
  porf_lib_state = 2;
  porf_init(1, argv);
  const i32 d = porf_try_depth++;
  if (_setjmp(porf_try_ensure()[d]) == 0) {
    porf_start();
    porf_try_depth = d;
    porf_lib_state = 1;
    return 1;
  }
  porf_try_depth = d;
  porf_lib_capture_exception();
  return 0;
}

// holds the lock for a call, and anchors the gc's stack scan at the outermost one: nested ones keep the outer anchor
#define PORF_LIB_BEGIN(fail) \\
  pthread_once(&porf_lib_once, porf_lib_mutex_setup); \\
  pthread_mutex_lock(&porf_lib_mutex); \\
  porf_lib_err_set = 0; \\
  if (porf_lib_depth++ == 0) { \\
    porf_c_stack_top = (char*)__builtin_frame_address(0) + 256; \\
    porf_gc_stack_lo = UINTPTR_MAX; \\
  } \\
  if (!porf_lib_boot()) { PORF_LIB_END; return fail; }
#define PORF_LIB_END do { porf_lib_depth--; pthread_mutex_unlock(&porf_lib_mutex); } while (0)

// calls export idx, 0 and the error set when it throws
static int porf_lib_call(u32 idx, i32 argc, jsbits* argv, jsval* out) {
  const jsval fn = porf_arr_get((u32)${table}.val, idx);
  const i32 d = porf_try_depth++;
  if (_setjmp(porf_try_ensure()[d]) == 0) {
    *out = porf_call_dynamic(fn, JV_UNDEFINED, JV_UNDEFINED, argc, argv);
    porf_try_depth = d;
    return 1;
  }
  porf_try_depth = d;
  porf_lib_capture_exception();
  return 0;
}

${api('int32_t', 'porf_lib_c_init', `${prefix}porf_lib_init`, 'void')}int32_t porf_lib_c_init(void) {
  PORF_LIB_BEGIN(1)
  PORF_LIB_END;
  return 0;
}

${api('void', 'porf_lib_c_run_jobs', `${prefix}porf_lib_run_jobs`, 'void')}void porf_lib_c_run_jobs(void) {
  PORF_LIB_BEGIN()
${runJobs ? `  const i32 d = porf_try_depth++;
  if (_setjmp(porf_try_ensure()[d]) == 0) {
    (void)${runJobs}();
    porf_try_depth = d;
  } else {
    porf_try_depth = d;
    porf_lib_capture_exception();
  }` : '  // no promises in this library'}
  PORF_LIB_END;
}

${api('const char*', 'porf_lib_c_last_error', `${prefix}porf_lib_last_error`, 'void')}const char* porf_lib_c_last_error(void) {
  return porf_lib_err_set ? porf_lib_err : NULL;
}

${api('uint32_t', 'porf_lib_c_abi_version', `${prefix}porf_lib_abi_version`, 'void')}uint32_t porf_lib_c_abi_version(void) {
  return ${ABI_VERSION}u;
}

${exports.map(shim).join('\n')}`;
};
