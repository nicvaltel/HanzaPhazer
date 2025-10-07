import * as Phaser from "phaser";

// ================== Конфиг ==================
export function _startGame() {
    const config = {
        type: Phaser.CANVAS,
        width: 1280,      // базовое логическое разрешение
        height: 960,
        scale: {
            mode: Phaser.Scale.FIT, // сохраняет пропорции, подгоняя под экран
            autoCenter: Phaser.Scale.CENTER_BOTH, // центрирует по горизонтали и вертикали
        },
        fps: {
            target: 60,
            forceSetTimeOut: true
        },
        scene: [BootScene, WorldScene, PortScene, TradeBookScene, HUDScene]
    };

    const game = new Phaser.Game(config);
}


// ================== Данные ==================

// Волшебные константы
const topHudH = 1.0/30.0;
const bottomHudH = 4.0/30.0;
const mainScreenH = 25.0/30.0;
const tileW = 32;
const tileH = 32;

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
        this.load.image('world-map', 'assets/tiles/world-map/world-map.jpg');
        this.load.image('city', 'assets/tiles/world-map/city.png');
        this.load.image('port', 'assets/tiles/port/port.jpg');
        this.load.image('tradebook', 'assets/tiles/trade-book/tradebook.png');

        
        // Загружаем тайлсет
        this.load.image("tiles-buttons", "assets/tiles/trade-book/buttons.png");
        this.load.image("tiles-city-buttons", "assets/tiles/world-map/city-buttons.png");
        // Загружаем тайлсет как отдельные тайлы
        this.load.spritesheet("tiles-buttons-spritesheet", "assets/tiles/trade-book/buttons.png", { frameWidth: tileW, frameHeight: tileH });
        this.load.spritesheet("tiles-city-buttons-spritesheet", "assets/tiles/world-map/city-buttons.png", { frameWidth: tileW, frameHeight: tileH });

        // Загружаем tileset.json map
        this.load.tilemapTiledJSON("map-trade-book", "assets/tiles/trade-book/trade-book.json");
        this.load.tilemapTiledJSON("map-port", "assets/tiles/port/port.json");
        this.load.tilemapTiledJSON("map-world", "assets/tiles/world-map/world-map.json");
    }

    create() {
        const game = this.sys.game;
        // Запускаем HUD поверх остальных
        this.scene.start("WorldScene"); // после загрузки идем в мир
        this.scene.launch("HUDScene");

    }
}


function setupSceneViewport(scene) {
    const W = scene.sys.game.scale.width;
    const H = scene.sys.game.scale.height;
    const topOffset = H * topHudH;
    const playableHeight = H * mainScreenH;

    if (scene.cameras && scene.cameras.main) {
        scene.cameras.main.setViewport(0, topOffset, W, playableHeight);
    }
}

// ================== Сцена 1: Карта мира ==================
class WorldScene extends Phaser.Scene {
    constructor() {
        super("WorldScene");
    }

        create() {
        const scene = this;

        // ограничиваем область рендера
        setupSceneViewport(scene);

        const map = scene.make.tilemap({ key: "map-world" });

        // // Тайловые слои
        // const layer01 = map.createLayer("tile-layer-01", tilesetBtn, 0, 0);

        // Получаем оригинальные данные карты
        const mapData = scene.cache.tilemap.get("map-world").data;
        
        const groundImage = createImageLayer(scene, mapData, "background", "world-map");

        const tilesetPortsBtn = map.addTilesetImage("city-buttons", "tiles-city-buttons");
        createAllButtons(scene,map, mapData,"ports", tilesetPortsBtn, "tiles-city-buttons-spritesheet", tileH, 
            (port) => {movePlayerToPort(scene, port.x + tileW/2.0, port.y - tileH/2.0, port.name);}
        );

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
        scene.cityText = scene.add.text( 20, 20, 'Текущий город: ' + currentCity, { fontSize: '24px', fill: '#412d2dff' });

        // Кнопка перехода в порт
        const portButton = scene.add.text( 20, 60, "Перейти в порт", { fontSize: '24px', fill: '#00f', backgroundColor: '#fff' })
            .setInteractive();        
        portButton.on('pointerdown', () => scene.scene.start("PortScene"));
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

    create() {
        const scene = this;

        // ограничиваем область рендера
        setupSceneViewport(scene);

        const map = scene.make.tilemap({ key: "map-port" });
        // const tilesetBtn = map.addTilesetImage("buttons", "tiles-buttons");

        // Получаем оригинальные данные карты
        const mapData = scene.cache.tilemap.get("map-port").data;
        
        const groundImage = createImageLayer(scene, mapData, "background", "port");

        // createAllButtons(scene,map, mapData,"buttons", tilesetBtn, "tiles-buttons-spritesheet", 32);

        scene.add.text(20, 20, "Порт", {
            fontSize: '28px',
            fill: '#000',
            backgroundColor: '#ddd'
        });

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

    create() {
        const scene = this;

        // ограничиваем область рендера
        setupSceneViewport(scene);

        const map = scene.make.tilemap({ key: "map-trade-book" });
        const tilesetBtn = map.addTilesetImage("buttons", "tiles-buttons");

        // // Тайловые слои
        // const layer01 = map.createLayer("tile-layer-01", tilesetBtn, 0, 0);

        // Получаем оригинальные данные карты
        const mapData = scene.cache.tilemap.get("map-trade-book").data;
        
        const groundImage = createImageLayer(scene, mapData, "image-background", "tradebook");

        createAllButtons(scene,map, mapData,"buttons", tilesetBtn, "tiles-buttons-spritesheet", tileH, () => {});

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
    }
}


// ================== Сцена 4: HUD поверх всех ==================
class HUDScene extends Phaser.Scene {
    constructor() {
        super({ key: "HUDScene", active: false });
    }

    create() {
        const W = this.sys.game.config.width;
        const H = this.sys.game.config.height;

        // верх и низ
        this.topPanel = this.add.rectangle(0, 0, W, H * topHudH, 0x333333).setOrigin(0);
        this.bottomPanel = this.add.rectangle(0, H - H * bottomHudH, W, H * bottomHudH, 0x333333).setOrigin(0);

        // текст
        this.cityText = this.add.text(20, H * 0.05 - 12, "", {
            fontSize: "22px", fill: "#fff"
        });

        // кнопка меню
        this.menuButton = this.add.text(W - 120, H - H * 0.05 - 12, "Меню", {
            fontSize: "22px",
            fill: "#fff",
            backgroundColor: "#555"
        })
        .setPadding(8)
        .setInteractive()
        .on("pointerdown", () => notifyPS("menu:open"));

        // таймер обновления города
        this.time.addEvent({
            delay: 500,
            loop: true,
            callback: () => this.cityText.setText("Город: " + (currentCity ?? "—"))
        });
    }
}


// ================== Загрузка Tiled Map ==================

// stage = this
// map = this.make.tilemap({ key: "map" });
// layerName :: String
// tilesetSpriteSheetName :: String
// tileHeight :: Int
function createAllButtons(stage, map, mapData, layerName, tilesetBtn, tilesetSpriteSheetName, tileHeight, clickAditionalAction){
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
        // () => notifyPS(obj.name)
        event => {
            clickAditionalAction(obj);
            notifyPS(obj.name);
        }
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
// clickAction = () => console.log("BUY GRAIN CLICKED!")
function createButton(stage, map, layerName, btnName, tilesetAll, tilesetSpriteSheetName, tileHeight, clickAction){
  const btn = map.findObject(layerName, obj => obj.name === btnName);
  if (btn){
    const tileIndex = btn.gid - tilesetAll.firstgid;
    const button = stage.add.image(btn.x, btn.y - tileHeight, tilesetSpriteSheetName, tileIndex)
      .setOrigin(0, 0)
      .setInteractive();    
    button.on("pointerdown", clickAction);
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

function movePlayerToPort(scene, portX, portY, portName) {
    scene.tweens.add({
        targets: player,
        x: portX,
        y: portY,
        duration: 1000,
        ease: 'Power2',
        onComplete: () => {
            currentCity = portName;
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
