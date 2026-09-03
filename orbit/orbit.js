/////
// CANVAS SETUP
/////
const ns = "http://www.w3.org/2000/svg";
const myCanvas = document.getElementById("svgCanvas");
let canvasWidth = Math.ceil(window.innerWidth);
let canvasHeight = Math.ceil(window.innerHeight);
const defs = document.getElementById("defs");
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
    pinPoint = [centrePin.getAttribute("x"), centrePin.getAttribute("y")];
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
        selectPin();
    }
});

function selectPin(){
    xCross.style.display = "revert";
    yCross.style.display = "revert";
    window.addEventListener("mousemove", movePin);
    window.addEventListener("mouseup", function removeListeners() {
        xCross.style.display = "none";
        yCross.style.display = "none";
        window.removeEventListener("mousemove", movePin);
        window.removeEventListener("mouseup", removeListeners);
    });
}

// client is not ideal compared to layer, but this seems to be running on the pin?

function movePin(e){
    centrePin.setAttribute("x", e.clientX);
    centrePin.setAttribute("y", e.clientY);
    xCross.setAttribute("y1", e.clientY);
    xCross.setAttribute("y2", e.clientY);
    yCross.setAttribute("x1", e.clientX);
    yCross.setAttribute("x2", e.clientX);
    pinPoint = [e.clientX, e.clientY];
    currentSystem = null;
}

/////
// System / Planets
/////

let systems = [];
let currentSystem = null;

function createSystem(){
    let newSystem = document.createElementNS(ns, "g");
    newSystem.dataset.centreX = pinPoint[0];
    newSystem.dataset.centreY = pinPoint[1];
    let systemID = systems.length;
    newSystem.id = "system" + systemID;
    newSystem.dataset.r = 0;
    let newSystemPlate = createPlate(pinPoint, systemID);
    let newGradient = createPlateGradient(systemID);
    newSystemPlate.setAttribute("fill", `url(#gradient${systemID})`);
    defs.appendChild(newGradient);
    newSystem.appendChild(newSystemPlate);
    myCanvas.insertBefore(newSystem, defs.nextElementSibling);
    return newSystem;
}

function createPlate(pos, id){
    let newPlate = document.createElementNS(ns, "circle");
    newPlate.id = "system" + id + "plate";
    newPlate.classList.add("system-plate");
    newPlate.setAttribute("cx", pos[0]);
    newPlate.setAttribute("cy", pos[1]);
    newPlate.setAttribute("r", 0);
    return newPlate;
}

function createPlateGradient(id){
    let newGradient = document.createElementNS(ns, "radialGradient");
    newGradient.id = "gradient" + id;
    let newStop = document.createElementNS(ns, "stop");
    newStop.setAttribute("offset", "0%");
    newStop.setAttribute("stop-color", "hsl(0 100% 60%)");
    newGradient.appendChild(newStop);
    return newGradient;
}

function updateGradient(id){
    let gradientDef = document.getElementById("gradient" + id);
    // find children elements
    let system = document.getElementById("system" + id)
    let planets = Array.from(system.children);
    // remove first child as its the plate
    planets.shift();
    let systemWidth = system.dataset.r;
    // reset to default
    gradientDef.innerHTML = null;
    let firstStop = document.createElementNS(ns, "stop");
    firstStop.setAttribute("offset", "0%");
    firstStop.setAttribute("stop-color", "hsl(0 100% 60%)");
    gradientDef.appendChild(firstStop);
    planets.forEach((planet) => {
        let planetRadius = planet.dataset.r;
        let nextStop = document.createElementNS(ns, "stop");
        nextStop.setAttribute("offset", `${(planetRadius / systemWidth) * 100}%`);
        nextStop.setAttribute("stop-color", `hsl(${planetRadius} 100% 60%)`);
        gradientDef.appendChild(nextStop);
    });
}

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
        if(!currentSystem){
            currentSystem = createSystem();
            systems.push(currentSystem);
        }
        // create svg shape
        const planetRingGroup = document.createElementNS(ns, "g");
        const planet = document.createElementNS(ns, "circle");
        const ring = document.createElementNS(ns, "circle");
        // this will start from one as the currentSystem already has the plate element added
        planetRingGroup.id = currentSystem.id + "planetRingGroup" + currentSystem.childElementCount;
        planetRingGroup.classList.add("planet-ring-group");
        planetRingGroup.appendChild(createRotationAnimation(pinPoint));
        // find dist from centre and update plate if needed
        let pinDistance = distance2dPoints([e.offsetX, e.offsetY], pinPoint);
        planetRingGroup.dataset.r = pinDistance;
        // all four points are at event location
        planet.setAttribute("cx", e.offsetX);
        planet.setAttribute("cy", e.offsetY);
        planet.setAttribute("r", "5");
        planet.setAttribute("stroke", "white");
        ring.setAttribute("cx", pinPoint[0]);
        ring.setAttribute("cy", pinPoint[1]);
        ring.setAttribute("r", pinDistance);
        ring.setAttribute("stroke", "white");
        ring.setAttribute("fill", "none");
        planetRingGroup.appendChild(ring);
        planetRingGroup.appendChild(planet);
        // use pin distance to order elements
        // need to minus off 1 to account for plate
        for(let i = 0; i < currentSystem.childElementCount; i ++){
            if (pinDistance < currentSystem.children[i].dataset.r){
                currentSystem.insertBefore(planetRingGroup, currentSystem.children[i]);
                // just find the number
                updateGradient(currentSystem.id.replace("system", ""));
                return;
            } else if (pinDistance > currentSystem.dataset.r){
                currentSystem.firstElementChild.setAttribute("r", pinDistance);
                currentSystem.dataset.r = pinDistance;
                currentSystem.appendChild(planetRingGroup);
                updateGradient(currentSystem.id.replace("system", ""));
                return;
            }
        }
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

function createRotationAnimation(pivot){
    let newAnim = document.createElementNS(ns, "animateTransform");
    newAnim.setAttribute("attributeName", "transform");
    newAnim.setAttribute("attributeType", "XML");
    newAnim.setAttribute("type", "rotate");
    newAnim.setAttribute("from", `0 ${pivot[0]} ${pivot[1]}`);
    newAnim.setAttribute("to", `360 ${pivot[0]} ${pivot[1]}`);
    newAnim.setAttribute("dur", `${10 + (10 * Math.random())}s`);
    newAnim.setAttribute("repeatCount", "indefinite");
    return newAnim;
}