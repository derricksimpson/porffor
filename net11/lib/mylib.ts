// the library: every export below becomes a C symbol in libmylib.so
// build: ../build.sh

export function add(a: number, b: number): number {
  return a + b;
}

export function fib(n: i32): i32 {
  return n < 2 ? n : fib(n - 1) + fib(n - 2);
}

export function greet(name: string): string {
  return 'Hello, ' + name + '!';
}

// throwing is fine: the host sees an error message instead of a crash
export function boom(message: string): number {
  throw new Error(message);
}

// module state lives for as long as the library stays loaded
let count = 0;
export function next(): number {
  return ++count;
}
