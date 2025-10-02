module Game where

import Game.Events
import Prelude
import View.Html.Phaser

import Data.Foldable (foldl)
import Data.Time.Duration (Milliseconds(..))
import Effect (Effect)
import Effect.Aff (Aff, launchAff_)
import Effect.Aff as Aff
import Effect.Class (liftEffect)
import Effect.Console (log)
import Game.State as GS

type Goods =
  { grain :: Int
  , beer  :: Int
  , cloth :: Int
  }

type PlayerState =
  { gold  :: Int
  , goods :: Goods
  , city  :: String
  }


gameLoop :: GS.PlayerState -> EventQueue -> Aff Unit
gameLoop state queue = loop state
  where
  loop :: GS.PlayerState -> Aff Unit
  loop st = do
    -- повторить через таймер (например, setTimeout, или через Aff.delay)
    Aff.delay (Milliseconds 16.0) -- ~60 FPS, ждем немного
    newSt <- liftEffect $ do
          events <- popAll queue
          let st' = foldl GS.updateState st events
          log $ "Текущее состояние: " <> show st'
          pure st'
    loop newSt

runGame :: Effect Unit
runGame = do
  let state0 = GS.initialState
  -- создаём очередь
  queue <- newQueue
  -- регистрируем её в JS
  registerEventRef queue
  -- запускаем игру
  startGame
  -- простой игровой цикл (например, каждые 500мс проверяем события)
  launchAff_ $ gameLoop state0 queue

