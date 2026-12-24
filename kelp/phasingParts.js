const introModalHook = document.getElementById("introModal");

// this is using loop start/end
// would be cool to offset playback rate by minute amounts, but different ui?

// tone setup
const synth1 = new Tone.Synth({
    oscillator: {
        type: "triangle"
    }
}).toDestination();
const synth2 = new Tone.Synth({
    oscillator: {
        type: "triangle"
    }
}).toDestination();

const noteSequence = [
    [0, "C3"],
    [0.1, "C#3"],
    [0.2, "D3"],
    [0.3, "D#3"],
    [0.4, "E3"],
    [0.5, "F3"],
    [0.6, "F#3"],
    [0.7, "G3"],
    // [0.9, "G#3"],
    // [0.9, "A4"],
    // [1.0, "A#4"],
    // [1.1, "B4"],
    // [1.2, "C4"],
    // [1.3, "C#4"],
    // [1.4, "D4"],
    // [2.8, "D#4"],
];

// let fourParts = [
//     partInit(1),
//     partInit(0.1),
//     partInit(0.15),
//     partInit(0.22)
// ]

function partInit(off){
    const part = new Tone.Part(((time, note) => {
        synth1.triggerAttackRelease(note, "8n", time);
    }),
    noteSequence).start(0);
    part.loop = true;
    part.startOffset = off;
    console.log(part.startOffset)
    return part;
}

const part1 = new Tone.Part(((time, note) => {
        synth1.triggerAttackRelease(note, "8n", time);
    }),
    noteSequence).start(0);
part1.loop = true;
part1.loopEnd = 1;
let move = part1.at(0.7);
part1.remove(0.7);
console.log(move);
part1.add(0.9, move.value);
// console.log(part1.loopEnd)
// let dynamicOffset = 0;
// const part2 = new Tone.Part(((time, note) => {
//         synth2.triggerAttackRelease(note, "8n", time + dynamicOffset);
//         dynamicOffset += 0.003;
//     }),
//     noteSequence).start(0);
// part2.loop = true;


introModalHook.addEventListener("close", initAudio);

function initAudio(){
    Tone.Transport.start();
}
