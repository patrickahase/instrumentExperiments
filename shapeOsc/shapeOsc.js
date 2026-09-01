/////
// CANVAS SETUP
/////
const ns = "http://www.w3.org/2000/svg";
const myCanvas = document.getElementById("svgCanvas");
let canvasWidth = Math.ceil(window.innerWidth);
let canvasHeight = Math.ceil(window.innerHeight);
let canvasArea = canvasWidth * canvasHeight;
updateCanvasArea();

function updateCanvasArea(){
    canvasWidth = Math.ceil(window.innerWidth);
    myCanvas.setAttribute("width", canvasWidth);
    canvasHeight = Math.ceil(window.innerHeight);
    myCanvas.setAttribute("height", canvasHeight);
    canvasArea = canvasWidth * canvasHeight;
    myCanvas.setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`)
}
window.addEventListener("resize", updateCanvasArea);

/////
// OSC SHAPES
/////

let selectedShape = null;

let oscShapes = [
    // template would be
    // {
    //     id: 0,
    //     shape: SVGRect,
    //     osc: Oscillator,
    //     channel: Channel
    // }
];

const shapeInitSize = 10;
const oscOptions = {
    frequency: 440,
    type: "sawtooth"
};
const channelOptions = {
    volume: -32
};
const detuneMult = 2;

myCanvas.addEventListener("mousedown", createOscShape);

function createOscShape(e){
    // check for double mousedown
    if(e.detail === 2){
        // create svg shape
        const shape = document.createElementNS(ns, "polygon");
        const newId = oscShapes.length;
        shape.id = "shape" + newId;
        // all four points are at event location offset by init size
        const pointsList = [
            [e.offsetX, e.offsetY],
            [e.offsetX + shapeInitSize, e.offsetY],
            [e.offsetX + shapeInitSize, e.offsetY + shapeInitSize],
            [e.offsetX, e.offsetY + shapeInitSize]
        ];
        shape.setAttribute("points", pointListToPoints(pointsList));
        myCanvas.appendChild(shape);
        // create oscillator
        const newOsc = new Tone.Oscillator(oscOptions);
        const newChannel = new Tone.Channel(channelOptions);
        // save references to object and add to array of all shapes
        const oscShapeInit = {
            id: newId,
            shape: shape,
            osc: newOsc,
            channel: newChannel,
            // measured from top/right
            pos: [e.offsetX, e.offsetY],
            pointsList: pointsList
        }
        // maybe run limiter here?
        oscShapes.push(oscShapeInit);
        // now we can init audio settings and start oscillator
        newOsc.chain(newChannel, Tone.Destination);
        setOscShapeCentre(oscShapeInit);
        newOsc.start();
        // add the eventListeners
        shape.addEventListener("mousedown", mouseDownHandler);
        const initialScale = (e) => {
            scaleOscShape(e, oscShapeInit);
        }
        myCanvas.addEventListener("mousemove", initialScale);
        window.addEventListener("mouseup", () => {
            myCanvas.removeEventListener("mousemove", initialScale);
        });
    }
}

function setOscShapeCentre(oscShape){
    //console.log(oscShape);
    const centreX = midPoint(oscShape.pointsList[0][0], oscShape.pointsList[2][0]);
    const centreY = midPoint(oscShape.pointsList[0][1], oscShape.pointsList[2][1]);
    oscShape.channel.set({
        //distance from centre x normalised to -1 to 1
       pan: -1 + ((centreX / canvasWidth) * 2)
    });
    oscShape.osc.set({
        //distance from the centre y
       detune: (centreY - (canvasHeight / 2)) / detuneMult
    });

    //update pos tba for normal drag
}

function scaleOscShape(e, oscShape){
    const newWidth = e.offsetX - oscShape.pos[0];
    const newHeight = e.offsetY - oscShape.pos[1];
    let newPointsList = [
        [oscShape.pos[0], oscShape.pos[1]],
        [oscShape.pos[0] + newWidth, oscShape.pos[1]],
        [oscShape.pos[0] + newWidth, oscShape.pos[1] + newHeight],
        [oscShape.pos[0], oscShape.pos[1] + newHeight]
    ];
    oscShape.shape.setAttribute("points", pointListToPoints(newPointsList));
    oscShapes[oscShape.id].pointsList = newPointsList;
    oscShape.channel.set({
        volume: -26 + (16 * ((newWidth * newHeight) / canvasArea))
    });
    setOscShapeCentre(oscShapes[oscShape.id]);
}

function mouseDownHandler(e){
    // if not previously selected box
    if(e.target !== selectedBox){
        selectBox(e.target);
    }
    startDrag(e);
}

function selectBox(box){
    Array.from(document.getElementsByClassName("selectedBox")).forEach((elm) => {
        elm.classList.remove("selectedBox");
    })
    selectedBox = box;
    selectedBox.classList.add("selectedBox");
}

function unselectBox(box){
    box.classList.remove("selectedBox");
}

function startDrag(e) {
    const boxID = e.target.id;
    const startPoints = oscShapes[boxID].pointsList;
    const startPos = [e.clientX, e.clientY];
    const moveBox = (e) => {
        dragBox(e, boxID, startPoints, startPos);
    };
    myCanvas.addEventListener("mousemove", moveBox);
    window.addEventListener("mouseup", () => {
        myCanvas.removeEventListener("mousemove", moveBox);
    });
}

function dragBox(e, boxID, startPoints, startPos){
    const oscShape = oscShapes[boxID];
    const offset = [
        e.clientX - startPos[0],
        e.clientY - startPos[1]
    ]
    let newPointsList = startPoints.map(
        point => [
            point[0] + offset[0],
            point[1] + offset[1]
        ]
    );
    oscShape.shape.setAttribute("points", pointListToPoints(newPointsList));
    oscShapes[oscShape.id].pointsList = newPointsList;
    setOscShapeCentre(oscShapes[oscShape.id]);
}

function pointListToPoints(pointList){
    let pointsString = ``;
    pointList.forEach((point) => {
       pointsString += `${point[0]},${point[1]} `;
    });
    return pointsString;
}
