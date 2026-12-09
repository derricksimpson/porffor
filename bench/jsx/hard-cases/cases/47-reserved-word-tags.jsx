// intrinsic tags whose names are JS keywords or look like identifiers with special meaning, plus member-expression oddities
const N = 200;

const view = i => (
  <div>
    <class>cls</class>
    <function>fn</function>
    <default>dflt</default>
    <new>nw</new>
    <delete>del</delete>
    <typeof>tof</typeof>
    <await>aw</await>
    <yield>yd</yield>
    <enum>en</enum>
    <import>imp</import>
    <null>nul</null>
    <true>tru</true>
    <undefined>und</undefined>
    <let>lt</let>
    <static>st</static>
    <of>of</of>
    <async>as</async>
    <get>g</get>
    <constructor>ctor</constructor>
    <toString>ts</toString>
    <a-b-c-d>hyphens</a-b-c-d>
    <a1>digits</a1>
    <x-1>digit-after-hyphen</x-1>
    <h1 class="x" for="y">attrs</h1>
  </div>
);
