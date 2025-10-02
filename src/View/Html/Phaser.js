import * as Phaser from "phaser";

export function _startGame() {
    const config = {
        type: Phaser.AUTO, // пусть движок сам выберет WebGL или Canvas
        width: window.innerWidth,
        height: window.innerHeight,
        fps: {
            target: 60,   // ограничение кадров
            forceSetTimeOut: true
        },
        scene: [WorldScene, PortScene]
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

// ================== Сцена 1: Карта мира ==================
class WorldScene extends Phaser.Scene {
    constructor() {
        super("WorldScene");
    }

    preload() {
        this.load.image('map', 'assets/map.jpg');
        this.load.image('city', 'assets/city.png');
    }

    create() {
        const scene = this;

        // Карта
        scene.add
            .image(0, 0, 'map')
            .setOrigin(0)
            .setDisplaySize(scene.sys.canvas.width, scene.sys.canvas.height);

        // Города
        cities.forEach(city => {
            const button = scene.add.image(city.x, city.y, 'city')
                .setInteractive()
                .setScale(0.05);

            button.on('pointerdown', () => movePlayerTo(scene, city));
        });

        // Игрок
        player = scene.add.circle(cities[0].x, cities[0].y, 15, 0x00ff00);
        currentCity = cities[0].name;

        // Текст текущего города
        scene.cityText = scene.add.text(
            20, 
            20,
            'Текущий город: ' + currentCity,
            { fontSize: '24px', fill: '#412d2dff' }
        );

        // Кнопка перехода в порт
        const portButton = scene.add.text(
            20, 
            60,
            "Перейти в порт",
            { fontSize: '24px', fill: '#00f', backgroundColor: '#fff' }
        ).setInteractive();

        portButton.on('pointerdown', () => {
            scene.scene.start("PortScene"); // переключение на сцену порта
        });
    }

    update(time, delta) {
        if (time - lastUpdateTime < 1000 / 60) return;
        lastUpdateTime = time;

        if (currentCity) {
            this.cityText.setText('Текущий город: ' + currentCity);
        }
    }
}

// ================== Сцена 2: Порт ==================
class PortScene extends Phaser.Scene {
    constructor() {
        super("PortScene");
    }

    preload() {
        this.load.image('port', 'assets/port.jpg');
    }

    create() {
        const scene = this;

        // Фон порта
        scene.add
            .image(0, 0, 'port')
            .setOrigin(0)
            .setDisplaySize(scene.sys.canvas.width, scene.sys.canvas.height);

        // Кнопка возврата на карту
        const backButton = scene.add.text(
            20, 
            20,
            "Назад к карте",
            { fontSize: '24px', fill: '#f00', backgroundColor: '#fff' }
        ).setInteractive();

        backButton.on('pointerdown', () => {
            scene.scene.start("WorldScene");
        });

        // Список кнопок торговли
        const actions = [
            { label: "Купить зерно", action: () => console.log("Куплено зерно") },
            { label: "Продать зерно", action: () => console.log("Продано зерно") },
            { label: "Купить пиво", action: () => console.log("Куплено пиво") },
            { label: "Продать пиво", action: () => console.log("Продано пиво") },
            { label: "Купить ткань", action: () => console.log("Куплена ткань") },
            { label: "Продать ткань", action: () => console.log("Продана ткань") },
        ];

        // Отображение кнопок
        actions.forEach((item, index) => {
            const btn = scene.add.text(
                20,
                100 + index * 40, // вертикальное расположение с шагом
                item.label,
                { fontSize: '22px', fill: '#000', backgroundColor: '#fff' }
            ).setInteractive();

            btn.on('pointerdown', item.action);

            // Эффект наведения
            btn.on('pointerover', () => btn.setStyle({ fill: '#00f' }));
            btn.on('pointerout', () => btn.setStyle({ fill: '#000' }));
        });
    }
}

// ================== Вспомогательные ==================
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


// ================== PureScript callback ================== //
// ================== +++++++++++++++++++ ================== //

// Коллбэк для связи с PureScript
let purescriptCallback = null;

// JS-сторона: функция для регистрации обработчика
export function _registerCallback(cb) {
    purescriptCallback = cb;
}

// Вспомогательная: вызывать события
function notifyPS(event) {
    if (purescriptCallback) {
        purescriptCallback(event);
    }
}
