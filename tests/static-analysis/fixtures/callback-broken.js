function drawWindow() { return { onClick: function () { return buildRiver(); } }; }
const windowConfig = drawWindow();
console.log(windowConfig);
