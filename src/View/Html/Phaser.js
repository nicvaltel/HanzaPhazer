import * as Phaser from "phaser";


export function _startGame() {
    const config = {
        type: Phaser.AUTO,
        width: window.innerWidth,
        height: window.innerHeight,
        scene: {
            preload: preload,
            create: create,
            update: update
        }
    };

    const game = new Phaser.Game(config);
    let currentCity = null;
    let player = null;       // Кружок игрока
    let lastUpdateTime = 0;

    const cities = [
        {name: 'Москва', x: 800, y: 300},
        {name: 'Париж', x: 400, y: 250},
        {name: 'Нью-Йорк', x: 100, y: 200},
    ];

    function preload() {
        this.load.image('map', 'assets/map.jpg');
        this.load.image('city', 'assets/city.png');
    }

    function create() {
        const scene = this; // сохраняем ссылку на сцену

        // Карта
        scene.add.image(0, 0, 'map').setOrigin(0).setDisplaySize(scene.sys.canvas.width, scene.sys.canvas.height);

        // Города
        cities.forEach(city => {
            const button = scene.add.image(city.x, city.y, 'city').setInteractive().setScale(0.05);
            button.on('pointerdown', () => movePlayerTo(scene, city)); // передаем сцену
        });

        // Игрок — кружок
        player = scene.add.circle(cities[0].x, cities[0].y, 15, 0x00ff00); 
        currentCity = cities[0].name;

        // Текст текущего города
        scene.cityText = scene.add.text(20, 20, 'Текущий город: ' + currentCity, { fontSize: '24px', fill: '#fff' });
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


    function update(time, delta) {
        if (time - lastUpdateTime < 1000 / 60) {
            return;
        }
        lastUpdateTime = time;

        if (currentCity) {
            this.cityText.setText('Текущий город: ' + currentCity);
        }
    }
}
