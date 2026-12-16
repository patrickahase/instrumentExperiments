/////
// CANVAS SETUP
/////
const ns = "http://www.w3.org/2000/svg";
const myCanvas = document.getElementById("svgCanvas");
let canvasWidth = Math.ceil(window.innerWidth);
let canvasHeight = Math.ceil(window.innerHeight);
const defs = document.getElementById("defs");
/////
// Variables
/////
const scale = 5;
const circleRadius = scale * 0.5;
const circleYGap = scale * 2.2;
const circleXGap = scale * 6;
const strokeWidth = 1;

const curveAmplitude = scale * 2;
const curvePeriodInCircles = 12;
const curvePeriod = (2 * Math.PI) / (curvePeriodInCircles * circleYGap);

// something about y pos offset calc gets to 9 : work backwards, get x = 1 to be regular period
let scrollOffset = 0;
const scrollOffsetSpeed = 0.001;
// holds object
// {
//     group: g element,
//     groupOffset: wave offset
// }
let strandGroups = [];
let currentGroup = 0;

// pattern settings
const patternVars  = 4;
let patterns = [];
// {
//     patternElm,
//     patternOffset
// }
let currentPattern = 0;

updateCanvasArea();

function updateCanvasArea(){
    canvasWidth = Math.ceil(window.innerWidth);
    myCanvas.setAttribute("width", canvasWidth);
    canvasHeight = Math.ceil(window.innerHeight);
    myCanvas.setAttribute("height", canvasHeight);
    myCanvas.setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`);
}
window.addEventListener("resize", updateCanvasArea);
//generateKelp();

function generateKelp(){
    for(let x = 0; x < canvasWidth; x += circleXGap){
        const strandGroup = document.createElementNS(ns, "g");
        strandGroup.classList.add("strandGroup");
        const groupID = (x / circleXGap);
        strandGroup.dataset.group = groupID.toString();
        strandGroup.addEventListener("mouseenter", focusGroup);
        const bgRect = document.createElementNS(ns, "rect");
        bgRect.setAttribute("width", circleXGap.toString());
        bgRect.setAttribute("height", canvasHeight);
        bgRect.setAttribute("x", (x - (circleXGap / 2)).toString());
        bgRect.setAttribute("y", "0");
        strandGroup.appendChild(bgRect);
        for(let y = 0; y < canvasHeight; y += circleYGap){
            let circle = createCircle(circleRadius, x + calculateSineCurve(y, groupID * 10), y);
            strandGroup.appendChild(circle);
        }
        strandGroups.push({
            group: strandGroup,
            groupOffset: groupID * 10
        });
        myCanvas.appendChild(strandGroup);
    }
}

function generateKelpPattern(){
    for (let x = 0; x < patternVars; x++){
        const pattern = document.createElementNS(ns, "pattern");
        pattern.id = `pattern-${x}`;
        pattern.setAttribute("stroke", "white");
        pattern.setAttribute("stroke-width", strokeWidth.toString());
        pattern.setAttribute("width", circleXGap.toString());
        pattern.setAttribute("height", (circleYGap * curvePeriodInCircles).toString());
        pattern.setAttribute("patternUnits", "userSpaceOnUse");
        for(let y = 0; y < curvePeriodInCircles; y++){
            let circle = createCircle(circleRadius, (circleXGap / 2) + calculateSineCurve(y * circleYGap), (y * circleYGap) + circleRadius + strokeWidth);
            pattern.appendChild(circle);
        }
        patterns.push({
           patternElm: pattern,
           patternOffset: 0
        });
        defs.appendChild(pattern);
    }
}
generateKelpPattern();

function generateKelpStrands(){
    let variationIndex = 0;
    for (let x = 0; x < canvasWidth; x += circleXGap){
        const newStrand = document.createElementNS(ns, "rect");
        newStrand.setAttribute("width", circleXGap.toString());
        newStrand.setAttribute("height", "100%");
        newStrand.setAttribute("x", x.toString());
        newStrand.setAttribute("y", "0");
        newStrand.setAttribute("fill", `url(#pattern-${variationIndex})`);
        newStrand.dataset.variation = variationIndex.toString();
        newStrand.addEventListener("mouseenter", focusGroup);
        variationIndex ++;
        if(variationIndex === patternVars) variationIndex = 0;
        myCanvas.appendChild(newStrand);
    }
}
generateKelpStrands();

// https://www.mathsisfun.com/algebra/amplitude-period-frequency-phase-shift.html
// x = A sin(B(y + C)) + D
// amplitude is A
// period is 2π/B
// phase shift is C (positive is to the left)
// vertical shift is D

// returns a value used for x pos as its a vertical sine
function calculateSineCurve(y, phaseShift = 0){
    return curveAmplitude * Math.sin(curvePeriod * (y + phaseShift));
}

function createCircle(radius, xPos, yPos){
    const newCircle = document.createElementNS(ns, "circle");
    // add class/id
    newCircle.setAttribute("r", radius.toString());
    newCircle.setAttribute("cx", xPos.toString());
    newCircle.setAttribute("cy", yPos.toString());
    return newCircle;
}

function handleScroll(e){
    scrollOffset = e.deltaY * scrollOffsetSpeed;
    requestAnimationFrame(undulatePattern);
}

function undulatePattern(){
    patterns.forEach((patternObject, patternIndex) => {
        if(patternIndex === currentPattern){
            const newPatternOffset = patternObject.patternOffset + scrollOffset;
            patterns[patternIndex] = {...patternObject, patternOffset: newPatternOffset};
            const circlesInGroup = Array.from(patternObject.patternElm.childNodes);
            circlesInGroup.forEach((circle, circleIndex) => {
                const newXPos = (circleXGap / 2) + calculateSineCurve(circleIndex * circleYGap, newPatternOffset);
                circle.setAttribute("cx", newXPos.toString());
            });
        }
    });
}

function focusGroup(e){
    currentPattern = parseInt(e.target.dataset.variation);
}

// touch?
// add this when entered
window.addEventListener("wheel", handleScroll);