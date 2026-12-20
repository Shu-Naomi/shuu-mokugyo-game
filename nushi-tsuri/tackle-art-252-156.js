// Hand-drawn 24×24 sprites shared by the shop, tackle menus and bag.
// Integer-aligned paths preserve crisp pixels at every UI scale. Fine highlights,
// segmented markings and material shadows are painted individually, not filtered.
(function (root, factory) {
  const art = factory();
  if (typeof module === "object" && module.exports) module.exports = art;
  if (root) root.ShuTackleArt = art;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const sprites = {
    worm: [
      ["#342b35","M16 1h3v2h2v3h-2v2h-3v3h-3v3h-3v2H7v3H4v-2H2v-4h3v-3h3v-2h3V8h3V5h2z"],
      ["#8e4a55","M16 3h3v3h-2v3h-3v3h-3v2H8v3H5v-3h3v-3h3v-3h3V7h2z"],
      ["#e08a72","M16 4h2v2h-2v3h-3v3h-3v2H7v3H5v-2h3v-3h3v-3h3V7h2z"],
      ["#f6bf8a","M16 4h1v2h-1v2h-2V7h2zM11 10h2v1h-2zM8 13h2v1H8z"],
      ["#5a3546","M17 7h2v1h-2zM13 12h2v1h-2zM9 15h2v1H9zM5 18h2v1H5z"],
      ["#b65f65","M15 4h1v2h-1zM12 8h1v2h-1zM9 11h1v2H9zM6 14h1v2H6zM4 16h1v1H4z"],
      ["#713e50","M18 3h1v2h-1zM16 8h1v1h-1zM13 11h1v1h-1zM10 14h1v1h-1zM7 17h1v1H7z"],
      ["#facf9f","M16 3h2v1h-2zM14 7h1v1h-1zM11 10h1v1h-1zM8 13h1v1H8zM5 15h1v1H5z"],
      ["#cc7270","M15 6h2v1h-2zM12 9h2v1h-2zM9 12h2v1H9zM6 15h2v1H6z"],
      ["#f5aa88","M16 5h1v1h-1zM13 8h1v1h-1zM10 11h1v1h-1zM7 14h1v1H7z"],
    ],
    corn: [
      ["#423a2c","M9 2h6v2h3v13h-2v3H8v-3H6V4h3z"],
      ["#2d704e","M7 11h2v5h2v5H8v-3H6v-5H4v-3h3zM16 10h3v-2h2v6h-2v4h-3z"],
      ["#df972d","M9 4h7v13H9z"],
      ["#ffe082","M10 5h2v2h-2zM13 5h2v2h-2zM10 8h2v2h-2zM13 8h2v2h-2zM10 11h2v2h-2zM13 11h2v2h-2zM10 14h2v2h-2zM13 14h2v2h-2z"],
      ["#f3b33c","M12 7h1v1h-1zM12 10h1v1h-1zM12 13h1v1h-1zM10 17h5v1h-5z"],
      ["#7db759","M7 12h1v4h2v3H8v-3H7zM17 12h2v2h-2z"],
      ["#9d641e","M15 5h1v2h-1zM15 8h1v2h-1zM15 11h1v2h-1zM15 14h1v2h-1zM9 16h6v1H9z"],
      ["#fff2b0","M10 5h1v1h-1zM13 5h1v1h-1zM10 8h1v1h-1zM13 8h1v1h-1zM10 11h1v1h-1zM13 11h1v1h-1zM10 14h1v1h-1zM13 14h1v1h-1z"],
      ["#f9c950","M11 6h1v1h-1zM14 6h1v1h-1zM11 9h1v1h-1zM14 9h1v1h-1zM11 12h1v1h-1zM14 12h1v1h-1zM11 15h1v1h-1zM14 15h1v1h-1z"],
      ["#48905b","M6 12h1v3H6zM8 17h1v3H8zM16 13h1v5h-1zM19 10h1v3h-1z"],
      ["#b2d477","M7 11h1v2H7zM8 14h1v2H8zM17 14h1v2h-1zM18 11h1v2h-1z"],
      ["#b67e36","M10 3h4v1h-4zM11 18h3v1h-3z"],
    ],
    liveMinnow: [
      ["#21384c","M2 11h3V8h2V6h3V4h3v3h3v1h4v2h2v4h-3v2h-4v1h-4v2H8v-3H6v-2H4v3H2z"],
      ["#588397","M5 10h3V8h4v1h5v1h3v3h-4v2H9v-2H6z"],
      ["#a7c5bb","M7 12h10v2H9v-1H7zM10 17h3v1h-3z"],
      ["#e0dfbc","M9 11h9v1H9z"],
      ["#285665","M4 12h3v1H5v2H4zM10 5h3v2h-3zM12 16h3v1h-3z"],
      ["#f4e2ac","M18 10h2v2h-2z"], ["#1c293b","M19 10h1v1h-1z"],
      ["#3b657a","M7 9h3v1H7zM11 8h4v1h-4zM15 9h2v1h-2zM5 11h1v2H5zM8 15h3v1H8z"],
      ["#81a6a6","M9 9h1v1H9zM12 9h1v1h-1zM14 10h1v1h-1zM7 11h1v1H7zM10 10h1v1h-1zM12 12h1v1h-1zM15 12h1v1h-1z"],
      ["#f4efd2","M10 11h3v1h-3zM16 11h1v1h-1zM10 13h1v1h-1zM13 13h1v1h-1z"],
      ["#5d9299","M10 6h1v1h-1zM11 5h1v1h-1zM3 12h1v3H3zM9 17h1v1H9zM12 16h1v1h-1z"],
      ["#476477","M16 10h1v3h-1zM17 13h2v1h-2zM20 12h1v1h-1z"],
      ["#d5d5b1","M17 10h1v2h-1zM18 12h1v1h-1z"],
      ["#ffffff","M18 10h1v1h-1z"],
    ],
    nushiSecret: [
      ["#41295f","M10 1h4v3h4v3h3v4h2v4h-2v3h-4v3H7v-3H3v-4H1v-4h3V7h3V4h3z"],
      ["#734aa0","M9 5h7v2h3v4h2v4h-3v3H7v-3H4v-4h2V8h3z"],
      ["#be74ca","M11 6h4v2h3v5h-2v3H9v-2H7v-4h2V8h2z"],
      ["#efd09e","M11 4h2v3h3v2h-3v3h-2V9H8V7h3z"],
      ["#fff4cf","M11 6h2v2h2v1h-2v2h-2V9H9V8h2zM18 3h2v2h-2zM4 16h2v2H4z"],
      ["#784577","M12 15h4v2h-4zM8 14h2v2H8z"],
      ["#58387d","M5 11h1v3H5zM6 15h2v2H6zM8 18h8v1H8zM18 12h2v2h-2zM16 17h2v1h-2z"],
      ["#9760ba","M7 10h1v3H7zM8 8h1v2H8zM14 5h2v1h-2zM16 8h1v2h-1zM9 16h2v1H9zM17 14h1v2h-1z"],
      ["#dc8bd2","M9 10h1v1H9zM10 12h1v1h-1zM12 13h2v1h-2zM15 10h1v1h-1zM15 14h1v1h-1zM8 13h1v1H8z"],
      ["#f9b9df","M9 9h1v1H9zM14 12h1v1h-1zM11 15h1v1h-1zM17 11h1v1h-1z"],
      ["#c6a8eb","M5 9h1v1H5zM7 17h1v1H7zM18 16h1v1h-1zM17 6h1v1h-1z"],
      ["#fffbe2","M11 7h2v2h-2zM19 3h1v1h-1zM4 16h1v1H4z"],
    ],
    grasshopper: [
      ["#273e30","M4 10h4V8h3V6h5v2h3v3h2v4h-3v-2h-3v2h-2v3h-3v-2H8v2H5v-3H3z"],
      ["#5e9b49","M7 10h4V8h5v2h3v2h-3v2H9v-2H6z"],
      ["#bbca66","M9 9h6v1H9zM10 12h5v1h-5z"],
      ["#386b40","M6 15h3v1H7v3H5v-2h1zM15 14h2v1h-2v3h-2v-2h2z"],
      ["#e5d997","M18 10h2v1h-2z"], ["#1d2d30","M19 10h1v1h-1zM17 7h1v2h-1z"],
      ["#273e30","M17 6h1v2h-1zM18 4h1v2h-1zM20 5h1v2h-1zM19 7h1v2h-1zM3 17h2v1H3zM9 18h2v1H9zM16 17h2v1h-2z"],
      ["#42783c","M6 11h2v2H6zM8 10h1v1H8zM13 10h1v1h-1zM11 11h1v1h-1zM9 12h1v1H9zM15 12h1v2h-1z"],
      ["#87b454","M10 8h1v1h-1zM12 9h1v1h-1zM14 10h1v1h-1zM10 13h3v1h-3zM17 9h1v1h-1z"],
      ["#d7df8c","M11 9h1v1h-1zM14 9h1v1h-1zM10 12h1v1h-1zM17 10h1v1h-1z"],
      ["#699d48","M7 14h1v2H7zM6 16h1v2H6zM15 15h1v2h-1zM10 15h1v2h-1z"],
      ["#aa9e54","M17 12h1v1h-1zM19 11h1v1h-1z"],
    ],
    river: [
      ["#293944","M7 3h2v3h2V4h2v3h2V5h2v5h3v3h-3v3h-2v3H9v-3H7v-3H4v-3h3z"],
      ["#866a4e","M9 8h6v3h2v3h-2v3H9v-3H7v-3h2z"],
      ["#d2ad72","M10 8h3v3h2v3h-2v2h-3v-3H9v-2h1z"],
      ["#6b867d","M7 10H4v3h3zM17 10h3v3h-3z"],
      ["#f5df9f","M10 10h1v2h-1zM13 13h1v1h-1z"],
      ["#3c4243","M6 16h2v3H6zM16 15h2v3h-2z"],
      ["#53665b","M7 5h1v3H7zM11 5h1v2h-1zM15 6h1v2h-1zM5 11h2v1H5zM17 11h2v1h-2zM6 16h1v2H6zM16 15h1v2h-1z"],
      ["#684e3e","M9 9h1v2H9zM9 12h1v2H9zM10 15h1v2h-1zM13 15h2v1h-2zM14 10h1v2h-1z"],
      ["#ae8757","M11 8h2v1h-2zM10 11h3v1h-3zM11 14h3v1h-3zM13 12h2v1h-2z"],
      ["#e8c989","M10 9h2v1h-2zM11 12h1v1h-1zM11 15h1v1h-1z"],
      ["#3f4238","M9 8h1v1H9zM13 8h1v1h-1zM10 10h3v1h-3zM10 13h3v1h-3z"],
      ["#8fa58a","M4 10h1v1H4zM18 10h1v1h-1zM8 16h1v1H8zM15 17h1v1h-1z"],
    ],
    paste: [
      ["#4a4038","M7 4h10v2h3v3h2v7h-2v3h-3v2H7v-2H4v-3H2V9h2V6h3z"],
      ["#bb915c","M7 6h10v2h3v8h-3v3H7v-3H4V9h3z"],
      ["#ead19a","M8 7h7v2h3v6h-2v2H8v-2H6V9h2z"],
      ["#fff0bd","M8 8h3v3H8zM13 9h3v2h-3zM10 13h3v2h-3z"],
      ["#98784d","M16 14h3v2h-3zM7 15h3v2H7z"],
      ["#a47c4f","M5 10h1v4H5zM7 17h2v1H7zM10 18h5v1h-5zM17 15h1v2h-1zM19 10h1v3h-1z"],
      ["#d7b880","M7 8h1v1H7zM6 12h1v2H6zM8 15h1v1H8zM12 16h1v1h-1zM15 13h1v1h-1zM16 9h1v1h-1zM14 7h1v1h-1z"],
      ["#f6e2ad","M9 7h3v1H9zM12 9h1v1h-1zM15 11h2v1h-2zM8 12h1v1H8zM13 14h2v1h-2zM9 16h2v1H9z"],
      ["#be985e","M11 10h1v1h-1zM8 13h1v1H8zM14 12h1v1h-1zM11 16h1v1h-1zM16 15h1v1h-1z"],
      ["#fff6d3","M8 8h2v1H8zM13 9h1v1h-1zM10 13h1v1h-1z"],
    ],
    shrimp: [
      ["#493943","M6 6h4V4h6v2h3v3h2v3h-2v3h-3v3h-5v-2H7v-2H4v-3H2V8h4z"],
      ["#cb6862","M6 8h5V6h5v2h3v3h-2v3h-3v2h-3v-2H8v-2H5v-2H4V9h2z"],
      ["#ffb08a","M7 8h4v2H7zM12 6h4v2h-4zM9 11h5v2H9zM14 13h3v2h-3z"],
      ["#f0dbac","M3 9h3v1H3zM6 11h2v1H6zM11 14h2v1h-2z"],
      ["#663949","M5 13h2v4H5zM9 15h2v4H9zM16 16h2v3h-2zM18 5h2v3h-2z"],
      ["#1e2e3d","M17 8h1v1h-1z"],
      ["#8f4753","M6 9h1v2H6zM9 8h1v2H9zM12 7h1v2h-1zM15 9h1v3h-1zM12 13h1v2h-1zM8 12h1v2H8z"],
      ["#e78c75","M5 8h1v1H5zM8 10h1v1H8zM11 7h1v1h-1zM13 12h1v1h-1zM15 15h1v1h-1z"],
      ["#ffd2a4","M7 8h2v1H7zM13 6h2v1h-2zM10 11h2v1h-2zM14 13h1v1h-1z"],
      ["#a75d64","M6 14h1v2H6zM10 16h1v2h-1zM17 16h1v2h-1zM18 6h1v1h-1z"],
      ["#d8957a","M19 4h2v1h-2zM21 5h1v2h-1zM18 10h2v1h-2zM20 9h2v1h-2zM3 8h1v1H3zM2 10h1v1H2z"],
      ["#fff0d1","M16 8h1v1h-1zM7 10h1v1H7z"],
    ],
    smallShrimp: [
      ["#384552","M7 7h4V5h5v2h3v3h2v3h-3v3h-3v2H9v-2H5v-3H3V9h4z"],
      ["#b5a5a2","M7 9h5V7h4v2h3v2h-2v3h-3v2H9v-2H6v-2H5v-2h2z"],
      ["#f5d2b8","M8 9h4v2H8zM13 9h3v2h-3zM10 12h5v2h-5z"],
      ["#799299","M5 13h2v3H5zM9 16h2v3H9zM16 16h2v2h-2z"],
      ["#233645","M17 9h1v1h-1zM19 6h1v3h-1z"],
      ["#7f818a","M7 10h1v2H7zM10 8h1v2h-1zM13 10h1v2h-1zM11 14h1v2h-1zM16 11h1v2h-1z"],
      ["#d5bab0","M6 10h1v1H6zM9 11h1v1H9zM12 8h1v1h-1zM14 12h1v1h-1zM13 15h1v1h-1z"],
      ["#fff0d3","M8 9h2v1H8zM13 9h1v1h-1zM10 12h2v1h-2zM16 9h1v1h-1z"],
      ["#9db6b7","M6 14h1v1H6zM10 16h1v2h-1zM16 16h1v1h-1zM4 11h1v1H4z"],
      ["#b6c9bd","M19 5h2v1h-2zM21 6h1v2h-1zM18 11h2v1h-2zM20 10h1v1h-1z"],
      ["#cbdbd0","M9 13h1v1H9zM14 14h1v1h-1z"],
    ],
    shell: [
      ["#454051","M3 13h2V9h3V6h3V4h4v2h3v3h3v4h2v5H2v-5z"],
      ["#c28d72","M5 13h2V9h3V7h6v2h3v4h2v4H4v-3h1z"],
      ["#f1cea0","M6 14h2v-3h2V9h4v2h3v3h2v2H5v-2z"],
      ["#fff0c1","M11 8h2v4h-2zM7 12h2v2H7zM15 12h2v2h-2z"],
      ["#8b5e61","M4 18h17v2H4zM9 12h1v4H9zM14 12h1v4h-1z"],
      ["#ad745f","M7 10h1v3H7zM10 8h1v4h-1zM14 7h1v5h-1zM17 10h1v3h-1zM5 15h1v2H5zM19 15h1v2h-1z"],
      ["#dca681","M8 9h1v3H8zM11 6h3v1h-3zM15 9h1v3h-1zM6 14h1v2H6zM17 14h1v2h-1z"],
      ["#ffe3b2","M11 8h1v3h-1zM7 12h1v2H7zM15 12h1v2h-1zM10 14h1v2h-1zM13 14h1v2h-1z"],
      ["#6b5060","M4 18h2v1H4zM7 19h11v1H7zM19 18h2v1h-2zM9 16h1v1H9zM14 16h1v1h-1z"],
      ["#c59989","M6 18h3v1H6zM11 18h2v1h-2zM16 18h3v1h-3z"],
      ["#fff6d8","M11 7h2v1h-2zM6 13h1v1H6zM16 13h1v1h-1z"],
    ],
    crab: [
      ["#493640","M4 4h4v3h2v2h4V7h2V4h4v5h-3v3h3v3h-3v3H7v-3H4v-3h3V9H4z"],
      ["#b85853","M4 5h3v4H5v3h4v-2h7v2h3V9h-2V5h2v3h-4v2H9V8H5V5zM8 12h8v5H8z"],
      ["#ea8a64","M9 12h6v3H9zM4 6h2v2H4zM17 6h2v2h-2z"],
      ["#f3ba86","M10 13h4v2h-4zM7 11h2v2H7zM16 11h2v2h-2z"],
      ["#2b2e39","M9 8h2v2H9zM13 8h2v2h-2zM7 17h2v3H7zM15 17h2v3h-2z"],
      ["#783d49","M8 14h1v2H8zM9 16h6v1H9zM15 13h1v3h-1zM5 8h1v1H5zM18 8h1v1h-1z"],
      ["#d66d56","M8 12h1v1H8zM14 12h1v1h-1zM5 5h1v1H5zM17 5h1v1h-1zM4 14h3v1H4zM17 14h3v1h-3z"],
      ["#f9c08a","M9 12h2v1H9zM12 13h1v1h-1zM5 6h1v1H5zM17 6h1v1h-1z"],
      ["#9f5050","M6 16h2v1H6zM5 18h2v1H5zM16 16h2v1h-2zM17 18h2v1h-2zM8 18h1v1H8zM15 18h1v1h-1z"],
      ["#e38f68","M6 13h1v1H6zM17 13h1v1h-1zM9 15h1v1H9zM14 15h1v1h-1z"],
      ["#fff0be","M9 8h1v1H9zM13 8h1v1h-1z"],
      ["#c76451","M11 15h2v1h-2z"],
    ],
    hookSmall: [
      ["#243341","M11 3h4v4h-1v9h-2v2H7v-2H6v-4h2v4h3V7h-1V3z"],
      ["#a6b9bb","M11 4h3v2h-1v10h-2v1H8v-1h3V6h-1V4z"],
      ["#f4e6b6","M11 4h2v1h-2zM12 8h1v5h-1z"],
      ["#e6ac71","M6 12h2v2H7v-1H6z"],
      ["#55747f","M13 6h1v9h-1zM11 17h1v1h-1zM7 15h1v1H7z"],
      ["#cad8ce","M11 6h1v2h-1zM8 16h3v1H8zM11 15h1v1h-1z"],
      ["#384d59","M12 5h1v1h-1zM8 12h1v1H8z"],
      ["#e9f5e2","M11 4h1v1h-1zM12 8h1v2h-1zM10 16h1v1h-1z"],
      ["#8fa6aa","M12 13h1v2h-1zM13 4h1v1h-1z"],
      ["#ffe5ae","M7 12h1v1H7z"],
    ],
    hookMedium: [
      ["#243341","M11 2h4v4h-1v11h-2v2H6v-2H4v-6h2v6h5V6h-1V2z"],
      ["#a6b9bb","M11 3h3v2h-1v12h-2v1H7v-1h4V5h-1V3z"],
      ["#f4e6b6","M11 3h2v1h-2zM12 8h1v7h-1z"],
      ["#e6ac71","M4 11h2v3H5v-2H4z"],
      ["#55747f","M13 5h1v11h-1zM11 18h1v1h-1zM5 15h1v2H5z"],
      ["#cad8ce","M11 5h1v3h-1zM7 17h4v1H7zM11 16h1v1h-1z"],
      ["#384d59","M12 4h1v1h-1zM6 11h1v1H6z"],
      ["#e9f5e2","M11 3h1v1h-1zM12 8h1v3h-1zM9 17h1v1H9z"],
      ["#8fa6aa","M12 14h1v2h-1zM13 3h1v1h-1z"],
      ["#ffe5ae","M5 11h1v1H5z"],
    ],
    hookLarge: [
      ["#243341","M10 1h5v5h-1v12h-2v2H5v-2H3v-8h3v8h5V6h-2V1z"],
      ["#a6b9bb","M10 2h4v3h-1v13h-2v1H6v-1h5V5H9V2z"],
      ["#f4e6b6","M10 2h3v1h-3zM12 8h1v8h-1z"],
      ["#e6ac71","M3 10h3v4H5v-2H3z"],
      ["#55747f","M13 5h1v12h-1zM11 19h1v1h-1zM4 14h1v4H4z"],
      ["#cad8ce","M11 5h1v3h-1zM6 18h5v1H6zM11 17h1v1h-1zM10 3h1v1h-1z"],
      ["#384d59","M11 3h2v1h-2zM6 10h1v2H6z"],
      ["#e9f5e2","M10 2h2v1h-2zM12 8h1v4h-1zM8 18h2v1H8z"],
      ["#8fa6aa","M12 15h1v2h-1zM13 2h1v1h-1z"],
      ["#ffe5ae","M4 10h2v1H4z"],
      ["#c98d5e","M5 12h1v2H5z"],
    ],
    // A short, fine silver wire with a narrow gape for small-fish rigs.
    hookMicro: [
      ["#243341","M12 6h4v3h-1v7h-1v2H9v-1H8v-5h2v4h3V9h-1z"],
      ["#a6b9bb","M13 7h2v1h-2zM13 9h1v7h-1zM9 16h4v1H9z"],
      ["#55747f","M14 9h1v6h-1zM13 17h1v1h-1z"],
      ["#cad8ce","M13 10h1v2h-1zM10 16h2v1h-2z"],
      ["#384d59","M14 7h1v1h-1zM8 15h1v1H8z"],
      ["#e9f5e2","M12 6h1v1h-1zM13 9h1v1h-1zM11 16h1v1h-1z"],
      ["#8fa6aa","M13 13h1v2h-1zM15 7h1v1h-1z"],
      ["#f4e6b6","M8 12h1v2H8z"],
      ["#ffe5ae","M9 12h1v1H9z"],
      ["#e6ac71","M9 14h1v1H9z"],
    ],
    // Broad bronze bend and heavy wire distinguish the carp hook from steel sizes.
    hookCarp: [
      ["#42332c","M13 2h5v5h-1v10h-1v3h-2v1H7v-1H5v-2H4v-8h3v5h1v2h5V7h-1V2z"],
      ["#b17a43","M13 3h4v3h-1v11h-1v2H7v-1H6v-7h1v6h1v1h5v-1h1V6h-1z"],
      ["#e0b56e","M13 3h3v1h-3zM14 7h1v9h-1zM8 18h5v1H8z"],
      ["#795034","M16 6h1v11h-1zM14 19h1v1h-1zM5 14h1v4H5z"],
      ["#f4d99a","M14 8h1v3h-1zM8 18h2v1H8zM13 3h1v1h-1z"],
      ["#5d4030","M14 4h2v1h-2zM7 10h1v2H7zM7 19h2v1H7z"],
      ["#cc9657","M15 7h1v2h-1zM15 12h1v2h-1zM13 17h1v1h-1zM11 19h2v1h-2z"],
      ["#fff0bd","M5 10h2v1H5zM14 8h1v1h-1zM9 18h1v1H9z"],
      ["#9a633b","M6 12h1v2H6zM15 16h1v2h-1zM16 3h1v1h-1z"],
      ["#eac386","M5 11h1v2H5zM14 15h1v1h-1zM12 18h1v1h-1z"],
    ],
    silverSpoon: [
      ["#273744","M16 2h3v2h2v5h-2v3h-2v3h-3v3h-2v3H8v-3h2v-2h3v-3h2v-3h1z"],
      ["#91b1b9","M16 4h3v5h-2v3h-2v2h-2v-2h1V9h2z"],
      ["#e6ecda","M17 4h1v5h-1v2h-1V7h1zM12 16h2v2h-2z"],
      ["#be8d59","M7 18h3v2H7z"],
      ["#466578","M19 5h1v3h-1zM18 9h1v2h-1zM16 12h1v2h-1zM14 14h1v2h-1zM10 19h1v1h-1z"],
      ["#b9d3d1","M16 5h1v3h-1zM15 9h1v3h-1zM13 12h1v2h-1zM11 17h1v2h-1z"],
      ["#faffeb","M17 4h1v3h-1zM16 8h1v1h-1zM15 10h1v1h-1zM12 16h1v1h-1z"],
      ["#607f91","M17 2h1v1h-1zM18 3h1v1h-1zM17 7h1v1h-1zM16 10h1v1h-1zM15 12h1v1h-1z"],
      ["#d4d7bc","M16 3h1v1h-1zM18 8h1v1h-1zM14 13h1v1h-1z"],
      ["#8d6b4e","M7 19h1v2H7zM8 21h2v1H8z"],
      ["#ecd098","M7 18h1v1H7zM9 20h1v1H9z"],
    ],
    // Ribbed olive grub on a round jig head with a curled chartreuse tail.
    softWorm: [
      ["#1c3034","M2 8h1V6h1V5h3v1h3v1h3v1h3v1h2v1h2v2h2v5h-1v2h-2v1h-5v-1h-2v-3h2v1h3v-1h1v-2h-3v-1h-3v-1H9v-1H5v1H3v-1H2z"],
      ["#355837","M7 7h3v1h3v1h3v1h2v1h1v2h-4v-1h-3v-1H9v-1H7z"],
      ["#779b44","M7 7h3v1h3v1h3v1h2v2h-2v-1h-3v-1h-3V9H7z"],
      ["#cfdf65","M8 7h2v1H8zM11 8h2v1h-2zM14 9h2v1h-2zM17 10h1v1h-1z"],
      ["#48623e","M9 8h1v2H9zM12 9h1v2h-1zM15 10h1v2h-1z"],
      ["#c5da49","M18 11h1v1h2v5h-1v1h-1v1h-5v-1h-1v-1h1v1h3v-1h1v-1h1v-3h-1z"],
      ["#f7ed88","M19 12h1v1h-1zM19 17h1v1h-1zM15 18h3v1h-3z"],
      ["#34494e","M9 7h5V3h1v4h-1v1H9zM4 5h2V3H4z"],
      ["#a9c5c4","M9 6h4V4h-1V3h2v3h-1v1H9zM3 7h1V6h3v1h1v3H6v1H4v-1H3zM5 4h1v1H5z"],
      ["#f6f5db","M4 7h2v1H4zM13 3h1v1h-1zM3 8h1v1H3z"],
      ["#577080","M4 10h2v1H4zM6 9h2v1H6z"],
      ["#ea9533","M5 8h2v1H5zM10 9h1v1h-1zM14 11h1v1h-1z"],
    ],
    starMinnow: [
      ["#253b4f","M2 11h4V8h4V6h4v2h4v2h3v5h-4v2h-5v2H9v-3H6v-2H4v3H2z"],
      ["#3b8a9c","M6 10h5V8h5v2h3v4h-4v2H9v-3H6z"],
      ["#9ed4ca","M7 13h9v2H8z"],
      ["#f7d982","M11 8h1v2h2v1h-2v2h-1v-2H9v-1h2z"],
      ["#172b39","M18 11h1v1h-1z"],
      ["#256176","M6 11h1v2H6zM14 9h2v1h-2zM17 10h1v1h-1zM16 14h2v1h-2zM9 15h1v1H9z"],
      ["#65b4b4","M7 10h2v1H7zM8 12h1v1H8zM14 12h1v1h-1zM15 10h1v1h-1zM11 14h1v1h-1z"],
      ["#d3eee0","M9 13h2v1H9zM13 14h2v1h-2zM16 12h1v1h-1zM18 10h1v1h-1z"],
      ["#c6945d","M9 17h1v2H9zM10 19h2v1h-2zM12 17h1v2h-1zM20 13h2v1h-2z"],
      ["#789caf","M3 12h1v3H3zM4 12h1v1H4zM12 6h1v1h-1zM14 7h1v1h-1zM15 16h1v1h-1z"],
      ["#fff5bd","M11 9h1v2h-1zM19 12h1v1h-1z"],
      ["#2a536c","M15 11h1v2h-1z"],
    ],
    expeditionJoint: [
      ["#29343b","M5 3h14v3h2v11h-2v3H5v-3H3V6h2z"],
      ["#83969a","M6 5h12v2h2v9h-2v2H6v-2H4V7h2z"],
      ["#d9c49a","M7 6h10v2H7zM7 16h10v1H7z"],
      ["#4e646c","M7 9h3v6H7zM14 9h3v6h-3z"],
      ["#f4e6b6","M11 9h2v6h-2z"],
      ["#526c75","M5 8h1v7H5zM6 17h1v1H6zM17 17h1v1h-1zM18 8h1v8h-1zM7 18h10v1H7z"],
      ["#b5c3b6","M6 5h11v1H6zM5 7h1v1H5zM7 8h3v1H7zM14 8h3v1h-3zM6 15h1v1H6z"],
      ["#957d5b","M8 7h1v1H8zM12 7h1v1h-1zM16 7h1v1h-1zM8 16h1v1H8zM12 16h1v1h-1zM16 16h1v1h-1z"],
      ["#fff0c4","M11 9h1v5h-1zM7 6h2v1H7zM14 6h2v1h-2zM7 16h1v1H7z"],
      ["#718b91","M8 10h1v4H8zM15 10h1v4h-1zM19 8h1v2h-1zM19 13h1v2h-1z"],
      ["#364952","M7 10h1v1H7zM14 10h1v1h-1zM12 14h1v1h-1zM9 14h1v1H9zM16 14h1v1h-1z"],
      ["#c9d4c5","M6 7h1v1H6zM17 7h1v1h-1zM6 16h1v1H6zM17 16h1v1h-1z"],
    ],
    float: [
      ["#2d3640","M11 1h2v4h2v2h2v9h-3v4h-4v-4H7V7h2V5h2z"],
      ["#faf1cf","M10 7h4v2h2v3H8V9h2z"],
      ["#d96354","M8 12h8v3H8z"],
      ["#eac16d","M10 16h4v2h-4z"],
      ["#9fb4ad","M11 2h2v3h-2z"],
      ["#a7b8ad","M14 9h1v3h-1zM13 7h1v1h-1zM8 10h1v2H8zM12 3h1v2h-1z"],
      ["#d8dfc1","M9 9h1v3H9zM10 8h1v1h-1zM13 10h1v2h-1z"],
      ["#fffbe7","M10 7h2v1h-2zM10 9h1v2h-1zM11 2h1v1h-1z"],
      ["#a34248","M14 12h2v3h-2zM9 15h5v1H9z"],
      ["#ef8a6b","M9 12h2v1H9zM10 13h1v1h-1z"],
      ["#bc8d4f","M13 16h1v2h-1zM11 18h2v1h-2z"],
      ["#ffe3a0","M10 16h1v1h-1zM11 17h1v1h-1z"],
    ],
  };
  function icon(id) {
    const sprite = sprites[id];
    if (!sprite) return "";
    return `<svg class="tackle-pixel-icon" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${sprite.map(([fill,d])=>`<path fill="${fill}" d="${d}"/>`).join("")}</svg>`;
  }
  // A lead jig head, exposed point, ribbed pearl back and chartreuse
  // curly tail. The eye stays on the actual line endpoint throughout.
  function swimmingWorm() {
    return `<svg class="tackle-pixel-icon" viewBox="0 0 52 30" shape-rendering="crispEdges" aria-hidden="true">
      <g data-worm-body="">
        <path fill="#10262d" d="M7 12H21V11H24V6H19V4H28V11H27V13H23V16H7Z"/>
        <path fill="#c8dfe4" d="M9 13H23V12H25V10H26V6H21V5H27V11H26V13H23V14H9Z"/>
        <g data-worm-tail="">
          <path fill="#29452a" d="M30 12H38V11H43V12H46V14H48V17H49V22H47V24H45V26H40V27H35V26H32V24H30V21H32V22H37V23H41V22H43V20H44V17H43V16H41V15H37V17H31Z"/>
          <path fill="#8fba35" d="M31 13H39V12H43V13H46V15H47V17H48V21H46V24H44V25H39V26H35V25H32V23H37V24H41V23H44V21H45V17H44V15H41V14H37V16H32Z"/>
          <path fill="#d2e842" d="M32 13H42V14H44V15H45V17H46V21H45V23H43V24H40V25H35V24H41V23H44V21H45V17H44V15H41V14H32Z"/>
          <path fill="#f9f787" d="M36 13H41V14H36ZM45 16H46V18H45ZM36 24H39V25H36Z"/>
        </g>
        <path fill="#223528" d="M8 10H16V9H25V10H30V11H34V17H29V18H15V17H8Z"/>
        <path fill="#5d833b" d="M9 11H16V10H24V11H29V12H33V16H29V17H16V16H9Z"/>
        <path fill="#a6c63c" d="M9 13H29V14H33V15H28V16H17V15H9Z"/>
        <path fill="#37583a" d="M12 10H14V17H12ZM16 10H18V17H16ZM20 10H22V17H20ZM24 10H26V17H24ZM28 11H30V16H28Z"/>
        <path fill="#d2e778" d="M10 11H12V12H10ZM14 11H16V12H14ZM18 11H20V12H18ZM22 11H24V12H22ZM26 12H28V13H26ZM30 12H32V13H30Z"/>
        <path fill="#fda74a" d="M15 14H16V15H15ZM23 12H24V13H23ZM30 14H32V15H30Z"/>
        <path fill="#152c33" fill-rule="evenodd" d="M1 11H3V7H8V10H10V12H11V16H9V18H3V17H1ZM5 8V10H7V8Z"/>
        <path fill="#7896aa" d="M2 12H4V11H8V12H10V16H8V17H4V16H2Z"/>
        <path fill="#d3e7e5" d="M2 12H4V11H8V12H9V14H5V16H3V15H2ZM4 8H5V10H4ZM5 7H8V8H5Z"/>
        <path fill="#fffbd5" d="M3 12H6V13H3ZM2 13H3V14H2Z"/>
        <path fill="#ff9d35" d="M5 13H9V16H5Z"/><path fill="#202728" d="M6 13H8V15H6Z"/>
      </g>
    </svg>`;
  }
  function flexWorm(node,motion,reduced){
    const body=node.querySelector('[data-worm-body]'),tail=node.querySelector('[data-worm-tail]');
    if(!body||!tail)return;
    const speed=motion.speed||0, ticks=motion.ticks||0;
    // Retrieval straightens the body, sinking tips the heavier jig down.
    const pitch=reduced?0:Math.round(-14+22*speed+4*Math.sin(ticks*.5));
    const curl=reduced?0:Math.round((7+speed*23)*Math.sin(ticks*.85-.9));
    body.setAttribute('transform','rotate('+pitch+' 5 9)');
    tail.setAttribute('transform','rotate('+curl+' 32 14)');
  }
  return { sprites, icon, swimmingWorm, flexWorm };
});
