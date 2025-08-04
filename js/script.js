const whiteColor = '#FFF';
const orangeColor = '#F80';
const darkGrayColor = '#222';
const lightGrayColor = '#888';

const blockHeight = 20;

const GAME = {
    width: 480,
    height: 640,
    background: darkGrayColor,
    xAngle: 15,
    yAngle: 15,
    dxAngle: 0,
    dyAngle: 0,
    depth: blockHeight * 2,
    xRad: 0,
    yRad: 0,
}

GAME.xRad = GAME.xAngle / 180 * Math.PI;
GAME.yRad = GAME.yAngle / 180 * Math.PI;

var dropBlockAudio = {
    src: new Audio('./audio/dropBlock.wav'),
}

var loseAudio = {
    src: new Audio('./audio/lose.wav'),
}

var startAudio = {
    src: new Audio('./audio/start.wav'),
}

var perfectAudio = {
    src: new Audio('./audio/perfect.wav'),
}

const maxTowerHeight = Math.floor(GAME.height / blockHeight * 0.5);
const baseTowerWidth = GAME.width / 2;

let gameRunning = false;
let drawStatus;
let maxScore = 0;
let offSetY;
let adminMode = false;

let isAutoPlay = false;
let autoPlayRandDist = getAutoPlayRandDist();

let tower;
let trash;
let block;

const canvas = document.getElementById('canvas');
const canvasContext = canvas.getContext('2d');

canvas.width = GAME.width;
canvas.height = GAME.height;

drawBackground();
drawText('Нажмите, чтобы начать', 24, GAME.width / 2, GAME.height / 2 - 12, 'center');

function colorsToString(colors) {
    return  'rgb(' + colors[0] + ', ' + colors[1] + ', ' + colors[2] +  ')';
}

function getRandomRGBColor() {
    let rgbColor = [];
    for (let i = 0; i < 3; i++) {
        rgbColor.push(Math.floor(Math.random() * 128 + 128))
    }
    return colorsToString(rgbColor);
}

function getDarkerRGBColor(color, x) {
    color = color.slice(4, -1);
    let colors = color.split(', ');
    for (let i = 0; i < 3; i++) {
        colors[i] *= x;
    }
    return colorsToString(colors);
}

function drawBackground() {
    canvasContext.fillStyle = GAME.background;
    canvasContext.fillRect(0, 0, GAME.width, GAME.height);
}

function drawText(text, size, x, y, align) {
    canvasContext.fillStyle = whiteColor;
    canvasContext.font = size + 'px Monospace';
    canvasContext.textAlign = align;
    canvasContext.fillText(text, x, y);    
}

function drawTower() {
    for (let i = 0; i < tower.length; i++) {
        canvasContext.fillStyle = tower[i].color;
        canvasContext.fillRect(tower[i].x, tower[i].y, tower[i].width, tower[i].height);
        drawLeftAndTop(tower[i]);
    }
}

function drawTrash() {
    for (let i = 0; i < trash.length; i++) {
        canvasContext.fillStyle = trash[i].color;
        canvasContext.fillRect(trash[i].x, trash[i].y, trash[i].width, trash[i].height);
        drawLeftAndTop(trash[i]);
    }
}
function drawBlock() {
    canvasContext.fillStyle = block.color;
    canvasContext.fillRect(block.x, block.y, block.width, block.height);
    drawLeftAndTop(block);
}

function drawLeftAndTop(object) {
    canvasContext.fillStyle = getDarkerRGBColor(object.color, 0.6);
    // canvasContext.fillStyle = object.color + '80';
    canvasContext.beginPath();
    canvasContext.moveTo(object.x, object.y);
    canvasContext.lineTo(object.x - GAME.depth * Math.sin(GAME.xRad) * Math.cos(GAME.xRad), object.y - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad));
    canvasContext.lineTo(object.x - GAME.depth * Math.sin(GAME.xRad) * Math.cos(GAME.xRad), object.y + object.height - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad));
    canvasContext.lineTo(object.x, object.y + object.height);
    canvasContext.closePath();
    canvasContext.fill();

    canvasContext.fillStyle = getDarkerRGBColor(object.color, 0.8);
    // canvasContext.fillStyle = object.color + 'B0';
    canvasContext.beginPath();
    canvasContext.moveTo(object.x, object.y);
    canvasContext.lineTo(object.x - GAME.depth * Math.sin(GAME.xRad) * Math.cos(GAME.xRad), object.y - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad));
    canvasContext.lineTo(object.x + object.width - GAME.depth * Math.sin(GAME.xRad) * Math.cos(GAME.xRad), object.y - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad));
    canvasContext.lineTo(object.x + object.width, object.y);
    canvasContext.closePath();
    canvasContext.fill();
}

function drawScore() {
    drawText('Счёт: ' + block.score, 20, 20, 40, 'left');
    drawText('Макс. счёт: ' + maxScore, 20, GAME.width - 20, 40, 'right');
}

function updateGame() {
    if ((GAME.xAngle < 45 && GAME.dxAngle > 0) || (GAME.xAngle > 0 && GAME.dxAngle < 0) || adminMode) {
        GAME.xAngle += GAME.dxAngle;
        GAME.xRad = GAME.xAngle / 180 * Math.PI;
    }
    if ((GAME.yAngle < 45 && GAME.dyAngle > 0) || (GAME.yAngle > 0 && GAME.dyAngle < 0) || adminMode) {
        GAME.yAngle += GAME.dyAngle;
        GAME.yRad = GAME.yAngle / 180 * Math.PI;
    }
}

function updateBlock() {
    block.x += block.dx;
    if ((block.x + block.width >= GAME.width && block.dx > 0) || (block.x <= 0 && block.dx < 0)) {
        block.dx = -block.dx;
    }
    if (offSetY > 0) {
        block.y++;
    }
    if (isAutoPlay && gameRunning) {
        let lastBlockIndex = tower.length - 1;
        if ((block.x + autoPlayRandDist >= tower[lastBlockIndex].x && block.dx > 0) || (block.x + block.width - autoPlayRandDist <= tower[lastBlockIndex].x + tower[lastBlockIndex].width && block.dx < 0)) {
            dropBlock();
            autoPlayRandDist = getAutoPlayRandDist();
        }
    }
}

function updateTrash() {
    for (let i = trash.length - 1; i >= 0; i--) {
        trash[i].vy += trash[i].ay;
        trash[i].y += trash[i].vy;
        trash[i].x += trash[i].vx;
        if (offSetY > 0) {
            trash[i].y++;
        }
        if (i === 0) {
            if (trash[0].y - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad) > GAME.height) {
                trash.shift();
            }
        }
    }
}

function updateTower() {
    if (offSetY > 0) {
        for (let i = tower.length - 1; i >= 0; i--) {
            tower[i].y++;
            if (tower[i].y - GAME.depth * Math.sin(GAME.yRad) * Math.cos(GAME.yRad) > GAME.height) tower.shift();
        }
        offSetY--;
    }
}

function drawFrame() {
    canvasContext.clearRect(0, 0, GAME.width, GAME.height);
    drawBackground();
    updateGame();
    updateBlock();
    updateTrash();
    updateTower();
    drawTower();
    drawBlock();
    drawTrash();
    drawScore();
}

function play() {
    drawFrame();
    drawStatus = requestAnimationFrame(play);
}

function getAutoPlayRandDist() {
    return Math.ceil(Math.random() * 16) - 8;
}

function autoPlay() {
    if (gameRunning) isAutoPlay = !isAutoPlay;
}

function addScore() {
    block.score++;
    if (block.score > maxScore) {
        maxScore = block.score;
    }
}

function endGame() {
    playAudio(loseAudio);
    cancelAnimationFrame(drawStatus);
    gameRunning = false;
    isAutoPlay = false;
    canvasContext.fillStyle = '#000000A0';
    canvasContext.fillRect(0, 0, GAME.width, GAME.height);
    drawText('Поражение', 36, GAME.width / 2, 240, 'center');
    drawText('Нажмите, чтобы', 24, GAME.width / 2, GAME.height / 2 - 26, 'center');
    drawText('начать заново', 24, GAME.width / 2, GAME.height / 2 + 2, 'center');
}

function playAudio(audio) {
    audio.src.currentTime = 0;
    audio.src.play();
}

function dropBlock() {
    let differenceWidth = Math.abs(tower[tower.length - 1].x - block.x);
    let matchingWidth = block.width - differenceWidth;
    if (matchingWidth > 0 || adminMode) {
        if (differenceWidth === 0) {
            playAudio(perfectAudio);
            addScore();
        } else {
            playAudio(dropBlockAudio);
        }
        let trashX = Math.min(tower[tower.length - 1].x, block.x);
        let trashVx = -1;
        if (block.x > tower[tower.length - 1].x) {
            trashX = Math.min(tower[tower.length - 1].x, block.x) + block.width;
            trashVx = -trashVx;
        }
        trash.push(
            {
                color: block.color,
                x: trashX,
                y: block.y,
                vy: -6,
                vx: trashVx * 4,
                ay: 0.2,
                width: differenceWidth,
                height: blockHeight,
            }
        );
        addScore();
        tower.push(
            {
                color: block.color,
                // color: whiteColor,
                x: Math.max(tower[tower.length - 1].x, block.x),
                y: block.y,
                width: matchingWidth,
                height: blockHeight,
            }
        );
        block.y -= blockHeight;
        block.color = getRandomRGBColor();
        if (tower.length > maxTowerHeight) {
            offSetY += blockHeight;
            // for (let i = 0; i < tower.length; i++) {
            //     tower[i].y += blockHeight;
            // }
        } else {
            // block.y -= blockHeight;
        }
        block.width = matchingWidth;
        if (block.dx > 0) {
            block.x = GAME.width;
        } else {
            block.x = -block.width;
        }
        block.dx = -block.dx;
    } else {
        endGame();
    }
}

function start() {
    playAudio(startAudio);
    tower = [
        {
            color: getRandomRGBColor(),
            x: (GAME.width - baseTowerWidth) / 2,
            y: GAME.height - blockHeight,
            width: baseTowerWidth,
            height: blockHeight,
        },
    ];
    trash = [];
    block = {
        color: getRandomRGBColor(),
        x: -tower[0].width,
        y: GAME.height - blockHeight * 2,
        dx: 4,
        width: tower[0].width,
        height: blockHeight,
        score: 0,
    }
    offSetY = 0;
    gameRunning = true;
    play();
}

function click() {
    if (gameRunning) {
        dropBlock();
    } else {
        start();
    }
}

function onCanvasClick(event) {
    click();
}

function onCanvasKeyDown(event) {
    if (event.key === ' ') click();
    if (event.code == 'KeyW') GAME.dyAngle = 1;
    if (event.code == 'KeyA') GAME.dxAngle = 1;
    if (event.code == 'KeyS') GAME.dyAngle = -1;
    if (event.code == 'KeyD') GAME.dxAngle = -1;
    if (event.code == 'KeyQ') adminMode = !adminMode;
}

function onCanvasKeyUp(event) {
    if (event.code == 'KeyW') GAME.dyAngle = 0;
    if (event.code == 'KeyA') GAME.dxAngle = 0;
    if (event.code == 'KeyS') GAME.dyAngle = 0;
    if (event.code == 'KeyD') GAME.dxAngle = 0;
}

function onCanvasWheel(event) {
    if (event.deltaY > 0) {
        if (GAME.depth >= 5 || adminMode) GAME.depth -= 5;
    } else {
        if (GAME.depth < GAME.width / 4 || adminMode) GAME.depth += 5;
    }
}

function initEventListeners() {
    window.addEventListener('click', onCanvasClick);
    window.addEventListener('keydown', onCanvasKeyDown);
    window.addEventListener('keyup', onCanvasKeyUp);
    window.addEventListener('wheel', onCanvasWheel);
}

initEventListeners()
