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

    // function preload() {
    //     this.load.image('map', 'https://i.imgur.com/3r7FzKp.jpg');
    //     this.load.image('city', 'https://i.imgur.com/3c7sQfZ.png');
    // }

    function preload() {
        // Загружаем локальные изображения
        this.load.image('map', 'assets/map.jpg');
        this.load.image('city', 'assets/city.png');
    }


    function create() {
        this.add.image(0, 0, 'map').setOrigin(0).setDisplaySize(this.sys.canvas.width, this.sys.canvas.height);

        const cities = [
            {name: 'Москва', x: 800, y: 300},
            {name: 'Париж', x: 400, y: 250},
            {name: 'Нью-Йорк', x: 100, y: 200},
        ];

        cities.forEach(city => {
            const button = this.add.image(city.x, city.y, 'city').setInteractive().setScale(0.05);
            button.on('pointerdown', () => {
                currentCity = city.name;
                console.log(`Игрок переместился в ${currentCity}`);
            });
        });

        this.cityText = this.add.text(20, 20, 'Текущий город: None', { fontSize: '24px', fill: '#fff' });
    }

    let lastUpdateTime = 0;

    function update(time, delta) {
        // time — текущее время в мс, delta — разница с прошлым кадром
        if (time - lastUpdateTime < 1000 / 60) {
            return; // ждем примерно 1/60 секунды
        }
        lastUpdateTime = time;

        // Обновление текста
        if (currentCity) {
            this.cityText.setText('Текущий город: ' + currentCity);
        }
    }
}
