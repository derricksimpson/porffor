using Net11;

Console.WriteLine($"add(2, 3)     = {MyLib.Add(2, 3)}");
Console.WriteLine($"fib(30)       = {MyLib.Fib(30)}");
Console.WriteLine($"greet(\"net\")  = {MyLib.Greet("\u2764 .NET 11")}");
Console.WriteLine($"next() x3     = {MyLib.Next()}, {MyLib.Next()}, {MyLib.Next()}");

// a JS throw arrives as a normal .NET exception
try
{
  MyLib.Boom("kaboom");
}
catch (PorfforException e)
{
  Console.WriteLine($"boom          -> caught: {e.Message}");
}

// calls are serialized by the library, so any thread may use it
var total = Enumerable.Range(0, 4).AsParallel().Sum(_ => MyLib.Fib(20));
Console.WriteLine($"4 threads     = {total}");
