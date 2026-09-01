const ns = "http://www.w3.org/2000/svg";
const myCanvas = document.getElementById("svgCanvas");
const canvasWidth = myCanvas.getAttribute("width");
const canvasHeight = myCanvas.getAttribute("height");
const centrePoint = [canvasWidth / 2, canvasHeight / 2];
const myGradient = document.getElementById("radial-gradient");

// set up gradient
myGradient.setAttribute("r", parseInt(distance2dPoints([0, 0], centrePoint)) / canvasWidth);

let planets = [
    // template would be
    // {
    //     id: 0, // p + id for planet : r + id for ring
    //     planet: circle,
    //     ring: circle,
    //     planetPos: [x,y]
    // }
];

let colors = [
    "INDIANRED",
    "SALMON",
    "CRIMSON",
    "CORAL",
    "BLUE"
];

// hmm this kind of works but i need to organise the stops based on their offset value
// also better way to select a colour

// maybe next i want to create a radial gradient with stops based on the planets?
// also select and move planets, and maybe change colour?

myCanvas.addEventListener("mousedown", createPlanet);

function createPlanet(e){
    // check for double mousedown
    if(e.detail === 2){
        // create svg shape
        const planet = document.createElementNS(ns, "circle");
        const ring = document.createElementNS(ns, "circle");
        const stop = document.createElementNS(ns, "stop");
        const newId = planets.length;
        planet.id = "p" + newId.toString();
        ring.id = "r" + newId.toString();
        let distToCentre = distance2dPoints([e.offsetX, e.offsetY], centrePoint);
        // all four points are at event location
        planet.setAttribute("cx", e.offsetX);
        planet.setAttribute("cy", e.offsetY);
        planet.setAttribute("r", "5");
        planet.setAttribute("stroke", "white");
        ring.setAttribute("cx", centrePoint[0]);
        ring.setAttribute("cy", centrePoint[1]);
        ring.setAttribute("r", distToCentre);
        ring.setAttribute("stroke", "white");
        ring.setAttribute("fill", "none");
        stop.setAttribute("offset", distToCentre / 1000);
        stop.setAttribute("stop-color", colors[newId]);
        myCanvas.appendChild(ring);
        myCanvas.appendChild(planet);
        myGradient.appendChild(stop);
        const oscShapeInit = {
            id: newId,
            planet: planet,
            ring: ring,
            planetPos: [e.offsetX, e.offsetY]
        }
        planets.push(oscShapeInit);
        // add the eventListeners
        //shape.addEventListener("mousedown", mouseDownHandler);
        //const initialScale = (e) => {
         //   scaleOscShape(e, oscShapeInit);
        //}
        //myCanvas.addEventListener("mousemove", initialScale);
        //window.addEventListener("mouseup", () => {
         //   myCanvas.removeEventListener("mousemove", initialScale);
        //});
    }
}