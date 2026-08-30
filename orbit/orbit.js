/////
// CANVAS SETUP
/////
const ns = "http://www.w3.org/2000/svg";
const myCanvas = document.getElementById("svgCanvas");
let canvasWidth = Math.ceil(window.innerWidth);
let canvasHeight = Math.ceil(window.innerHeight);
let pinPoint = [canvasWidth / 2, canvasHeight / 2];
const centrePin = document.getElementById("centrePin");
let pinSize = Math.min(canvasWidth, canvasHeight) / 54;
centrePin.style.transform = `translate(-${pinSize/2}px, -${pinSize/2}px)`;
centrePin.setAttribute("x", pinPoint[0]);
centrePin.setAttribute("y", pinPoint[1]);
const xCross = document.getElementById("xCross");
const yCross = document.getElementById("yCross");
updateCanvasArea();

function updateCanvasArea(){
    canvasWidth = Math.ceil(window.innerWidth);
    myCanvas.setAttribute("width", canvasWidth);
    canvasHeight = Math.ceil(window.innerHeight);
    myCanvas.setAttribute("height", canvasHeight);
    myCanvas.setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`);
    pinSize = Math.min(canvasWidth, canvasHeight) / 54;
    centrePin.style.transform = `translate(-${pinSize/2}px, -${pinSize/2}px)`;
    centrePin.setAttribute("width", pinSize);
    centrePin.setAttribute("height", pinSize);
    pinPoint = [centrePin.getAttribute("x") - (pinSize/2), centrePin.getAttribute("y")  - (pinSize/2)];
    //centrePin.setAttribute("x", pinPoint[0]);
    //centrePin.setAttribute("y", pinPoint[1]);
}
window.addEventListener("resize", updateCanvasArea);

/////
// Centre Pin
/////

centrePin.addEventListener("mousedown", (e) => {
    e.stopPropagation();
    // check for double mousedown
    if(e.detail === 2) {
        selectPin(e);
    }
});

function selectPin(e){
    xCross.style.display = "revert";
    yCross.style.display = "revert";
    myCanvas.addEventListener("mousemove", movePin);
    myCanvas.addEventListener("mouseup", function removeListeners() {
        xCross.style.display = "none";
        yCross.style.display = "none";
        myCanvas.removeEventListener("mousemove", movePin);
        myCanvas.removeEventListener("mouseup", removeListeners);
    });
}

function movePin(e){
    centrePin.setAttribute("x", e.layerX);
    centrePin.setAttribute("y", e.layerY);
    xCross.setAttribute("y1", e.layerY);
    xCross.setAttribute("y2", e.layerY);
    yCross.setAttribute("x1", e.layerX);
    yCross.setAttribute("x2", e.layerX);
    pinPoint = [e.layerX, e.layerY];
}

/////

let planets = [
    // template would be
    // {
    //     id: 0, // p + id for planet : r + id for ring
    //     planet: circle,
    //     ring: circle,
    //     planetPos: [x,y]
    // }
];

myCanvas.addEventListener("mousedown", createPlanet);

function createPlanet(e){
    // check for double mousedown
    if(e.detail === 2){
        // create svg shape
        const planet = document.createElementNS(ns, "circle");
        const ring = document.createElementNS(ns, "circle");
        const newId = planets.length;
        planet.id = "p" + newId.toString();
        ring.id = "r" + newId.toString();
        // all four points are at event location
        planet.setAttribute("cx", e.offsetX);
        planet.setAttribute("cy", e.offsetY);
        planet.setAttribute("r", "5");
        planet.setAttribute("stroke", "white");
        ring.setAttribute("cx", pinPoint[0]);
        ring.setAttribute("cy", pinPoint[1]);
        ring.setAttribute("r", distance2dPoints([e.offsetX, e.offsetY], pinPoint));
        ring.setAttribute("stroke", "white");
        ring.setAttribute("fill", "none");
        myCanvas.appendChild(ring);
        myCanvas.appendChild(planet);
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