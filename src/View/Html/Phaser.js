import * as Phaser from "phaser";


export function _startGame() {
    const config = {
        type: Phaser.AUTO,
        width: window.innerWidth,
        height: window.innerHeight,
        scene: {
            preload,
            create,
            update
        }
    };

    new Phaser.Game(config);
}

// ================== Данные ==================
let currentCity = null;
let player = null;       
let lastUpdateTime = 0;

const cities = [
    {name: 'Москва', x: 800, y: 300},
    {name: 'Париж', x: 400, y: 250},
    {name: 'Нью-Йорк', x: 100, y: 200},
];

// ================== preload ==================
function preload() {
    this.load.image('map', 'assets/map.jpg');
    this.load.image('city', 'assets/city.png');
}

// ================== create ==================
function create() {
    const scene = this;

    addMap(scene);
    addCities(scene);
    addPlayer(scene);
    addCityText(scene);
}

// ================== update ==================
function update(time, delta) {
    if (time - lastUpdateTime < 1000 / 60) return;
    lastUpdateTime = time;

    if (currentCity) {
        this.cityText.setText('Текущий город: ' + currentCity);
    }
}

// ================== Вспомогательные ==================
function addMap(scene) {
    scene.add
        .image(0, 0, 'map')
        .setOrigin(0)
        .setDisplaySize(scene.sys.canvas.width, scene.sys.canvas.height);
}

function addCities(scene) {
    cities.forEach(city => {
        const button = scene.add.image(city.x, city.y, 'city')
            .setInteractive()
            .setScale(0.05);

        button.on('pointerdown', () => movePlayerTo(scene, city));
    });
}

function addPlayer(scene) {
    player = scene.add.circle(cities[0].x, cities[0].y, 15, 0x00ff00);
    currentCity = cities[0].name;
}

function addCityText(scene) {
    scene.cityText = scene.add.text(
        20,
        20,
        'Текущий город: ' + currentCity,
        { fontSize: '24px', fill: '#412d2dff' }
    );
}

function movePlayerTo(scene, city) {
    scene.tweens.add({
        targets: player,
        x: city.x,
        y: city.y,
        duration: 1000,
        ease: 'Power2',
        onComplete: () => {
            currentCity = city.name;
            console.log(`Игрок переместился в ${currentCity}`);
        }
    });
}
