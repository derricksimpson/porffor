using System.Runtime.InteropServices;
using System.Text;

namespace Net11;

// raw p/invokes, one per symbol in native/libmylib.h
internal static unsafe partial class Native
{
  // resolves to libmylib.so next to the executable
  private const string Lib = "mylib";

  [LibraryImport(Lib, EntryPoint = "add")]
  internal static partial double Add(double a, double b);

  [LibraryImport(Lib, EntryPoint = "fib")]
  internal static partial int Fib(int n);

  [LibraryImport(Lib, EntryPoint = "greet")]
  internal static partial byte* Greet(byte* name, int nameLen, int* outLen);

  [LibraryImport(Lib, EntryPoint = "boom")]
  internal static partial double Boom(byte* message, int messageLen);

  [LibraryImport(Lib, EntryPoint = "next")]
  internal static partial double Next();

  // null when the last call on this thread succeeded
  [LibraryImport(Lib, EntryPoint = "porf_lib_last_error")]
  internal static partial byte* LastError();
}

public sealed class PorfforException(string message) : Exception(message);

// the friendly surface: plain .NET types, JS errors become exceptions
public static unsafe class MyLib
{
  public static double Add(double a, double b) => Checked(Native.Add(a, b));

  public static int Fib(int n) => Checked(Native.Fib(n));

  public static double Next() => Checked(Native.Next());

  public static string Greet(string name)
  {
    var bytes = Utf8(name);
    fixed (byte* p = bytes)
    {
      int length;
      var result = Native.Greet(p, bytes.Length - 1, &length);
      ThrowIfFailed();
      // the library owns the buffer and reuses it on the next call, so copy it out now
      return Encoding.UTF8.GetString(result, length);
    }
  }

  public static double Boom(string message)
  {
    var bytes = Utf8(message);
    fixed (byte* p = bytes)
    {
      return Checked(Native.Boom(p, bytes.Length - 1));
    }
  }

  // utf-8 plus one spare byte so the pointer is never null, even for ""
  private static byte[] Utf8(string s)
  {
    var bytes = new byte[Encoding.UTF8.GetByteCount(s) + 1];
    Encoding.UTF8.GetBytes(s, bytes);
    return bytes;
  }

  private static T Checked<T>(T value)
  {
    ThrowIfFailed();
    return value;
  }

  private static void ThrowIfFailed()
  {
    var error = Native.LastError();
    if (error != null)
    {
      throw new PorfforException(Marshal.PtrToStringUTF8((nint)error) ?? "unknown error");
    }
  }
}
