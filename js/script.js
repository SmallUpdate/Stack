const whiteColor = '#FFF';
const orangeColor = '#F80';
const darkGrayColor = '#222';
const lightGrayColor = '#888';

const blockHeight = 20;

const GAME = {
    width: 480,
    height: 640,
    background: darkGrayColor,
}

// let gameRunning = true;
let isAutoPlay = false;
let autoPlayRandDist = getAutoPlayRandDist();

let tower = [
    {
        color: whiteColor,
        x: GAME.width / 4,
        y: GAME.height - blockHeight,
        width: GAME.width / 2,
        height: blockHeight,
    },
];

let trash = [];

let block = {
    color: orangeColor,
    x: -tower[0].width,
    y: GAME.height - blockHeight * 2,
    dx: 2,
    width: tower[0].width,
    height: blockHeight,
    score: 0,
    maxScore: 0,
}

const canvas = document.getElementById('canvas');
const canvasContext = canvas.getContext('2d')

canvas.width = GAME.width;
canvas.height = GAME.height;

drawBackground();

function drawBackground() {
    canvasContext.fillStyle = GAME.background;
    canvasContext.fillRect(0, 0, GAME.width, GAME.height);
}

function drawTower() {
    for (let i = 0; i < tower.length; i++) {
        canvasContext.fillStyle = tower[i].color;
        canvasContext.fillRect(tower[i].x, tower[i].y, tower[i].width, tower[i].height);
    }
}

function drawTrash() {
    for (let i = 0; i < trash.length; i++) {
        canvasContext.fillStyle = trash[i].color;
        canvasContext.fillRect(trash[i].x, trash[i].y, trash[i].width, trash[i].height);
    }
}

function drawBlock() {
    canvasContext.fillStyle = block.color;
    canvasContext.fillRect(block.x, block.y, block.width, block.height);
}

function updateBlock() {
    block.x += block.dx;
    if ((block.x + block.width >= GAME.width && block.dx > 0) || (block.x <= 0 && block.dx < 0)) {
        block.dx = -block.dx;
    }
    if (isAutoPlay) {
        let lastBlockIndex = tower.length - 1;
        if ((block.x + autoPlayRandDist >= tower[lastBlockIndex].x && block.dx > 0) || (block.x + block.width - autoPlayRandDist <= tower[lastBlockIndex].x + tower[lastBlockIndex].width && block.dx < 0)) {
            dropBlock();
            autoPlayRandDist = getAutoPlayRandDist();
        }
    }
}

function updateTrash() {
    for (let i = 0; i < trash.length; i++) {
        trash[i].vy += trash[i].ay;
        trash[i].y += trash[i].vy;
        trash[i].x += trash[i].vx;
    }
    for (let i = 0; i < trash.length; i++) {
        if (trash[i].y > GAME.height) {
            trash.shift();
        }
    }
}

function drawScore() {
    canvasContext.fillStyle = whiteColor;
    canvasContext.font = '24px Monospace';
    canvasContext.textAlign = 'center';
    canvasContext.fillText('Счёт: ' + block.score, GAME.width / 2, 60);
    canvasContext.fillText('Макс. счёт: ' + block.maxScore, GAME.width / 2, 90);
}

function drawFrame() {
    canvasContext.clearRect(0, 0, GAME.width, GAME.height);
    drawBackground();
    drawTower();
    drawTrash();
    drawBlock();
    drawScore();
    updateBlock();
    updateTrash();
}

function play() {
    drawFrame();
    requestAnimationFrame(play);
}

play();

function getAutoPlayRandDist() {
    return Math.ceil(Math.random() * 16) - 8;
}

function autoPlay() {
    isAutoPlay = !isAutoPlay;
}

function addScore() {
    block.score++;
    block.maxScore = Math.max(block.score, block.maxScore);
}

function dropBlock() {
    let lastBlockIndex = tower.length - 1;
    let differenceWidth = Math.abs(tower[lastBlockIndex].x - block.x);
    let matchingWidth = block.width - differenceWidth;
    if (matchingWidth > 0) {
        let trashX = Math.min(tower[lastBlockIndex].x, block.x);
        let trashVx = -1;
        if (block.x > tower[lastBlockIndex].x) {
            trashX = Math.min(tower[lastBlockIndex].x, block.x) + block.width;
            trashVx = -trashVx;
        }
        trash.push(
            {
                color: lightGrayColor,
                x: trashX,
                y: block.y,
                vy: -3,
                vx: trashVx,
                ay: 0.2,
                width: differenceWidth,
                height: blockHeight,
            }
        );
        addScore();
        tower.push(
            {
                color: whiteColor,
                x: Math.max(tower[lastBlockIndex].x, block.x),
                y: GAME.height - 20 * (tower.length + 1),
                width: matchingWidth,
                height: blockHeight,
            }
        );
        if (tower.length > 24) {
            tower.shift();
            for (let i = 0; i < tower.length; i++) {
                tower[i].y += blockHeight;
            }
            for (let i = 0; i < trash.length; i++) {
                trash[i].y += blockHeight;
            }
        } else {
            block.y -= blockHeight;
        }
        block.width = matchingWidth;
        if (block.dx > 0) {
            block.x = GAME.width;
        } else {
            block.x = -block.width;
        }
        block.dx = -block.dx;
    }
}

function onCanvasClick(event) {
    dropBlock();
}

function initEventListeners() {
    window.addEventListener('click', onCanvasClick);
}

initEventListeners()