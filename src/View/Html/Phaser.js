import * as Phaser from "phaser";

// ================== Конфиг ==================
export function _startGame() {
    const config = {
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
        this.load.image('world-map', 'assets/tiles/world-map/world-map.jpg');
        this.load.image('city', 'assets/tiles/world-map/city.png');
        this.load.image('port', 'assets/tiles/port/port.jpg');
        this.load.image('tradebook', 'assets/tiles/trade-book/tradebook.png');

        
        // Загружаем тайлсет
        this.load.image("tiles-buttons", "assets/tiles/trade-book/buttons.png");
        // Загружаем тайлсет как отдельные тайлы
        this.load.spritesheet("tiles-buttons-spritesheet", "assets/tiles/trade-book/buttons.png", { frameWidth: 32, frameHeight: 32 });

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

        // подписываемся на resize
        window.addEventListener("resize", () => resizeAllScenes(game));
    }
}


function setupSceneViewport(scene) {
    const W = scene.sys.game.scale.width;
    const H = scene.sys.game.scale.height;
    const topOffset = H * 1.0/30.0;
    const playableHeight = H * 25.0/30.0;

    if (scene.cameras && scene.cameras.main) {
        scene.cameras.main.setViewport(0, topOffset, W, playableHeight);
    }
}

function resizeAllScenes(game) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    game.scale.resize(W, H);

    // Обновляем все активные сцены
    game.scene.getScenes(true).forEach(scene => {
        if (scene.scene.key === "HUDScene") {
            if (scene.resizeHUD) scene.resizeHUD(W, H);
        } else {
            setupSceneViewport(scene);
        }
    });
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
        // const tilesetBtn = map.addTilesetImage("buttons", "tiles-buttons");

        // // Тайловые слои
        // const layer01 = map.createLayer("tile-layer-01", tilesetBtn, 0, 0);
        // const layer02 = map.createLayer("tile-layer-02", tilesetBtn, 0, 0);

        // Получаем оригинальные данные карты
        const mapData = scene.cache.tilemap.get("map-world").data;
        
        const groundImage = createImageLayer(scene, mapData, "background", "world-map");

        // createAllButtons(scene,map, mapData,"buttons", tilesetBtn, "tiles-buttons-spritesheet", 32);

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
        // const layer02 = map.createLayer("tile-layer-02", tilesetBtn, 0, 0);

        // Получаем оригинальные данные карты
        const mapData = scene.cache.tilemap.get("map-trade-book").data;
        
        const groundImage = createImageLayer(scene, mapData, "image-background", "tradebook");

        // const buyGrainBtn = createButton(this, map, "object-layer-03", "btn-buy-grain", tilesetBtn, "tiles-buttons-spritesheet", 32, () => console.log("BUY GRAIN CLICKED!!!"));
        createAllButtons(scene,map, mapData,"buttons", tilesetBtn, "tiles-buttons-spritesheet", 32);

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
        this.topPanel = this.add.rectangle(0, 0, W, H * 1.0/30.0, 0x333333).setOrigin(0);
        this.bottomPanel = this.add.rectangle(0, H - H * 4.0/30.0, W, H * 4.0/30.0, 0x333333).setOrigin(0);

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

    // функция обновления размеров HUD
    resizeHUD(W, H) {
        const topH = H * 1.0/30.0;
        const bottomH = H * 4.0/30.0;

        this.topPanel.setSize(W, topH);
        this.bottomPanel.setPosition(0, H - bottomH).setSize(W, bottomH);
        this.cityText.setY(topH / 2 - 12);
        this.menuButton.setPosition(W - 120, H - bottomH / 2 - 12);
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
function createImageLayer(stage, mapData, layerName, loadedImageName) {
    // Находим Image Layer
    const imageLayerData = mapData.layers.find(
        l => l.type === "imagelayer" && l.name === layerName
    );
    if (imageLayerData) {
        const img = stage.add.image(0, imageLayerData.offsety || 0, loadedImageName);
        img.setOrigin(0, 0);
        img.setAlpha(imageLayerData.opacity ?? 1);
        img.setVisible(imageLayerData.visible ?? true);
        img.setDepth(-1); // под тайлами

        // Центрирование по горизонтали после того, как Phaser знает размеры текстуры
        img.once('texturecomplete', () => {
            const canvasWidth = stage.sys.canvas.width;
            const offsetX = (canvasWidth - img.width) / 2;
            img.setX(offsetX);
        });

        // если текстура уже готова (Phaser 3.60+)
        if (img.texture.key !== '__MISSING') {
            const canvasWidth = stage.sys.canvas.width;
            const offsetX = (canvasWidth - img.width) / 2;
            img.setX(offsetX);
        }

        return img;
    } else {
        console.log("ERROR createImageLayer: imagelayer not found in tilemap " + layerName);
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
