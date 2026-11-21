function drawWindow() { return { onClick: function () { return buildRiver(); } }; }
function buildRiver() { return true; }
const windowConfig = drawWindow();
console.log(windowConfig);
