import * as Phaser from "phaser";

export function _startGame() {
    const config = {
        // type: Phaser.AUTO,
        type: Phaser.CANVAS,
        width: window.innerWidth,
        height: window.innerHeight,
        fps: {
            target: 60,
            forceSetTimeOut: true
        },
        scene: [BootScene, WorldScene, PortScene, TradeBookScene, HUDScene]
    };
    new Phaser.Game(config);

}

// ================== Данные ==================
let currentCity = null;
let player = null;

const cities = [
    {name: 'Москва', x: 800, y: 300},
    {name: 'Париж', x: 400, y: 250},
    {name: 'Нью-Йорк', x: 100, y: 200},
];


class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    preload() {
        this.load.image('map', 'assets/map.jpg');
        this.load.image('city', 'assets/city.png');
        this.load.image('port', 'assets/port.jpg');
        this.load.image('tradebook', 'assets/tiles/trade-book/tradebook.png');

        
        // Загружаем тайлсет
        this.load.image("tiles-buttons", "assets/tiles/trade-book/buttons.png");
        // Загружаем тайлсет как отдельные тайлы
        this.load.spritesheet("tiles-buttons-spritesheet", "assets/tiles/trade-book/buttons.png", { frameWidth: 32, frameHeight: 32 });
        // Загружаем саму карту книги
        this.load.tilemapTiledJSON("map", "assets/tiles/trade-book/trade-book.json");
    }

    create() {
        // Запускаем HUD поверх остальных
        this.scene.start("WorldScene"); // после загрузки идем в мир
        this.scene.launch("HUDScene");
    }
}


// ================== Сцена 1: Карта мира ==================
class WorldScene extends Phaser.Scene {
    constructor() {
        super("WorldScene");
    }

    preload() {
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
            scene.scene.start("PortScene");
        });
    }

    update() {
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

        // Кнопка перехода в торговую книгу
        const tradeButton = scene.add.text(
            20, 60,
            "В торговую книгу",
            { fontSize: '24px', fill: '#000', backgroundColor: '#fff' }
        ).setInteractive();

        tradeButton.on('pointerdown', () => {
            scene.scene.start("TradeBookScene");
        });
    }
}

// ================== Сцена 3: Торговая книга ==================
class TradeBookScene extends Phaser.Scene {
    constructor() {
        super("TradeBookScene");
    }

    preload() {
    }

    create() {
        const map = this.make.tilemap({ key: "map" });
        const tilesetBtn = map.addTilesetImage("buttons", "tiles-buttons");

        // // Тайловые слои
        // const layer01 = map.createLayer("tile-layer-01", tilesetBtn, 0, 0);
        // const layer02 = map.createLayer("tile-layer-02", tilesetBtn, 0, 0);

        // Получаем оригинальные данные карты
        const mapData = this.cache.tilemap.get("map").data;
        
        const groundImage = createImageLayer(this, mapData, "image-background", "tradebook");

        // const magicPoint = map.findObject("buttons", obj => obj.name === "magic-point");
        // console.log(magicPoint);  

        // const buyGrainBtn = createButton(this, map, "object-layer-03", "btn-buy-grain", tilesetBtn, "tiles-buttons-spritesheet", 32, () => console.log("BUY GRAIN CLICKED!!!"));
        createAllButtons(this,map, mapData,"buttons", tilesetBtn, "tiles-buttons-spritesheet", 32);


        const scene = this;

        // // Фон Книги
        // scene.add
        //     .image(0, 0, 'tradebook')
        //     .setOrigin(0)
        //     .setDisplaySize(scene.sys.canvas.width, scene.sys.canvas.height);

        scene.add.text(20, 20, "Торговая книга", {
            fontSize: '28px',
            fill: '#000',
            backgroundColor: '#ddd'
        });

        // Кнопка возврата в порт
        const backButton = scene.add.text(
            20, 60,
            "Назад в порт",
            { fontSize: '24px', fill: '#f00', backgroundColor: '#fff' }
        ).setInteractive();

        backButton.on('pointerdown', () => {
            scene.scene.start("PortScene");
        });

        // // Кнопки торговли
        // const actions = [
        //     { label: "Купить зерно", event: "buy:grain" },
        //     { label: "Продать зерно", event: "sell:grain" },
        //     { label: "Купить пиво", event: "buy:beer" },
        //     { label: "Продать пиво", event: "sell:beer" },
        //     { label: "Купить ткань", event: "buy:cloth" },
        //     { label: "Продать ткань", event: "sell:cloth" },
        // ];

        // actions.forEach((item, index) => {
        //     const btn = scene.add.text(
        //         20,
        //         120 + index * 40,
        //         item.label,
        //         { fontSize: '22px', fill: '#000', backgroundColor: '#fff' }
        //     ).setInteractive();

        //     btn.on('pointerdown', () => notifyPS(item.event));
        //     btn.on('pointerover', () => btn.setStyle({ fill: '#00f' }));
        //     btn.on('pointerout', () => btn.setStyle({ fill: '#000' }));
        // });
    }
}


// ================== Сцена 4: HUD поверх всех ==================
class HUDScene extends Phaser.Scene {
    constructor() {
        super({ key: "HUDScene", active: false });
    }

    create() {
        const scene = this;

        // Текст текущего города
        this.cityText = scene.add.text(420, 20, "", {
            fontSize: "22px",
            fill: "#fff",
            backgroundColor: "rgba(0,0,0,0.5)"
        }).setScrollFactor(0);

        // Кнопка Меню
        this.menuButton = scene.add.text(window.innerWidth - 120, 20, "Меню", {
            fontSize: "22px",
            fill: "#fff",
            backgroundColor: "#333"
        })
        .setPadding(10)
        .setInteractive()
        .setScrollFactor(0)
        .on("pointerdown", () => {
            notifyPS("menu:open");
        });

        // Обновление текста каждые 500 мс
        this.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => {
                this.cityText.setText("Город: " + currentCity);
            }
        });
    }
}



// ================== Загрузка Tiled Map ==================

// stage = this
// map = this.make.tilemap({ key: "map" });
// layerName :: String
// tilesetSpriteSheetName :: String
// tileHeight :: Int
function createAllButtons(stage, map, mapData, layerName, tilesetBtn, tilesetSpriteSheetName, tileHeight){
  const layer = mapData.layers.find(l => l.type === "objectgroup" && l.name === layerName);
  for (let obj of layer.objects){
    createButton(
        stage, 
        map, 
        layerName, 
        obj.name, 
        tilesetBtn, 
        tilesetSpriteSheetName, 
        tileHeight, 
        () => notifyPS(obj.name)
    );
  }
}


// stage = this
// map = this.make.tilemap({ key: "map" });
// layerName :: String
// btnName :: String
// tilesetAll = this.load.image("tiles-buttons", "tiles/buttons.png"); const tilesetBtn = map.addTilesetImage("buttons", "tiles-buttons");
// tilesetSpreadsheet = this.load.spritesheet("tiles-buttons-spritesheet", "tiles/buttons.png", { frameWidth: 32, frameHeight: 32 });; 
// tilesetSpriteSheetName :: String
// tileHeight :: Int
// clickFunc = () => console.log("BUY GRAIN CLICKED!")
function createButton(stage, map, layerName, btnName, tilesetAll, tilesetSpriteSheetName, tileHeight, clickFunc){
  const btn = map.findObject(layerName, obj => obj.name === btnName);
  if (btn){
    const tileIndex = btn.gid - tilesetAll.firstgid;
    const button = stage.add.image(btn.x, btn.y - tileHeight, tilesetSpriteSheetName, tileIndex)
      .setOrigin(0, 0)
      .setInteractive();    
    button.on("pointerdown", clickFunc);
  } else {
    console.log("ERROR addButton: object not found in tilemap: layerName = " + layerName + " objectName = " + btnName);
  }
  return btn;
}


// mapData :: this.cache.tilemap.get("map").data;
// layerName :: String
// stage :: this
// loadedImageName :: String
function createImageLayer(stage, mapData, layerName, loadedImageName){
    // Находим Image Layer
  const imageLayerData = mapData.layers.find(l => l.type === "imagelayer" && l.name === layerName);
  if (imageLayerData) {
    // Добавляем изображение на сцену
    const img = stage.add.image(imageLayerData.offsetx, imageLayerData.offsety, loadedImageName);
    img.setOrigin(0, 0);
    img.setAlpha(imageLayerData.opacity);
    img.setVisible(imageLayerData.visible);
    img.setDepth(-1); // чтобы было под тайлами
    return img;
  } else {
    console.log("ERROR createImageLayer: imagelayer not found in tilemap" + layerName);
  }
}




// ================== Движение игрока ==================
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

// ================== PureScript callback ==================
let psEventRef = null;

export function _registerEventRef(ref) {
    return function(){
        psEventRef = ref;
    }
}

function notifyPS(event) {
    if (psEventRef) {
        psEventRef.value.push(event);
    }
}
